#!/usr/bin/env python3
"""Regenerate src/data/site-stats.json: Cloudflare traffic for our own apps + tokens processed by our agents.

Usage (no token is stored anywhere; read-only API calls only):
  lp run --keys CLOUDFLARE_API_TOKEN_X -- python3 scripts/update-stats.py   # a token with Zone Analytics: Read
  python3 scripts/update-stats.py            # falls back to this Mac's `wrangler login` OAuth token
  python3 scripts/update-stats.py --skip-tokens | --skip-cloudflare   # keep the other half from the current file
  python3 scripts/update-stats.py --private-report /tmp/x.json        # full zone ranking, NEVER commit it
  LP_STATS_HOSTS="Global compute=root@host,Cluster Pi=user@host" python3 scripts/update-stats.py   # add machines (ssh, read-only)

Public rules (Waleed 2026-12-05): only our own apps on the allowlist below (no client sites, no Nabeel hosting stores,
nothing bringit or sevenarts.media); numbers are never rounded up; token usage is "processed by our team's AI agents",
read from usage fields only (no conversation content leaves the machine).
"""
import argparse, datetime as dt, json, os, re, subprocess, sys, urllib.error, urllib.request
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'data', 'site-stats.json')
ACCOUNT = 'cd153184b3d265676b33a1fe926bc315'  # our own Cloudflare account (not a client's)

# Our public apps and the exact hostnames that serve them. `repo` ties an app to a "From us, with love" card.
APPS = [
    {'id': 'logicpacks', 'name': 'logicpacks.io', 'zone': 'logicpacks.io', 'hosts': ['logicpacks.io', 'www.logicpacks.io']},
    {'id': 'lazyware', 'name': 'Lazyware', 'repo': 'waleedsworld/lazyware', 'zone': 'lazyware.me', 'hosts': ['lazyware.me', 'www.lazyware.me']},
    {'id': 'preservemy-world', 'name': 'preservemy.world', 'zone': 'preservemy.world', 'hosts': ['preservemy.world', 'game.preservemy.world']},
    {'id': 'waleeds-world', 'name': 'waleeds.world', 'zone': 'waleeds.world', 'hosts': ['waleeds.world', 'www.waleeds.world']},
    {'id': 'techrealm', 'name': 'techrealm.online', 'zone': 'techrealm.online', 'hosts': ['techrealm.online', 'www.techrealm.online', 'services.techrealm.online']},
]
# Never shown, never fetched per host (client sites, stores, bringit, sevenarts.media). Listed for the private report.
EXCLUDED_ZONES = {'bringit.now': 'bringit', 'sevenarts.media': 'sevenarts.media', 'techrealm.ai': 'client APIs + bringit host',
                  'zuhd.au': 'client', 'zuhd.store': 'client', 'digitalsoftwaremarket.ai': 'client (DSM)',
                  'digitalsoftwaremarket.online': 'client (DSM)', 'digitalsoftwaremarekt.ai': 'client (DSM)',
                  'digitalsoftwareplanet.com': 'client (DSM)', 'digitechtrading.net': 'client', 'bullnhen.com': 'client (7arts)',
                  'oleaf.store': 'client store', 'aureate.agency': 'client', 'heyharoon.io': 'personal', 'salesaaz.com': 'client',
                  'rukhsaredil.com': 'client', 'areu.cool': 'unclear owner', 'mealgenerator.app': 'unclear owner',
                  'doless.work': 'test domain', 'preserved.world': 'redirect'}


def cf_token():
    tok = os.environ.get('CLOUDFLARE_API_TOKEN')
    if tok:
        return tok
    subprocess.run(['npx', '-y', 'wrangler@latest', 'whoami'], capture_output=True)  # refreshes the OAuth token
    cfg = os.path.expanduser('~/Library/Preferences/.wrangler/config/default.toml')
    m = re.search(r'^oauth_token\s*=\s*"([^"]+)"', open(cfg).read(), re.M)
    if not m:
        sys.exit('no Cloudflare token: set CLOUDFLARE_API_TOKEN (Zone Analytics: Read) or run `wrangler login`')
    return m.group(1)


