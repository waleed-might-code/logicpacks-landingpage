import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const pub = (f) => readFileSync(new URL('../../public/' + f, import.meta.url), 'utf8');

// Low-bug sweep (29 Dec), e2e-swarm/bugs/r1-*.md: one test per bug that is checked without a browser.
describe('r1-site-install-fallback-manifest-404: the installers only try manifests that exist', () => {
  for (const f of ['install.sh', 'lp.sh', 'install.ps1', 'lp.ps1', 'start.ps1']) {
    it(f, () => {
      const s = pub(f);
      expect(s).toContain('https://downloads.logicpacks.io/lp/latest.json');
      expect(s).not.toMatch(/https:\/\/logicpacks\.io\/lp\/latest\.json/);   // 404 on the site: the release is only on downloads.logicpacks.io
    });
  }
});

import { STEPS, EXPIRES, RENEWS, REBALANCE } from '../../src/hosted.js';
describe('r1-site-grants-vs-pricing-free-credits: /grants says what /pricing says (Free = compute only, Rebalance = paid plan)', () => {
  it('no Free plan credits, Free plan Rebalance or Free plan daily limits on /grants', () => {
    const text = [...STEPS, ...EXPIRES, ...RENEWS].flat().join('\n');
    expect(text).not.toMatch(/Free plan credits|Free plan's daily limits/);
    const rb = STEPS.find(([t]) => t === 'Rebalance')[1];
    expect(rb).toMatch(/paid plan/);
    expect(REBALANCE).toMatch(/^On the paid plan/);
  });
});
