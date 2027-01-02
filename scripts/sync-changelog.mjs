// /changelog from the CLI's own public CHANGELOG.md (github.com/Tech-Realm/logicpacks-cli), so the page lists every release
// (e2e r2-site-changelog-stops-1014-latest-1023: it stopped at 1.0.14 while PyPI was at 1.0.39).
// One entry per single-version heading ("## 1.0.43 (2026-12-29)"); older entries already in content/changelog.json stay.
// Usage: node scripts/sync-changelog.mjs [CHANGELOG.md path]   (default: fetch the raw file from GitHub). Run it at each lp release.
import { readFileSync, writeFileSync } from 'node:fs';

const RAW = 'https://raw.githubusercontent.com/Tech-Realm/logicpacks-cli/main/CHANGELOG.md';

const plain = (s) => s.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();
function short(s, max = 240) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return stop > 80 ? cut.slice(0, stop + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

export function parseChangelog(md) {
  const out = [];
  for (const part of md.split(/\n(?=## )/)) {
    const h = part.match(/^## (\d+(?:\.\d+){2,3}) \((\d{4}-\d\d-\d\d)\)/);   // X.Y.Z or a hotfix X.Y.Z.W
    if (!h) continue;
    const bullets = [...part.matchAll(/^- (.+)$/gm)].map((m) => plain(m[1]));
    if (!bullets.length) continue;
    let first = bullets[0];
    const sub = part.match(/^[ \t]+- (.+)$/m);   // "New commands:" then a nested list: carry its first item
    if (first.endsWith(':') && sub) first = `${first} ${plain(sub[1])}`;
    out.push({ date: h[2], version: h[1], summary: short(first) });
  }
  return out;
}

const vnum = (v) => [...v.split('.'), '0', '0', '0', '0'].slice(0, 4).map(Number).reduce((a, n) => a * 1000 + n, 0);   // 1.1.1 = 1.1.1.0 < 1.1.1.1 < 1.1.2
export function mergeChangelog(fresh, old) {
  const have = new Set(fresh.map((e) => e.version));
  return [...fresh, ...old.filter((e) => !have.has(e.version))].sort((a, b) => vnum(b.version) - vnum(a.version));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const md = process.argv[2] ? readFileSync(process.argv[2], 'utf8') : await (await fetch(RAW)).text();
  const fresh = parseChangelog(md);
  if (!fresh.length) { console.log('changelog: nothing parsed, left alone'); process.exit(1); }
  const old = JSON.parse(readFileSync('content/changelog.json', 'utf8'));
  const all = mergeChangelog(fresh, old);
  writeFileSync('content/changelog.json', `${JSON.stringify(all, null, 2)}\n`);
  console.log(`changelog: ${all.length} releases (newest ${all[0].version}) -> content/changelog.json`);
}