class CF:
    def __init__(self, token):
        self.h = {'Authorization': 'Bearer ' + token, 'User-Agent': 'lp-site-stats/1', 'Content-Type': 'application/json'}

    def call(self, path, body=None):
        req = urllib.request.Request('https://api.cloudflare.com/client/v4' + path, headers=self.h,
                                     data=json.dumps(body).encode() if body else None)
        try:
            d = json.load(urllib.request.urlopen(req, timeout=60))
        except urllib.error.HTTPError as e:
            d = json.load(e)
        if d.get('errors'):
            raise SystemExit(f'Cloudflare error on {path}: {str(d["errors"])[:300]}')
        return d

    def gql(self, q, v):
        return self.call('/graphql', {'query': q, 'variables': v})['data']['viewer']


Q_ZONE = '''query($z:String!,$s:Date!,$e:Date!){viewer{zones(filter:{zoneTag:$z}){httpRequests1dGroups(limit:400,filter:{date_geq:$s,date_leq:$e}){dimensions{date} sum{requests bytes pageViews} uniq{uniques}}}}}'''
Q_HOST = '''query($z:String!,$s:Time!,$e:Time!,$h:[String!]){viewer{zones(filter:{zoneTag:$z}){
 t: httpRequestsAdaptiveGroups(limit:10,filter:{datetime_geq:$s,datetime_lt:$e,requestSource:"eyeball",clientRequestHTTPHost_in:$h}){count sum{visits edgeResponseBytes}}
 c: httpRequestsAdaptiveGroups(limit:300,filter:{datetime_geq:$s,datetime_lt:$e,requestSource:"eyeball",clientRequestHTTPHost_in:$h},orderBy:[count_DESC]){count dimensions{clientCountryName}}
 d: httpRequestsAdaptiveGroups(limit:40,filter:{datetime_geq:$s,datetime_lt:$e,requestSource:"eyeball",clientRequestHTTPHost_in:$h},orderBy:[date_ASC]){count dimensions{date}}}}}'''


