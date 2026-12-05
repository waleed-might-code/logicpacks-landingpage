#!/usr/bin/env python3
"""Count AI agent token usage on THIS machine. Read-only; prints numbers only.

Reads the `usage` fields of Claude Code logs (~/.claude/projects/**/*.jsonl) and Codex token_count events
(~/.codex/sessions and archived_sessions, .jsonl and .jsonl.zst) in every home directory (/root, /home/*, /Users/*).
Prints base64(gzip(JSON)): {"homes": {...file counts...}, "entries": {hash: [day, kind, input, output, cache_write, cache_read]}}.
The hash is sha1 of the message id (Claude) or the turn's timestamp + totals (Codex), so the same turn found on two
machines (a synced copy) counts once. No conversation text is read into the output.
Run remotely with: ssh host 'python3 -' < scripts/agent-usage.py   (update-stats.py does this for LP_STATS_HOSTS).
With LP_USAGE_SALT set (scripts/seed-leaderboard.py), keys are the leaderboard's salted turn hashes, identical to `logicpacks stats`.
"""
import base64, glob, gzip, hashlib, json, os, subprocess, sys


SALT = os.environ.get('LP_USAGE_SALT')  # leaderboard mode: the CLI's salted turn hash (logicpacks stats), zero-usage records skipped


def key(k):
    if SALT:
        import hmac
        raw = 'c|%s' % k[1] if k[0] == 'c' else 'x|%s|%s|%s' % k[1:]
        return hmac.new(SALT.encode(), raw.encode(), hashlib.sha256).hexdigest()[:20]
    return hashlib.sha1(repr(k).encode()).hexdigest()[:16]


def homes():
    if os.environ.get('LP_USAGE_HOMES'):
        return os.environ['LP_USAGE_HOMES'].split(os.pathsep)
    hs = ['/root'] + glob.glob('/home/*') + [h for h in glob.glob('/Users/*') if not h.endswith('/Shared')]
    return [h for h in hs if os.path.isdir(h)]


def zst_lines(p):
    try:
        return subprocess.run(['zstd', '-dcq', p], capture_output=True, check=True).stdout.splitlines()
    except Exception:
        return None


def main():
    entries, info = {}, {}

    def add(k, ts, row):
        if SALT and not any(row[1:]):
            return
        h = key(k)
        if h not in entries:
            entries[h] = [(ts or '')[:10]] + row

    for h in homes():
        cf = glob.glob(os.path.join(h, '.claude', 'projects', '**', '*.jsonl'), recursive=True)
        xf = [p for d in ('sessions', 'archived_sessions') for p in glob.glob(os.path.join(h, '.codex', d, '**', '*.jsonl*'), recursive=True)]
        if not cf and not xf:
            continue
        n0, skipped = len(entries), 0
        for p in cf:
            try:
                f = open(p, 'rb')
            except OSError:
                continue
            with f:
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
                    add(('c', m.get('id') or d.get('requestId') or d.get('uuid')), d.get('timestamp'),
                        ['c', u.get('input_tokens') or 0, u.get('output_tokens') or 0,
                         u.get('cache_creation_input_tokens') or 0, u.get('cache_read_input_tokens') or 0])
        for p in xf:
            if p.endswith('.zst'):
                lines = zst_lines(p)
            else:
                try:
                    lines = open(p, 'rb').readlines()
                except OSError:
                    lines = None
            if lines is None:
                skipped += 1
                continue
            prev = None
            for raw in lines:
                if b'"token_count"' not in raw:
                    continue
                try:
                    d = json.loads(raw)
                except ValueError:
                    continue
                pl = d.get('payload')
                if not (isinstance(pl, dict) and pl.get('type') == 'token_count' and pl.get('info')):
                    continue
                t, la = pl['info'].get('total_token_usage') or {}, pl['info'].get('last_token_usage') or {}
                if t == prev:  # the same turn reported twice
                    continue
                prev = t
                inp, cached = la.get('input_tokens') or 0, la.get('cached_input_tokens') or 0
                # Codex input_tokens includes the cached part; reasoning tokens are part of output_tokens.
                add(('x', d.get('timestamp'), t.get('total_tokens'), la.get('total_tokens')), d.get('timestamp'),
                    ['x', max(inp - cached, 0), la.get('output_tokens') or 0, la.get('cache_write_input_tokens') or 0, cached])
        info[h] = {'claude_files': len(cf), 'codex_files': len(xf), 'unreadable': skipped, 'turns': len(entries) - n0}
    sys.stdout.write(base64.b64encode(gzip.compress(json.dumps({'homes': info, 'entries': entries}).encode())).decode())


if __name__ == '__main__':
    main()
