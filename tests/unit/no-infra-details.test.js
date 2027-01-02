// r2-site-research-internal-infra-details: /research published the host model, "Mac on a home connection", "home uplink" and the QA
// machine names. This repo is public, so no file in it (site copy, served scripts, build scripts, tests, comments) names our
// hardware, internal hosts or addresses, or who we rent servers from. The word list lives in tests/lib/hashed-words.js as hashes,
// so this check does not spell out what it looks for.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { FUNDERS, INFRA, PLACES, hashedHits, noTz } from '../lib/hashed-words.js';

// phrases that are fine to spell out here: they name no machine, only the kind of detail that stays out of site copy
const BAD = [/home (uplink|connection|network|server)/i, /engineering log/i,
  // a rented server's price: cents per day or hour ("about $0.50 a day"); limits people see ("$25 a day") have no cents
  /\$\s?\d*\.\d+\s*(a|per|\/)\s*(day|hour|hr)\b/i];
const COPY = ['landing', 'content', 'public', 'src', 'research'];
const TEXT = /\.(html|md|js|jsx|cjs|mjs|ts|tsx|json|txt|svg|css|py|sh|ya?ml|toml)$/;
const SKIP = new Set(['node_modules', 'dist', '.git', 'coverage', 'playwright-report', 'test-results', '.playwright', '.wrangler', '.review']);
const walk = (d) => readdirSync(d).flatMap((n) => {
  if (SKIP.has(n) || n === 'package-lock.json') return [];
  const p = d === '.' ? n : join(d, n);
  return statSync(p).isDirectory() ? walk(p) : TEXT.test(n) ? [p] : [];
});

describe('no internal infrastructure details in the public repo', () => {
  it('the research page and its markdown twin', () => {
    for (const f of ['landing/research/index.html', 'research/lpws-report.md']) {
      const s = readFileSync(f, 'utf8');
      for (const re of BAD) expect(s, f + ' ' + re).not.toMatch(re);
      expect(hashedHits(s, INFRA), f).toEqual([]);
    }
    expect(readFileSync('landing/research/index.html', 'utf8')).toContain('Host: machine launcher and proxy');
  });
  it('the rest of the site copy', () => {
    const hits = [];
    for (const f of COPY.flatMap(walk)) {
      const s = readFileSync(f, 'utf8');
      for (const re of BAD) { const m = s.match(re); if (m && !(f.startsWith('src/') && /^\s*(\/\/|\*)/.test(s.slice(s.lastIndexOf('\n', m.index) + 1, m.index)))) hits.push(f + ': ' + m[0]); }
    }
    expect(hits).toEqual([]);
  });
  it('every text file in the repo: no host model, internal host or address, or server supplier (code and comments too)', () => {
    const files = walk('.');
    expect(files.length).toBeGreaterThan(200);
    const hits = files.flatMap((f) => hashedHits(readFileSync(f, 'utf8'), INFRA).map((w) => f + ': ' + w));
    expect(hits).toEqual([]);
  });
  it('every text file in the repo: no funder name and no city (a time zone id such as Area/City is fine)', () => {
    const hits = walk('.').flatMap((f) => { const s = noTz(readFileSync(f, 'utf8')); return [...hashedHits(s, FUNDERS), ...hashedHits(s, PLACES)].map((w) => f + ': ' + w); });
    expect(hits).toEqual([]);
  });
  it('the word list works: a known word is found, plain copy is not', () => {
    const probe = new Set([createHash('sha256').update('zzprobe').digest('hex').slice(0, 16), createHash('sha256').update('10.9.8.7').digest('hex').slice(0, 16)]);
    expect(hashedHits('Run ZZprobe now, then ssh to 10.9.8.7.', probe)).toEqual(['10.9.8.7', 'zzprobe']);
    expect(hashedHits('Our main host is up.', INFRA)).toEqual([]);
    expect(INFRA.size).toBeGreaterThan(15);
  });
  it('the admin page script reads the launcher flag, not a host name', () => {
    const a = readFileSync('public/access/admin/admin.js', 'utf8');
    expect(a).toMatch(/m\.home/);
    expect(a).toContain("'main host'");
    expect(a).toMatch(/\(d\.isolate \|\| \{\}\)\.text/);   // Isolate's where and price: from the admin API, for a signed-in operator only
    expect(a).not.toMatch(/\$\s?\d*\.\d\d\s*(a|per|\/)\s*(day|hour)/i);
    expect(readFileSync('landing/apps.js', 'utf8')).toMatch(/ms\.main \|\| ms\['main server'\]/);
  });
});
