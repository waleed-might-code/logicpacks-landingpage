import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const pub = (f) => readFileSync('public/' + f, 'utf8');   // vitest runs from the repo root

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

import { LP_VERSION } from '../../src/agent.js';
describe('r1-studio-media-docs-out-of-date: the media docs list every model Studio offers, under the name in the UI', () => {
  const md = readFileSync('content/docs/media.md', 'utf8');
  it('models, 4k and Creative Studio', () => {
    for (const id of ['seedance-2.5-YH', 'muse-video-2-x-MF', 'seedance-2.0-YH', 'seedance-2.0-mini-YH', 'nanobanana-lite-MF', 'gpt-image-2-MF']) expect(md).toContain('`' + id + '`');
    expect(md).toMatch(/seedance-2\.0-YH`[^\n]*\(4k\)/);
    expect(md).toContain('Creative Studio');
    expect(md).not.toMatch(/70mm lite|70mm hexagon/);
    expect(md).toContain('| image | 4.5 per picture (512, 1K) |');   // a153 rule: 4.448 shows 4.5 (rounded up, never below)
    expect(md).toContain('| image | 6.3 (1K),');                      // GPT Image 2 1K is 6.215
  });
  it('the JSON-LD softwareVersion is not the 1.0.23 of early December', () => {
    const [a, b, c] = LP_VERSION.split('.').map(Number);
    expect(a * 1e6 + b * 1e3 + c).toBeGreaterThanOrEqual(1000038);
  });
});
