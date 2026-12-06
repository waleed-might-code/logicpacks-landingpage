#!/usr/bin/env python3
"""Seed (or top up) the clearly labelled "Official LogicPacks team" entry on logicpacks.io/leaderboard with our own team's
agent token totals, from the same stats script as "By the numbers" (scripts/agent-usage.py), in leaderboard mode.

  LP_SRC=<path to the logicpacks CLI source> LP_HOME=<an admin lp home> \
  LP_STATS_HOSTS="Global compute=root@host,Cluster Pi=user@host" python3 scripts/seed-leaderboard.py [--dry-run]

Each machine runs agent-usage.py with LP_USAGE_SALT (read-only; returns per-turn numbers keyed by the leaderboard's salted
turn hash, the same hash `logicpacks stats push` uses), so a turn seen on two machines counts once, and the same turn can never
also be pushed by a personal account. Only per day/tool aggregates and the salted hashes are sent, as an admin-signed
submission to POST /v1/admin/leaderboard/official (the registry runs the same checks as for everyone; turns it already has
are dropped and the rest resent). Re-running sends only new turns: the registry refuses hashes it already holds.
"""
import argparse, json, os, secrets, sys
from collections import defaultdict


SALT = 'logicpacks-leaderboard-v1'
HANDLE = 'logicpacks-team'
DISPLAY = 'Official LogicPacks team'
SOURCE = '7ea0000000000001'  # 16 hex: the team's log set
TOOL = {'c': 'claude-code', 'x': 'codex'}
CHUNK = 40000


def machine(label, target):
    import base64, gzip, subprocess
    usage = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'agent-usage.py')
    env = dict(os.environ, LP_USAGE_SALT=SALT)
    if target == 'local':
        out = subprocess.run([sys.executable, usage], capture_output=True, check=True, env=env).stdout
    else:
        cmd = 'S="env LP_USAGE_SALT=%s python3"; [ "$(id -u)" = 0 ] || S="sudo -n env LP_USAGE_SALT=%s python3"; nice -n 19 $S -' % (SALT, SALT)
        r = subprocess.run(['ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', target, cmd], input=open(usage, 'rb').read(), capture_output=True)
        if r.returncode != 0:
            print(f'skip {label}: unreachable ({r.stderr.decode()[:120].strip()})', file=sys.stderr)
            return None
        out = r.stdout
    return json.loads(gzip.decompress(base64.b64decode(out)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    machines = [("lead developer's Mac", 'local')]
    for item in filter(None, os.environ.get('LP_STATS_HOSTS', '').split(',')):
        label, _, target = item.partition('=')
        machines.append((label.strip(), target.strip()))
    entries, per = {}, {}
    for label, target in machines:
        d = machine(label, target)
        if d is None:
            per[label] = 'unreachable'
            continue
        new = {h: e for h, e in d['entries'].items() if h not in entries and len(e[0]) == 10 and e[0] >= '2025-01-01'}
        entries.update(new)
        per[label] = len(new)
    buckets = {}
    for h, (day, kind, i, o, cw, cr) in entries.items():
        b = buckets.setdefault((day, kind), {'project': '', 'day': day, 'tool': TOOL[kind], 'input': 0, 'output': 0, 'cache_write': 0, 'cache_read': 0, 'turns': 0, 'hashes': []})
        b['input'] += i; b['output'] += o; b['cache_write'] += cw; b['cache_read'] += cr; b['turns'] += 1; b['hashes'].append(h)
    bs = sorted(buckets.values(), key=lambda b: (b['day'], b['tool']))
    tot = defaultdict(int)
    for b in bs:
        for k in ('input', 'output', 'cache_write', 'cache_read', 'turns'):
            tot[k] += b[k]
    print('machines:', json.dumps(per), file=sys.stderr)
    print('team totals: %d turns, %d days, without cache reads %d, with %d' % (tot['turns'], len({b['day'] for b in bs}),
          tot['input'] + tot['output'] + tot['cache_write'], tot['input'] + tot['output'] + tot['cache_write'] + tot['cache_read']), file=sys.stderr)
    if a.dry_run:
        return 0
    sys.path.insert(0, os.environ['LP_SRC'])
    from lp import client
    reg = client.Registry(timeout=180)
    acc = defaultdict(int)
    by_turn = {h: e for h, e in entries.items()}
    todo, n = [], 0
    for b in bs:
        for k in range(0, len(b['hashes']), CHUNK):
            part = b['hashes'][k:k + CHUNK]
            nb = dict(b, hashes=part, turns=len(part))
            for f, idx in (('input', 2), ('output', 3), ('cache_write', 4), ('cache_read', 5)):
                nb[f] = sum(by_turn[h][idx] for h in part)
            todo.append(nb)
    batches, cur, size = [], [], 0
    for b in todo:
        if size + len(b['hashes']) > CHUNK and cur:
            batches.append(cur); cur, size = [], 0
        cur.append(b); size += len(b['hashes'])
    if cur:
        batches.append(cur)
    for batch in batches:
        for attempt in range(2):
            r = reg.post('/v1/admin/leaderboard/official', {'handle': HANDLE, 'display': DISPLAY, 'nonce': secrets.token_hex(16), 'source': SOURCE,
                                                            'client': 'seed-leaderboard', 'buckets': batch})
            retry = []
            for res in r['results']:
                b = batch[res['i']]
                if res['status'] in ('accepted', 'held'):
                    acc[res['status']] += 1
                elif res.get('duplicates'):
                    dup = set(res['duplicates'])
                    acc['already_counted_turns'] += len(dup)
                    keep = [h for h in b['hashes'] if h not in dup]
                    if keep:
                        nb = dict(b, hashes=keep, turns=len(keep))
                        for f, idx in (('input', 2), ('output', 3), ('cache_write', 4), ('cache_read', 5)):
                            nb[f] = sum(by_turn[h][idx] for h in keep)
                        retry.append(nb)
                else:
                    acc['rejected'] += 1
                    print('rejected %s %s: %s' % (b['day'], b['tool'], res.get('reason')), file=sys.stderr)
            if not retry:
                break
            batch = retry
    print(json.dumps(dict(acc)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
