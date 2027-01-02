#!/usr/bin/env python3
"""Refresh the data behind /how-we-host (public/hosting/*). Uptime only (host-neutral, 2026-12-24).

The page never queries our servers. A read-only export runs on the main server four times a day (its own
directory and timer, lpd-hosting-export) and writes daily/hourly aggregates there. This script copies that
file, keeps ONLY uptime, runs a privacy scan and writes:

  public/hosting/summary.json   what the page renders (compact arrays)
  public/hosting/daily.csv      one row per day: minutes answered, silent, not recorded
  public/hosting/hourly.csv     last 14 days: share of checks answered per hour (UTC)
  public/hosting/incidents.csv  every stretch of 10 minutes or more where the main server did not answer: start (UTC), minutes

Nothing about place, time zone, power, hardware, network, causes or forecasts is written, whatever the export holds
(the export's other sections are dropped here, and the scan below fails the run if any of those words get through).

Usage (machine addresses come from the environment, never from this repo):
  LP_HOSTING_SSH=user@server python3 scripts/update-hosting.py
  python3 scripts/update-hosting.py --from-dir DIR      # DIR holds the export's summary.json and private.json
  python3 scripts/update-hosting.py --reduce            # rewrite the current public/hosting files as uptime only
  python3 scripts/update-hosting.py --scan-only         # re-run the privacy scan on public/hosting

Then commit public/hosting/ (a push to main deploys it). Nothing here publishes on its own.
"""
import argparse, csv, hashlib, json, os, re, subprocess, sys, tempfile
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "hosting")
REMOTE = "/opt/lpd-hosting-export/out"
EXPORT_TZ = timezone(timedelta(hours=5))   # the export writes local wall-clock strings; we publish UTC only
UTC = timezone.utc
UPTIME_KEYS = ("method", "new_monitor_from", "since_new_monitor", "before_new_monitor", "last_30_days", "all",
               "current_streak_hours", "longest_stretch_since_new_monitor_min", "stretches_10min_plus_since_new_monitor")