def cloudflare(today, private):
    cf = CF(cf_token())
    end = today - dt.timedelta(days=1)                  # last full UTC day
    s30 = end - dt.timedelta(days=29)
    s365 = today - dt.timedelta(days=364)               # free plan keeps ~365 days of daily groups
    zones = [z for z in cf.call('/zones?per_page=50')['result'] if z['account']['id'] == ACCOUNT]
    zid = {z['name']: z['id'] for z in zones}
    ranking = []
    for z in zones:
        rows = cf.gql(Q_ZONE, {'z': z['id'], 's': str(s365), 'e': str(end)})['zones'][0]['httpRequests1dGroups']
        r30 = [r for r in rows if r['dimensions']['date'] >= str(s30)]
        tot = lambda rs: {'requests': sum(r['sum']['requests'] for r in rs), 'bytes': sum(r['sum']['bytes'] for r in rs),
                          'page_views': sum(r['sum']['pageViews'] for r in rs),
                          'daily_uniques_summed': sum(r['uniq']['uniques'] for r in rs)}
        ranking.append({'zone': z['name'], 'ours_public': any(a['zone'] == z['name'] for a in APPS),
                        'excluded_because': EXCLUDED_ZONES.get(z['name']), 'last_30d': tot(r30), 'last_365d': tot(rows),
                        'first_day_in_window': min((r['dimensions']['date'] for r in rows), default=None)})
    ranking.sort(key=lambda r: -r['last_30d']['requests'])
    if private:
        projects = cf.call(f'/accounts/{ACCOUNT}/pages/projects')['result']
        json.dump({'zones': ranking, 'pages_projects': [{'name': p['name'], 'domains': p.get('domains')} for p in projects]},
                  open(private, 'w'), indent=1)
    t0 = dt.datetime.combine(s30, dt.time(), dt.timezone.utc)
    t1 = dt.datetime.combine(today, dt.time(), dt.timezone.utc)
    apps = []
    daily = Counter()  # requests per UTC day, summed across the same app hosts as the totals (feeds the home bar chart)
    for a in APPS:
        v = cf.gql(Q_HOST, {'z': zid[a['zone']], 's': t0.isoformat().replace('+00:00', 'Z'), 'e': t1.isoformat().replace('+00:00', 'Z'), 'h': a['hosts']})['zones'][0]
        t = v['t'][0] if v['t'] else {'count': 0, 'sum': {'visits': 0, 'edgeResponseBytes': 0}}
        for r in v.get('d') or []:
            daily[r['dimensions']['date']] += r['count']
        countries = [c for c in v['c'] if c['dimensions']['clientCountryName'] not in ('', 'XX', 'T1')]
        apps.append({k: a[k] for k in ('id', 'name', 'repo') if k in a} | {
            'hosts': a['hosts'], 'requests': t['count'], 'visits': t['sum']['visits'], 'bytes': t['sum']['edgeResponseBytes'],
            'countries': len(countries)})
    apps.sort(key=lambda a: -a['requests'])
    return {'source': 'Cloudflare GraphQL Analytics (httpRequestsAdaptiveGroups, eyeball traffic, per hostname)',
            'window': {'from': str(s30), 'to': str(end), 'days': 30},
            'note': 'Cloudflare samples these counts (estimates); requests include bots and crawlers; visits are Cloudflare visits.',
            'apps': apps,
            'daily': [{'date': str(s30 + dt.timedelta(days=i)), 'requests': daily.get(str(s30 + dt.timedelta(days=i)), 0)} for i in range(30)],
            'totals': {'apps': len(apps), 'requests': sum(a['requests'] for a in apps), 'visits': sum(a['visits'] for a in apps),
                       'bytes': sum(a['bytes'] for a in apps)}}


# ---- tokens: usage numbers only, de-duplicated across machines ---------------------------------------------
# Each machine runs scripts/agent-usage.py (locally, or over ssh for LP_STATS_HOSTS="Label=user@host,Label2=user@host2";
# hosts stay out of the repo) and returns hashed turn keys with their numbers; a turn seen on two machines counts once,
# credited to the first machine listed (this Mac first).
USAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'agent-usage.py')


def _decode(b64):
    import base64, gzip
    return json.loads(gzip.decompress(base64.b64decode(b64)))


def machine_usage(label, target):
    src = open(USAGE, 'rb').read()
    if target == 'local':
        out = subprocess.run([sys.executable, USAGE], capture_output=True, check=True).stdout
    else:
        cmd = 'S=python3; [ "$(id -u)" = 0 ] || S="sudo -n python3"; nice -n 19 $S -'
        r = subprocess.run(['ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', target, cmd], input=src, capture_output=True)
        if r.returncode != 0:
            print(f'skip {label}: unreachable ({r.stderr.decode()[:120].strip()})', file=sys.stderr)
            return None
        out = r.stdout
    return _decode(out)


def summarize(rows):
    tot, by_month = Counter(), defaultdict(Counter)
    for day, _kind, i, o, cw, cr in rows:
        for c in (tot, by_month[day[:7] or 'unknown']):
            c['input'] += i; c['output'] += o; c['cache_write'] += cw; c['cache_read'] += cr; c['turns'] += 1
    w = lambda c: c['input'] + c['output'] + c['cache_write'] + c['cache_read']
    days = sorted(r[0] for r in rows if r[0])
    return {'input': tot['input'], 'output': tot['output'], 'cache_write': tot['cache_write'], 'cache_read': tot['cache_read'],
            'turns': tot['turns'], 'total_with_cache_reads': w(tot), 'total_without_cache_reads': w(tot) - tot['cache_read'],
            'first_day': days[0] if days else None,
            'by_month': {m: {'with_cache_reads': w(c), 'without_cache_reads': w(c) - c['cache_read']} for m, c in sorted(by_month.items())}}


