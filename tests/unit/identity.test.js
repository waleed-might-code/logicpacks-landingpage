import { afterEach, describe, expect, it, vi } from 'vitest';
import { identityRoute } from '../../functions/_identity.js';

const PROFILE = {
  handle: 'lpqa_id_1b', display_name: null, bio: null, since: 1796400000, renamed_from: 'lpqa_id_1',
  public_spaces: [{ id: 'lpqa-id-pub', title: 'Public <stuff>', description: '', packs: [{ name: 'lpqa-pub-pack', version: '0.1.0', verification: 'L1', summary: 'a pack' }] }],
  public_packs: [{ name: 'lpqa-pub-pack', space: 'lpqa-id-pub' }], counts: { spaces: 1, packs: 1 },
};

function stubApi(routes) {
  const calls = [];
  vi.stubGlobal('fetch', vi.fn(async (u) => {
    calls.push(String(u));
    const path = String(u).replace(/^https:\/\/api\.logicpacks\.io/, '');
    const [status, body] = routes[path] || [404, { error: 'no such user' }];
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  }));
  return calls;
}
const req = (path, accept = 'text/html') => new Request('https://logicpacks.io' + path, { headers: { Accept: accept } });

afterEach(() => vi.unstubAllGlobals());

describe('/@handle profiles', () => {
  it('renders public spaces and packs as HTML, escaped', async () => {
    stubApi({ '/v1/users/lpqa_id_1b/profile': [200, PROFILE] });
    const r = await identityRoute(req('/@lpqa_id_1b'), {});
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('lpqa-pub-pack');
    expect(html).toContain('Public &lt;stuff&gt;');
    expect(html).not.toContain('<stuff>');
  });
  it('serves the markdown twin for Accept: text/markdown and .md, JSON for .json', async () => {
    stubApi({ '/v1/users/lpqa_id_1b/profile': [200, PROFILE] });
    for (const r of [await identityRoute(req('/@lpqa_id_1b', 'text/markdown'), {}), await identityRoute(req('/@lpqa_id_1b.md'), {})]) {
      expect(r.headers.get('Content-Type')).toContain('text/markdown');
      expect(await r.text()).toContain('# @lpqa_id_1b');
    }
    const j = await identityRoute(req('/@lpqa_id_1b.json'), {});
    expect((await j.json()).handle).toBe('lpqa_id_1b');
  });
  it('404 page for unknown handles, 301 for renamed ones, lowercase redirect', async () => {
    stubApi({ '/v1/users/lpqa_id_1/profile': [301, { error: 'moved', moved_to: 'lpqa_id_1b' }] });
    const nf = await identityRoute(req('/@nobody_here_x'), {});
    expect(nf.status).toBe(404);
    expect(await nf.text()).toContain('No one here');
    const mv = await identityRoute(req('/@lpqa_id_1'), {});
    expect(mv.status).toBe(301);
    expect(mv.headers.get('Location')).toBe('https://logicpacks.io/@lpqa_id_1b');
    const up = await identityRoute(req('/@LPQA_id_1b'), {});
    expect(up.status).toBe(301);
    expect((await identityRoute(req('/@x'), {})).status).toBe(404);
  });
});

describe('/j/<code> join pages', () => {
  const INFO = { kind: 'pack', title: 'lpqa-id-team/p1', owner_handle: 'lpqa_own', role: 'viewer', exp: 1796500000, needs_principal: true };
  it('shows what the link gives and the one line for an agent; never cached or indexed', async () => {
    const calls = stubApi({ '/v1/links/resolve?code=LP-ABCD-EFGH-JKLM': [200, INFO] });
    const r = await identityRoute(req('/j/lp-abcd-efgh-jklm'), {});
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('@lpqa_own shared something with you');
    expect(html).toContain('logicpacks join https://logicpacks.io/j/LP-ABCD-EFGH-JKLM');
    expect(html).not.toMatch(/<script/i);
    expect(r.headers.get('Cache-Control')).toBe('no-store');
    expect(r.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(r.headers.get('Referrer-Policy')).toBe('no-referrer');
    expect(calls[0]).toContain('code=LP-ABCD-EFGH-JKLM');
  });
  it('markdown twin for agents', async () => {
    stubApi({ '/v1/links/resolve?code=LP-ABCD-EFGH-JKLM': [200, { ...INFO, kind: 'key', title: 'use of STRIPE_SECRET_KEY (key stays with @lpqa_own)', grant_ttl: 86400, overlay_profile: 'read-only' }] });
    const r = await identityRoute(req('/j/LP-ABCD-EFGH-JKLM', 'text/markdown'), {});
    const md = await r.text();
    expect(md).toContain('logicpacks join https://logicpacks.io/j/LP-ABCD-EFGH-JKLM');
    expect(md).toContain('**read-only**');
    expect(md).toContain('1 day');
  });
  it('every invalid code gets the same 404 page', async () => {
    stubApi({});
    const a = await identityRoute(req('/j/LP-AAAA-BBBB-CCCC'), {});
    expect(a.status).toBe(404);
    expect(await a.text()).toContain('This link is used up or revoked');
    expect(await identityRoute(req('/j/not-a-code'), {})).toBeNull(); // not ours: the rest of the site (or the converter) decides
  });
  it('leaves other paths alone', async () => {
    stubApi({});
    expect(await identityRoute(req('/packs'), {})).toBeNull();
    expect(await identityRoute(new Request('https://logicpacks.io/@lpqa', { method: 'POST' }), {})).toBeNull();
  });
});
