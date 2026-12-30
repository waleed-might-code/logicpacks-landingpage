// Site leftovers from the lp CLI low batch (low3/site-2). Each block names its bug file and fails on the base.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { oldRedirect, LAB_PAGES } from '../../src/oldRedirects.js';
import { TRACKS, trackLessonPath } from '../../src/tracks.js';
import { identityRoute } from '../../functions/_identity.js';

afterEach(() => vi.unstubAllGlobals());

describe('r2-cli-lab-setup-accepts-any-lesson (site half): logicpacks.io/labs, the base lp lab names, is not a 404', () => {
  it('/labs and /labs/ lead to the cyber course', () => {
    expect(oldRedirect('/labs')).toBe('/learn/cyber');
    expect(oldRedirect('/labs/')).toBe('/learn/cyber');
  });
  it('each published lab folder leads to its lesson, and the scripts stay scripts', () => {
    const cyber = TRACKS.find((t) => t.id === 'cyber');
    const labs = cyber.lessons.filter((l) => l.lab).map((l) => [l.lab.id, trackLessonPath(cyber, l)]);
    expect(labs.length).toBe(10);
    for (const [id, path] of labs) {
      expect(existsSync(`public/labs/${id}/check.sh`), id).toBe(true);
      expect(oldRedirect(`/labs/${id}`), id).toBe(path);
      expect(oldRedirect(`/labs/${id}/`), id).toBe(path);
      expect(oldRedirect(`/labs/${id}/check.sh`), id).toBeNull();
      expect(oldRedirect(`/labs/${id}/setup.sh`), id).toBeNull();
    }
    expect(Object.keys(LAB_PAGES).length).toBe(10);
  });
});

describe('r2-packs-sharing-ledger-wording-r2 (h): a used or revoked /j/ link says so, as lp does', () => {
  const req = (path, accept) => new Request('https://logicpacks.io' + path, { headers: { Accept: accept } });
  it('the page and the markdown twin say "used up or revoked", not a bare Not found', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'used up' }), { status: 410 })));
    const html = await identityRoute(req('/j/LP-AAAA-BBBB-CCCC', 'text/html'), {});
    expect(html.status).toBe(404);
    const h = await html.text();
    expect(h).toContain('<h1>This link is used up or revoked</h1>');
    expect(h).toContain('Ask whoever shared it for a new one.');
    const md = await (await identityRoute(req('/j/LP-AAAA-BBBB-CCCC', 'text/markdown'), {})).text();
    expect(md).not.toMatch(/^# Not found/);
    expect(md).toMatch(/^# This link is used up or revoked/);
  });
});
