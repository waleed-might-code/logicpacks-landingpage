#!/usr/bin/env python3
"""Regenerate public/site-stats.json: Cloudflare traffic for our own apps + tokens processed by our agents.

Usage (no token is stored anywhere; read-only API calls only):
  lp run --keys CLOUDFLARE_API_TOKEN_X -- python3 scripts/update-stats.py   # a token with Zone Analytics: Read
  python3 scripts/update-stats.py            # falls back to this Mac's `wrangler login` OAuth token
  python3 scripts/update-stats.py --skip-tokens | --skip-cloudflare   # keep the other half from the current file
  python3 scripts/update-stats.py --private-report /tmp/x.json        # full zone ranking, NEVER commit it

Public rules (Waleed 2026-12-05): only our own apps on the allowlist below (no client sites, no Nabeel hosting stores,
nothing bringit or sevenarts.media); numbers are never rounded up; token usage is "processed by our team's AI agents",
read from usage fields only (no conversation content leaves the machine).
"""
import argparse, datetime as dt, glob, json, os, re, subprocess, sys, urllib.error, urllib.request
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'site-stats.json')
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
 c: httpRequestsAdaptiveGroups(limit:300,filter:{datetime_geq:$s,datetime_lt:$e,requestSource:"eyeball",clientRequestHTTPHost_in:$h},orderBy:[count_DESC]){count dimensions{clientCountryName}}}}}'''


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
    for a in APPS:
        v = cf.gql(Q_HOST, {'z': zid[a['zone']], 's': t0.isoformat().replace('+00:00', 'Z'), 'e': t1.isoformat().replace('+00:00', 'Z'), 'h': a['hosts']})['zones'][0]
        t = v['t'][0] if v['t'] else {'count': 0, 'sum': {'visits': 0, 'edgeResponseBytes': 0}}
        countries = [c for c in v['c'] if c['dimensions']['clientCountryName'] not in ('', 'XX', 'T1')]
        apps.append({k: a[k] for k in ('id', 'name', 'repo') if k in a} | {
            'hosts': a['hosts'], 'requests': t['count'], 'visits': t['sum']['visits'], 'bytes': t['sum']['edgeResponseBytes'],
            'countries': len(countries)})
    apps.sort(key=lambda a: -a['requests'])
    return {'source': 'Cloudflare GraphQL Analytics (httpRequestsAdaptiveGroups, eyeball traffic, per hostname)',
            'window': {'from': str(s30), 'to': str(end), 'days': 30},
            'note': 'Cloudflare samples these counts (estimates); requests include bots and crawlers; visits are Cloudflare visits.',
            'apps': apps,
            'totals': {'apps': len(apps), 'requests': sum(a['requests'] for a in apps), 'visits': sum(a['visits'] for a in apps),
                       'bytes': sum(a['bytes'] for a in apps)}}


# ---- tokens: usage numbers only, de-duplicated --------------------------------------------------------------
def _month(ts):
    return (ts or '')[:7] or 'unknown'


def claude_usage(root):
    seen, by_month, first = set(), defaultdict(Counter), None
    for path in glob.glob(os.path.join(root, '**', '*.jsonl'), recursive=True):
        with open(path, 'rb') as f:
            for raw in f:
                if b'"usage"' not in raw or b'"assistant"' not in raw:
                    continue
                try:
                    d = json.loads(raw)
                except ValueError:
                    continue
                m = d.get('message') if isinstance(d, dict) else None
                u = m.get('usage') if isinstance(m, dict) else None
                if not isinstance(u, dict):
                    continue
                key = m.get('id') or d.get('requestId') or d.get('uuid')
                if key in seen:
                    continue
                seen.add(key)
                c = by_month[_month(d.get('timestamp'))]
                c['input'] += u.get('input_tokens') or 0
                c['output'] += u.get('output_tokens') or 0
                c['cache_write'] += u.get('cache_creation_input_tokens') or 0
                c['cache_read'] += u.get('cache_read_input_tokens') or 0
                c['messages'] += 1
                ts = d.get('timestamp')
                if ts and (first is None or ts < first):
                    first = ts
    return by_month, first


def _codex_lines(path):
    if path.endswith('.zst'):
        out = subprocess.run(['zstd', '-dcq', path], capture_output=True).stdout
        return out.splitlines()
    with open(path, 'rb') as f:
        return f.readlines()


def codex_usage(roots):
    seen, by_month, first = set(), defaultdict(Counter), None
    files = [p for r in roots for p in glob.glob(os.path.join(r, '**', '*.jsonl*'), recursive=True)]
    for path in files:
        prev_total = None
        for raw in _codex_lines(path):
            if b'"token_count"' not in raw:
                continue
            try:
                d = json.loads(raw)
            except ValueError:
                continue
            p = d.get('payload')
            if not (isinstance(p, dict) and p.get('type') == 'token_count' and p.get('info')):
                continue
            tot, last = p['info'].get('total_token_usage') or {}, p['info'].get('last_token_usage') or {}
            if tot == prev_total:          # the same turn reported twice
                continue
            prev_total = tot
            key = (d.get('timestamp'), tot.get('total_tokens'), last.get('total_tokens'))
            if key in seen:                # a forked/resumed session that copied earlier events
                continue
            seen.add(key)
            inp, cached = last.get('input_tokens') or 0, last.get('cached_input_tokens') or 0
            c = by_month[_month(d.get('timestamp'))]
            c['input'] += max(inp - cached, 0)      # Codex input_tokens includes the cached part
            c['cache_read'] += cached
            c['cache_write'] += last.get('cache_write_input_tokens') or 0
            c['output'] += last.get('output_tokens') or 0  # reasoning tokens are part of output_tokens
            c['messages'] += 1
            ts = d.get('timestamp')
            if ts and (first is None or ts < first):
                first = ts
    return by_month, first


def summarize(by_month):
    tot = Counter()
    for c in by_month.values():
        tot.update(c)
    with_cache = tot['input'] + tot['output'] + tot['cache_write'] + tot['cache_read']
    return {'input': tot['input'], 'output': tot['output'], 'cache_write': tot['cache_write'], 'cache_read': tot['cache_read'],
            'turns': tot['messages'], 'total_with_cache_reads': with_cache, 'total_without_cache_reads': with_cache - tot['cache_read'],
            'by_month': {m: {'with_cache_reads': c['input'] + c['output'] + c['cache_write'] + c['cache_read'],
                             'without_cache_reads': c['input'] + c['output'] + c['cache_write']} for m, c in sorted(by_month.items())}}


def tokens(today):
    home = os.path.expanduser('~')
    cl, cf = claude_usage(os.path.join(home, '.claude', 'projects'))
    cx, xf = codex_usage([os.path.join(home, '.codex', 'sessions'), os.path.join(home, '.codex', 'archived_sessions')])
    claude, codex = summarize(cl), summarize(cx)
    both = defaultdict(Counter)
    for src in (cl, cx):
        for m, c in src.items():
            both[m].update(c)
    combined = summarize(both)
    first = min(x for x in (cf, xf) if x)
    return {'source': 'Claude Code and Codex session logs (usage fields only), this Mac only',
            'scope': "Tokens processed by our team's AI agents (Claude Code + Codex) on Waleed's Mac. Not tokens served to users.",
            'since': first[:10], 'to': str(today), 'claude_code': claude, 'codex': codex, 'combined': combined}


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
    json.dump(out, open(OUT, 'w'), indent=1)
    open(OUT, 'a').write('\n')
    print(json.dumps({'cloudflare': out['cloudflare'] and out['cloudflare']['totals'],
                      'tokens': out['tokens'] and {k: out['tokens']['combined'][k] for k in ('total_with_cache_reads', 'total_without_cache_reads')}}, indent=1))


if __name__ == '__main__':
    main()
