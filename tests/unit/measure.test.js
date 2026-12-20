import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { TAG, add, addressOf } from '../../scripts/measure/add.mjs';

const ID = '1234567890123';
const PUBLIC = ['index', 'grants/index', 'research/index', 'value/index', 'about', 'build', 'changelog', 'deploy', 'deploy/terms', 'docs', 'download', 'for-everyone', 'funding', 'gpu', 'gpu/terms',
  'how-it-works', 'how-we-host', 'install', 'learn', 'machines', 'machines/terms', 'numbers', 'packs', 'packs/contribute', 'pricing', 'privacy', 'protocol', 'spaces/all', 'start', 'status',
  'templates', 'terms', 'thesis', 'trust', 'docs/setup', 'learn/cyber/one', 'packs/a/b', 'spaces-dir/index', 'spaces-dir/start'];
const NEVER = ['404', 'home-classic', 'access/index', 'access/admin/index', 'access/device/index', 'access/confirm/index', 'access/support/index', 'space/index', 'spaces-dir/review', 'reviewers', 'gpu/status', 'request', 'packs/_pack', 'try', 'try/open', 'new-page'];
const site = () => {
  const d = mkdtempSync(join(tmpdir(), 'measure-'));
  for (const n of [...PUBLIC, ...NEVER]) { mkdirSync(dirname(join(d, n)), { recursive: true }); writeFileSync(join(d, `${n}.html`), '<body>x</body></html>'); }
  writeFileSync(join(d, '_headers'), '/x\n  A: b\n'); writeFileSync(join(d, '_routes.json'), '{"version":1,"include":["/*"],"exclude":["/"]}');
  return d;
};
const has = (d, n) => readFileSync(join(d, `${n}.html`), 'utf8').includes(TAG);
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

describe('the Meta pixel', () => {
  it('goes on the public pages and on no other page', () => {
    const d = site(), r = add(d, { on: true, pixel: ID });
    expect(PUBLIC.filter((n) => !has(d, n))).toEqual([]);
    expect(NEVER.filter((n) => has(d, n))).toEqual([]);
    expect(r.list).toContain('/'); expect(r.list).toContain('/grants'); expect(r.list).toContain('/spaces'); expect(r.list).not.toContain('/packs/a/b');
    expect(readFileSync(join(d, 'measure.js'), 'utf8')).toContain(`'${ID}'`);
  });
  it('one switch turns all of it off', () => {
    for (const cfg of [{ on: false, pixel: ID }, { on: true, pixel: '' }, {}]) {
      const d = site(); add(d, cfg);
      expect([...PUBLIC, ...NEVER].filter((n) => has(d, n))).toEqual([]);
      expect(readFileSync(join(d, 'measure.js'), 'utf8')).toBe('/* off */\n');
    }
  });
  it('a page that is not on the list has no address for it', () => { for (const n of NEVER) expect(addressOf(`${n}.html`)).toBe(null); });
  it("names Meta's script in one file, with automatic events off before it starts, and passes no data but the program", () => {
    const files = [...walk('public'), ...walk('landing'), ...walk('src'), ...walk('scripts'), ...walk('functions'), 'index.html'].filter((f) => /\.(js|jsx|mjs|html)$/.test(f));
    expect(files.filter((f) => /connect\.facebook\.net|facebook\.com\/tr/.test(readFileSync(f, 'utf8')))).toEqual(['scripts/measure/measure.js']);
    const s = readFileSync('scripts/measure/measure.js', 'utf8');
    expect(s).toContain("q('set', 'autoConfig', false, ID); q('init', ID); view();");
    expect([...s.matchAll(/fbq\('(track\w*)', ([^)]*)\)/g)].map((m) => m[0])).toEqual(["fbq('track', 'PageView')", "fbq('trackCustom', 'OpenWorkspace')", "fbq('track', ev, { program: e.detail })"]);
  });
  it('forms say only which program', () => {
    const calls = walk('src').filter((f) => /\.jsx$/.test(f)).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\bsent\(([^)]*)\)/g)].map((m) => m[1]));
    expect(calls.sort()).toEqual(["'compute_waitlist'", "'deploy_waitlist'", "'gpu_grant'", "'grant_request'"]);
  });
});
