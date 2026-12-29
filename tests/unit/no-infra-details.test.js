// r2-site-research-internal-infra-details: /research published the host model, "Mac on a home connection", "home uplink" and the QA
// machine names. Public text never names our hardware, home network or QA boxes (no-oversharing). Data keys in code (status JSON's
// machines.t430, the admin node id) are lowercase ids, not copy, and are not matched here.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BAD = [/T430|T7500|T3500/, /home (uplink|connection|network|server)/i, /\b(gold-tiger|calm-moose|quick-yak)\b/i, /engineering log/i,
  /MacBook|Mac mini/i];
const TEXT = /\.(html|md|js|jsx|json|txt|svg|mjs)$/;
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === 'node_modules' ? [] : walk(p)) : TEXT.test(n) ? [p] : []; });

describe('no internal infrastructure details in public text', () => {
  it('the research page and its markdown twin', () => {
    for (const f of ['landing/research/index.html', 'research/lpws-report.md']) {
      const s = readFileSync(f, 'utf8');
      for (const re of BAD) expect(s, f + ' ' + re).not.toMatch(re);
    }
    expect(readFileSync('landing/research/index.html', 'utf8')).toContain('Host: machine launcher and proxy');
  });
  it('the rest of the site copy', () => {
    const hits = [];
    for (const f of ['landing', 'content', 'public', 'src', 'research'].flatMap(walk)) {
      const s = readFileSync(f, 'utf8');
      for (const re of BAD) { const m = s.match(re); if (m && !(f.startsWith('src/') && /^\s*(\/\/|\*)/.test(s.slice(s.lastIndexOf('\n', m.index) + 1, m.index)))) hits.push(f + ': ' + m[0]); }
    }
    expect(hits).toEqual([]);
  });
});
