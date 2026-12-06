#!/usr/bin/env python3
"""Refresh the data behind /how-we-host (public/hosting/*).

The page never queries our servers. A read-only export runs on the main server four times a day (its own
directory and timer, lpd-hosting-export) and writes daily/hourly aggregates there. This script copies that
file, joins it with the gateway's guard logs (dates of graceful shutdowns), runs a privacy scan and writes:

  public/hosting/summary.json   what the page renders (compact arrays)
  public/hosting/daily.csv      one row per day (Pakistan time)
  public/hosting/hourly.csv     last 14 days: availability and server watts per hour
  public/hosting/incidents.csv  every stretch of 10 minutes or more where the main server did not answer

Usage (machine addresses come from the environment, never from this repo):
  LP_HOSTING_SSH=user@server [LP_HOSTING_PI_SSH=user@gateway] python3 scripts/update-hosting.py
  python3 scripts/update-hosting.py --from-dir DIR      # DIR holds summary.json, private.json [, guard.txt]
  python3 scripts/update-hosting.py --scan-only          # re-run the privacy scan on public/hosting

Then commit public/hosting/ (a push to main deploys it). Nothing here publishes on its own.
"""
import argparse, csv, json, os, re, subprocess, sys, tempfile
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "hosting")
REMOTE = "/opt/lpd-hosting-export/out"
PKT = timezone(timedelta(hours=5))

# Hand-written causes for incidents the logs cannot explain on their own (matched by the local day they start on).
ANNOTATIONS = {
    "2026-10-15": ("guard_false_alarm", 300),   # day, minimum minutes
}