def tokens(today):
    machines = [("lead developer's Mac", 'local')]
    for item in filter(None, os.environ.get('LP_STATS_HOSTS', '').split(',')):
        label, _, target = item.partition('=')
        machines.append((label.strip(), target.strip()))
    seen, per, all_rows, skipped = set(), [], [], []
    for label, target in machines:
        d = machine_usage(label, target)
        if d is None:
            skipped.append(label)
            continue
        rows = [v for k, v in d['entries'].items() if k not in seen]
        seen.update(d['entries'])
        all_rows += rows
        s = summarize(rows)
        per.append({'machine': label, 'claude_code': summarize([r for r in rows if r[1] == 'c'])['total_with_cache_reads'],
                    'codex': summarize([r for r in rows if r[1] == 'x'])['total_with_cache_reads'],
                    'total_with_cache_reads': s['total_with_cache_reads'], 'total_without_cache_reads': s['total_without_cache_reads'],
                    'turns': s['turns'], 'duplicates_of_other_machines': len(d['entries']) - len(rows)})
    combined = summarize(all_rows)
    # Live counter on the home page (Waleed 2026-12-05: "make the numbers always moving"): the page shows
    # total + rate_per_sec x (now - measured_at). rate = average tokens per second (same definition as the total,
    # cache reads included) over the 7 most recent FULL UTC days, i.e. today-7 .. today-1. Never extrapolated by us here.
    per_day = Counter()
    for day, _kind, i, o, cw, cr in all_rows:
        if day:
            per_day[day] += i + o + cw + cr
    win = [str(today - dt.timedelta(days=k)) for k in range(7, 0, -1)]
    combined['measured_at'] = dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z')
    combined['rate_window'] = {'from': win[0], 'to': win[-1], 'days': 7, 'tokens': sum(per_day[d] for d in win)}
    combined['rate_per_sec'] = round(combined['rate_window']['tokens'] / (7 * 86400), 3)
    return {'source': 'Claude Code and Codex session logs (usage fields only) on our machines',
            'scope': "Tokens processed by our team's AI coding agents (Claude Code + Codex) across our machines. Not tokens served to users.",
            'since': combined['first_day'], 'to': str(today), 'machines': per, 'not_reached': skipped,
            'claude_code': summarize([r for r in all_rows if r[1] == 'c']), 'codex': summarize([r for r in all_rows if r[1] == 'x']),
            'combined': combined}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--skip-cloudflare', action='store_true')
    ap.add_argument('--skip-tokens', action='store_true')
    ap.add_argument('--private-report')
    a = ap.parse_args()
    today = dt.datetime.now(dt.timezone.utc).date()
    cur = json.load(open(OUT)) if os.path.exists(OUT) else {}
    out = {'updated': str(today),
           'cloudflare': cur.get('cloudflare') if a.skip_cloudflare else cloudflare(today, a.private_report),
           'tokens': cur.get('tokens') if a.skip_tokens else tokens(today)}
    # only what the site shows is kept: visits per app; no machines, no token usage, no totals
    apps = [{'repo': a['repo'], 'visits': a['visits']} for a in (out.get('cloudflare') or {}).get('apps', []) if a.get('repo')]
    json.dump({'updated': out['updated'], 'cloudflare': {'apps': apps}}, open(OUT, 'w'), indent=1)
    open(OUT, 'a').write('\n')
    print(json.dumps({'cloudflare': out['cloudflare'] and out['cloudflare']['totals'],
                      'tokens': out['tokens'] and {k: out['tokens']['combined'].get(k) for k in ('total_with_cache_reads', 'total_without_cache_reads', 'measured_at', 'rate_per_sec', 'rate_window')}}, indent=1))


if __name__ == '__main__':
    main()