# What must never appear in anything under public/hosting (checked on every run, and by --scan-only).
SCAN = [
    ("IPv4 address", re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")),
    ("MAC address", re.compile(r"\b(?:[0-9a-f]{2}:){5}[0-9a-f]{2}\b", re.I)),
    ("email", re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")),
    ("phone number", re.compile(r"\+\d{10,13}\b|\b03\d{2}[ -]?\d{7}\b|\b923\d{9}\b")),
    ("internal hostname", re.compile(r"techrealm|\.local\b|\.lan\b", re.I)),
    ("place or time zone", re.compile(r"asia/|utc\+", re.I)),
    ("internal words", re.compile(r"homelab|\bVPS\b|\bPi\b|raspberry", re.I)),
    ("power or setup", re.compile(r"grid|solar|inverter|battery|\bsoc\b|guard|gateway|forecast|watt|kwh|power|cut\b|bare.?metal", re.I)),
    ("other services", re.compile(r"bringit|phone|pbx|\bpay|s10\b|camera|photovault|studiolib|presence|speedtest|internet", re.I)),
    ("coordinates", re.compile(r"\b[23]\d\.\d{3,}\s*,\s*[67]\d\.\d{3,}\b")),
    ("serial or key", re.compile(r"serial|password|passwd|token|secret|ssid|wi-?fi", re.I)),
]

# Names this public file does not spell out (internal host names, places, people and accounts, providers, other services of ours):
# the first 16 hex digits of sha256 of a lowercase word (a run of letters and digits) or of two such words joined by one space,
# the same scheme as tests/lib/hashed-words.js.
NAMES = frozenset("""0e3726a3a8665f5f 159c81665fdbadb3 168a3276263242e0 1b269162f8eeb4c2 2790db957ff457e0 2963107981e1c5b4 2a495a6770e82bae
    2fc349fac9e66844 3271881e8910b4d9 33f3e9c1145dc4f5 3c6da283e23f81ab 5a4a5de9d3203d34 65d906f4c511d149 69b249e891888df8 72f17d76c6d4e5d9
    7758c9f9b98cf92b 7d2241f644828344 83525b1cea2974db 847904a1916bb66c 997f1d59436bf743 ad1d0a33d1475e29 af7b981b26a5a477 bd5cee23f3bc6476
    d2c6253d1af4222f d34beeb70cddcc1f dcf41e7a0305d821 e8bfacb0a90e39b0 eca1dbf552edfe30 f4e6f4dc80f8552d feb81ca45117d135""".split())


def named(text):
    """The words of text whose hash is in NAMES."""
    words = [w for w in re.split(r"[^a-z0-9]+", text.lower()) if w]
    seen, hits = set(), []
    for w in words + [a + " " + b for a, b in zip(words, words[1:])]:
        if w not in seen:
            seen.add(w)
            if hashlib.sha256(w.encode()).hexdigest()[:16] in NAMES:
                hits.append(w)
    return hits


def sh(cmd, timeout=120):
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)


def fetch(tmp):
    host = os.environ.get("LP_HOSTING_SSH")
    if not host:
        sys.exit("set LP_HOSTING_SSH=user@server (or use --from-dir / --reduce)")
    for f in ("summary.json", "private.json"):   # read only: a copy from the export directory
        r = sh(["scp", "-q", "-o", "ConnectTimeout=10", f"{host}:{REMOTE}/{f}", os.path.join(tmp, f)])
        if r.returncode:
            sys.exit(f"could not copy {f}: {r.stderr.strip()[:200]}")


def utc_from_local(s):
    """'YYYY-MM-DD HH:MM' in the export's wall clock -> the same moment as 'YYYY-MM-DD HH:MM' UTC."""
    return datetime.strptime(s, "%Y-%m-%d %H:%M").replace(tzinfo=EXPORT_TZ).astimezone(UTC).strftime("%Y-%m-%d %H:%M")


def utc_hour(ts):
    return datetime.fromtimestamp(ts, UTC).strftime("%Y-%m-%d %H:00")


def write(out):
    """Write the four public files from the uptime-only view."""
    os.makedirs(OUT, exist_ok=True)
    json.dump(out, open(os.path.join(OUT, "summary.json"), "w"), separators=(",", ":"))
    d = out["days"]
    start = datetime.strptime(d["start"], "%Y-%m-%d")
    with open(os.path.join(OUT, "daily.csv"), "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(["day", "up_min", "down_min", "norecord_min"])
        for i in range(d["n"]):
            w.writerow([(start + timedelta(days=i)).strftime("%Y-%m-%d"), d["up_min"][i], d["down_min"][i], d["norecord_min"][i]])
    h = out["hourly"]
    h0 = datetime.strptime(h["start"], "%Y-%m-%d %H:%M")
    with open(os.path.join(OUT, "hourly.csv"), "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(["hour_utc", "server_answered_share"])
        for i, v in enumerate(h["up"]):
            w.writerow([(h0 + timedelta(hours=i)).strftime("%Y-%m-%d %H:00"), "" if v is None else v])
    with open(os.path.join(OUT, "incidents.csv"), "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(["start_hour_utc", "minutes"])
        for x in out["incidents"]:
            w.writerow([x["start"], x["minutes"]])


def build(src):
    """From the export (summary.json + private.json): uptime, days, hours and incidents. Everything else is dropped."""
    s = json.load(open(os.path.join(src, "summary.json")))
    priv = json.load(open(os.path.join(src, "private.json")))["incidents"]
    days, hu = s["days"], s["uptime"]["hourly"]
    out = {
        "generated_at": s["generated_at"], "data_through": utc_from_local(s["data_through"]), "delay_hours": s["delay_hours"],
        "from": s["from"],
        "uptime": {k: s["uptime"][k] for k in UPTIME_KEYS if k in s["uptime"]},
        "days": {"start": days[0]["day"], "n": len(days),
                 "up_min": [d.get("up_min") for d in days], "down_min": [d.get("down_min") for d in days], "norecord_min": [d.get("norecord_min") for d in days]},
        "hourly": {"start": utc_hour(hu[0]["t"]), "n": len(hu), "up": [h["up"] for h in hu]},
        # start to the hour, length to 5 minutes; no cause
        "incidents": [{"start": utc_hour(x["start"]), "minutes": int(round(x["minutes"] / 5) * 5)} for x in priv],
    }
    write(out)
    return out


def reduce_public():
    """Rewrite the current public/hosting/summary.json as uptime only (also converts an older file's local times to UTC)."""
    old = json.load(open(os.path.join(OUT, "summary.json")))
    local = "timezone" in old   # older files carried local wall-clock times and named the zone
    conv = utc_from_local if local else (lambda x: x)
    d, h = old["days"], old["hourly"]
    out = {
        "generated_at": old["generated_at"], "data_through": conv(old["data_through"]), "delay_hours": old["delay_hours"],
        "from": old["from"],
        "uptime": {k: old["uptime"][k] for k in UPTIME_KEYS if k in old["uptime"]},
        "days": {"start": d["start"], "n": d["n"], "up_min": d["up_min"], "down_min": d["down_min"], "norecord_min": d["norecord_min"]},
        "hourly": {"start": conv(h["start"]), "n": h["n"], "up": h["up"]},
        "incidents": [{"start": conv(x["start"]), "minutes": x["minutes"]} for x in old["incidents"]],
    }
    write(out)
    return out


def scan():
    bad = []
    for root, _, files in os.walk(OUT):
        for name in sorted(files):
            path = os.path.join(root, name)
            rel = os.path.relpath(path, OUT)
            if not name.endswith((".json", ".csv", ".txt")):
                bad.append((rel, "unexpected file", name))   # only the four data files belong here
                continue
            text = open(path, errors="replace").read()
            for label, rx in SCAN:
                for m in rx.finditer(text):
                    bad.append((rel, label, m.group(0)))
            for w in named(text):
                bad.append((rel, "internal name, place, person or provider", w))
    return bad


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-dir")
    ap.add_argument("--reduce", action="store_true")
    ap.add_argument("--scan-only", action="store_true")
    a = ap.parse_args()
    if not a.scan_only:
        if a.reduce:
            out = reduce_public()
        elif a.from_dir:
            out = build(a.from_dir)
        else:
            with tempfile.TemporaryDirectory() as tmp:
                fetch(tmp)
                out = build(tmp)
        print(f"wrote public/hosting: {out['days']['n']} days from {out['from']}, through {out['data_through']} UTC, {len(out['incidents'])} incidents")
    bad = scan()
    print("privacy scan:", ", ".join(l for l, _ in SCAN), "+ internal names ->", "clean" if not bad else f"{len(bad)} hit(s)")
    for name, label, hit in bad[:20]:
        print(f"  {name}: {label}: {hit!r}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
