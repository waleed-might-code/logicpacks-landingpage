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