# What must never appear in anything under public/hosting (checked on every run, and by --scan-only).
SCAN = [
    ("IPv4 address", re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")),
    ("MAC address", re.compile(r"\b(?:[0-9a-f]{2}:){5}[0-9a-f]{2}\b", re.I)),
    ("email", re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")),
    ("phone number", re.compile(r"\+\d{10,13}\b|\b03\d{2}[ -]?\d{7}\b|\b923\d{9}\b")),
    ("internal hostname", re.compile(r"waleeds\.world|techrealm|\.local\b|\.lan\b|pve\b|rpi\b|idrac", re.I)),
    ("city or area", re.compile(r"lahore|karachi|islamabad|rawalpindi|punjab|sindh|johar|gulberg|dha\b|model town", re.I)),
    ("person or account", re.compile(r"waleed|ajmal|majboor|hico\b|optix|ptcl|nayatel|storm ?fiber|wapda|lesco", re.I)),
    ("internal words", re.compile(r"homelab|\bVPS\b|\bPi\b|raspberry", re.I)),
    ("other services", re.compile(r"bringit|phone|pbx|\bpay|s10\b|camera|photovault|studiolib|presence|gateway_metrics|ac_metrics", re.I)),
    ("coordinates", re.compile(r"\b[23]\d\.\d{3,}\s*,\s*[67]\d\.\d{3,}\b")),
    ("serial or key", re.compile(r"serial|password|passwd|token|secret|ssid|wi-?fi", re.I)),
]
ALLOW = re.compile(r"Asia/Karachi")  # the IANA zone name for Pakistan time, if it ever appears


def sh(cmd, timeout=120):
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)


def fetch(tmp):
    host = os.environ.get("LP_HOSTING_SSH")
    if not host:
        sys.exit("set LP_HOSTING_SSH=user@server (or use --from-dir)")
    for f in ("summary.json", "private.json"):
        r = sh(["scp", "-q", "-o", "ConnectTimeout=10", f"{host}:{REMOTE}/{f}", os.path.join(tmp, f)])
        if r.returncode:
            sys.exit(f"could not copy {f}: {r.stderr.strip()[:200]}")
    # Forecast check (read-only): grid change points (same rule as the export) and every outage_prob run.
    for name, sql in FORECAST_SQL.items():
        psql = ("docker exec -i timescaledb psql -U postgres -q -v ON_ERROR_STOP=1 -c 'set default_transaction_read_only=on' "
                f"-c \"\\copy ({sql}) to stdout with csv\"")
        r = sh(["ssh", "-o", "ConnectTimeout=10", "-o", "BatchMode=yes", host, psql], timeout=300)
        if r.returncode == 0:
            open(os.path.join(tmp, name), "w").write(r.stdout)
        else:
            print(f"warning: {name} not read; keeping the previous forecast section: {r.stderr.strip()[:200]}", file=sys.stderr)
    # Planned power-cut stops (Machines agent, live 2026-12-06): read-only, counts only. A missing file = none yet.
    r = sh(["ssh", "-o", "ConnectTimeout=10", "-o", "BatchMode=yes", host, "cat /srv/lpd/planned-events.jsonl 2>/dev/null || true"])
    if r.returncode == 0:
        open(os.path.join(tmp, "planned.jsonl"), "w").write(r.stdout)
    pi = os.environ.get("LP_HOSTING_PI_SSH")
    if pi:
        r = sh(["ssh", "-o", "ConnectTimeout=10", "-o", "BatchMode=yes", pi,
                "grep -a -- '-> graceful shutdown' ~/soc_guard.log ~/load_guard.log | cut -c1-200"])
        if r.returncode == 0:
            open(os.path.join(tmp, "guard.txt"), "w").write(r.stdout)
        else:
            print("warning: guard logs not read; keeping the previous guard section", file=sys.stderr)


FORECAST_SQL = {
    "grid_edges.csv": "with p as (select ts, case when grid_voltage > 0 then grid_voltage > 150 else grid_up end up from solar_metrics "
                      "where (grid_voltage > 0 or (raw ? 'src' and grid_up is not null))), e as (select ts, up, lag(up) over (order by ts) prev from p) "
                      "select extract(epoch from ts)::bigint, up::int from e where prev is distinct from up order by ts",
    "outage_prob.csv": "select extract(epoch from generated_at)::bigint, dow, hour, value from predictions where kind = 'outage_prob' order by 1",
}
RISKY = 0.10  # a "risky hour" in the forecast: at least a 1 in 10 chance of a grid cut in that weekday + hour


def forecast_check(src, cut_ts):
    """How many grid cuts the outage forecast (predictions.outage_prob, one weekday x hour table rebuilt every 30 min)
    had marked risky before they happened, and how long before. Plus the same rule replayed on the older cuts."""
    ep, pp = os.path.join(src, "grid_edges.csv"), os.path.join(src, "outage_prob.csv")
    if not (os.path.exists(ep) and os.path.exists(pp)):
        return None
    edges = [(int(a), int(b)) for a, b in csv.reader(open(ep)) if a]
    cuts = [(ts, edges[n + 1][0]) for n, (ts, up) in enumerate(edges) if not up and n + 1 < len(edges) and edges[n + 1][0] - ts >= 120]
    cuts = [c for c in cuts if c[1] <= cut_ts]
    runs = {}
    for g, d, h, v in csv.reader(open(pp)):
        if g:
            runs.setdefault(int(g), {})[(int(d), int(h))] = float(v)
    gens = sorted(runs)
    if not gens or not cuts:
        return None
    slot = lambda t: (datetime.fromtimestamp(t, PKT).isoweekday() % 7, datetime.fromtimestamp(t, PKT).hour)
    live, leads = [c for c in cuts if c[0] > gens[0] + 3600], []
    for a, _ in live:
        lead = 0
        for g in reversed([g for g in gens if g <= a - 60]):
            if runs[g][slot(a)] < RISKY:
                break
            lead = a - g
        if lead:
            leads.append(lead / 3600)
    leads.sort()
    # Replay: the same weekday x hour share of minutes without grid, from the cuts before each one (4+ weeks of history).
    t0, seen_old, n_old = cuts[0][0], 0, 0
    for i, (a, _) in enumerate(cuts):
        if a - t0 < 28 * 86400 or a > gens[0]:
            continue
        down = sum(1 for x, y in cuts[:i] for t in range(x, min(y, a), 60) if slot(t) == slot(a))
        n_old += 1
        seen_old += down / ((a - t0) / 86400 / 7 * 60) >= RISKY
    last = runs[gens[-1]]
    return {
        "since": datetime.fromtimestamp(gens[0], PKT).strftime("%Y-%m-%d"), "runs": len(gens), "risky_p": RISKY,
        "risky_share_pct": round(100 * sum(v >= RISKY for v in last.values()) / len(last)),
        "cuts": len(live), "seen": len(leads),
        "min_lead_h": round(leads[0], 1) if leads else None, "median_lead_h": round(leads[len(leads) // 2], 1) if leads else None, "max_lead_h": round(leads[-1], 1) if leads else None,
        "replay_cuts": n_old, "replay_seen": int(seen_old),
    }


def planned_stops(src, cut_ts):
    """Counts of planned power-cut stops from the node's event log (dry runs and test lines left out)."""
    path = os.path.join(src, "planned.jsonl")
    if not os.path.exists(path):
        return None
    ev = []
    for line in open(path, errors="replace"):
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if not e.get("dry") and e.get("at", 0) < cut_ts:
            ev.append(e)
    stopped = [e for e in ev if e.get("kind") == "stopped" and e.get("reason", "power") == "power"]
    return {"stops": len(stopped), "machines": sum(int(e.get("machines") or 0) for e in stopped),
            "resumed": sum(1 for e in ev if e.get("kind") == "resumed")}


def parse_guard(path):
    """Lines like '<file>:2026-09-07 16:31:59 SOC 86% <= 86% on two reads (grid_up=False) -> graceful shutdown of servers' (UTC)."""
    ev = []
    for line in open(path, errors="replace"):
        m = re.search(r"(soc_guard|load_guard)\.log:(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) (.*)", line)
        if not m:
            continue
        ts = int(datetime.strptime(m.group(2), "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc).timestamp())
        txt = m.group(3)
        if m.group(1) == "load_guard":
            kind = "load"
        else:
            soc = re.search(r"SOC (\d+)%", txt)
            ok = soc and int(soc.group(1)) >= 2 and "grid_up=False" in txt
            kind = "battery" if ok else "false_alarm"
        ev.append((ts, kind))
    return sorted(ev)


def build(src):
    s = json.load(open(os.path.join(src, "summary.json")))
    priv = json.load(open(os.path.join(src, "private.json")))["incidents"]
    gpath = os.path.join(src, "guard.txt")
    guard_ev = parse_guard(gpath) if os.path.exists(gpath) else None
    prev = None
    if os.path.exists(os.path.join(OUT, "summary.json")):
        prev = json.load(open(os.path.join(OUT, "summary.json")))

    day_of = lambda ts: datetime.fromtimestamp(ts, PKT).strftime("%Y-%m-%d")
    cut_ts = int(datetime.strptime(s["data_through"], "%Y-%m-%d %H:%M").replace(tzinfo=PKT).timestamp())

    # ---- incidents: cause by overlap, then round (start to the hour, length to 5 minutes) ----
    incidents = []
    for x in priv:
        cause = "grid_cut" if x["grid_cut"] else ("down" if x["recorded_down"] else "no_record")
        if guard_ev:
            hit = [k for ts, k in guard_ev if x["start"] - 1800 <= ts <= x["end"]]
            if "battery" in hit:
                cause = "battery_guard"
            elif "load" in hit:
                cause = "load_guard"
            elif "false_alarm" in hit:
                cause = "guard_false_alarm"
        if x["minutes"] >= 7 * 1440:
            cause = "monitor_dead"
        a = ANNOTATIONS.get(day_of(x["start"]))
        if a and x["minutes"] >= a[1]:
            cause = a[0]
        st = datetime.fromtimestamp(x["start"], PKT)
        incidents.append({"start": st.strftime("%Y-%m-%d %H:00"), "minutes": int(round(x["minutes"] / 5) * 5), "cause": cause,
                          "recorded": "down" if x["recorded_down"] else "no record"})

    # ---- guard shutdowns, by local day ----
    if guard_ev is not None:
        ge = [(ts, k) for ts, k in guard_ev if ts < cut_ts]
        guard = {k: sum(1 for _, kk in ge if kk == k) for k in ("battery", "load", "false_alarm")}
        guard["battery_days"] = sorted({day_of(ts) for ts, k in ge if k == "battery"})
        guard["load_days"] = sorted({day_of(ts) for ts, k in ge if k == "load"})
        guard["false_alarm_days"] = sorted({day_of(ts) for ts, k in ge if k == "false_alarm"})
        guard["last_battery_day"] = guard["battery_days"][-1] if guard["battery_days"] else None
    else:
        guard = (prev or {}).get("guard")

    # ---- compact arrays for the page ----
    days = s["days"]
    col = lambda k, nd=None: [(round(d[k], nd) if nd is not None and d.get(k) is not None else d.get(k)) for d in days]
    hourly_w = {h["t"]: h for h in s["server_power"]["hourly"]}
    hu = s["uptime"]["hourly"]
    out = {
        "generated_at": s["generated_at"], "data_through": s["data_through"], "delay_hours": s["delay_hours"],
        "timezone": s["timezone"], "from": s["from"],
        "uptime": {k: v for k, v in s["uptime"].items() if k != "hourly"},
        "grid": s["grid"],
        "solar": {**{k: v for k, v in s["solar"].items() if k != "profile_last_30_days"}, "profile_w": [p["avg_w"] for p in s["solar"]["profile_last_30_days"]]},
        "server_power": {k: v for k, v in s["server_power"].items() if k != "hourly"},
        "internet": s["internet"],
        "dataset": s["dataset"],
        "guard": guard,
        "forecast": forecast_check(src, cut_ts) or (prev or {}).get("forecast"),
        "planned_stops": planned_stops(src, cut_ts) or (prev or {}).get("planned_stops"),
        "days": {
            "start": days[0]["day"], "n": len(days),
            "up_min": col("up_min"), "down_min": col("down_min"), "norecord_min": col("norecord_min"),
            "grid_out_min": [int(round(d.get("grid_out_min", 0))) if "solar_cov_min" in d or d.get("grid_out_min") else None for d in days],
            "grid_cuts": [d.get("grid_cuts", 0) if "solar_cov_min" in d or d.get("grid_cuts") else None for d in days],
            "solar_kwh": col("solar_kwh", 1), "solar_cov_min": col("solar_cov_min"), "solar_peak_w": col("solar_peak_w"),
            "soc_min": col("soc_min"), "server_kwh": col("server_kwh", 2), "server_avg_w": col("server_avg_w"), "server_hours": col("server_hours"),
            "net_loss_pct": col("net_loss_pct", 2), "net_down_min": col("net_down_min"),
        },
        "hourly": {"start": datetime.fromtimestamp(hu[0]["t"], PKT).strftime("%Y-%m-%d %H:00"), "n": len(hu),
                   "up": [h["up"] for h in hu], "server_w": [hourly_w.get(h["t"], {}).get("avg_w") for h in hu]},
        "incidents": incidents,
    }

    os.makedirs(OUT, exist_ok=True)
    # Public wording (Waleed 2026-12-06): the Pi is the "community gateway"; never Pi/VPS/homelab in published files.
    for k in ("server_power", "internet"):
        if out[k].get("method"):
            out[k]["method"] = re.sub(r"\bgateway Pi\b", "community gateway", out[k]["method"])
    json.dump(out, open(os.path.join(OUT, "summary.json"), "w"), separators=(",", ":"))
    with open(os.path.join(OUT, "daily.csv"), "w", newline="") as f:
        keys = ["day", "up_min", "down_min", "norecord_min", "grid_out_min", "grid_cuts", "solar_kwh", "solar_cov_min", "solar_peak_w", "soc_min",
                "server_kwh", "server_avg_w", "server_hours", "net_loss_pct", "net_down_min"]
        w = csv.writer(f, lineterminator="\n"); w.writerow(keys)
        for i, d in enumerate(days):
            w.writerow([d["day"]] + ["" if out["days"][k][i] is None else out["days"][k][i] for k in keys[1:]])
    with open(os.path.join(OUT, "hourly.csv"), "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(["hour_pakistan_time", "server_answered_share", "server_avg_watts"])
        for h in hu:
            w.writerow([datetime.fromtimestamp(h["t"], PKT).strftime("%Y-%m-%d %H:00"), "" if h["up"] is None else h["up"], hourly_w.get(h["t"], {}).get("avg_w", "")])
    with open(os.path.join(OUT, "incidents.csv"), "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(["start_hour_pakistan_time", "minutes", "cause", "recorded"])
        for x in incidents:
            w.writerow([x["start"], x["minutes"], x["cause"], x["recorded"]])
    return out


def scan():
    bad = []
    for name in sorted(os.listdir(OUT)):
        if not name.endswith((".json", ".csv")):
            continue  # photos/ is checked by eye (see its README)
        text = ALLOW.sub("", open(os.path.join(OUT, name), errors="replace").read())
        for label, rx in SCAN:
            for m in rx.finditer(text):
                bad.append((name, label, m.group(0)))
    return bad


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-dir")
    ap.add_argument("--scan-only", action="store_true")
    a = ap.parse_args()
    if not a.scan_only:
        if a.from_dir:
            out = build(a.from_dir)
        else:
            with tempfile.TemporaryDirectory() as tmp:
                fetch(tmp)
                out = build(tmp)
        print(f"wrote public/hosting: {out['days']['n']} days from {out['from']}, through {out['data_through']}, {len(out['incidents'])} incidents")
    bad = scan()
    print("privacy scan:", ", ".join(l for l, _ in SCAN), "->", "clean" if not bad else f"{len(bad)} hit(s)")
    for name, label, hit in bad[:20]:
        print(f"  {name}: {label}: {hit!r}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
