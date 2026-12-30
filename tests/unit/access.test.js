import { afterEach, describe, expect, it, vi } from 'vitest';
import { accessRoute } from '../../functions/_access.js';

const card = { support_id: 'LP-7K3Q', handle: 'sara', tier: 'signed', since: '2026-12-10', building: 'a <b>salon</b> page', links: ['https://x.com/sara'] };
const get = (p) => new Request('https://logicpacks.io' + p);
afterEach(() => vi.unstubAllGlobals());

describe('access share page /a/<supportID>', () => {
  it('ignores other paths', async () => {
    expect(await accessRoute(get('/access'), {})).toBeNull();
    expect(await accessRoute(get('/a/x/y'), {})).toBeNull();
  });
  it('renders public card data with preview tags, escaped', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify(card), { status: 200 }));
    vi.stubGlobal('fetch', f);
    const r = await accessRoute(get('/a/lp7k3q'), {});
    const h = await r.text();
    expect(f.mock.calls[0][0]).toBe('https://api.logicpacks.io/v1/web/access/card/lp7k3q');
    expect(h).toContain('<meta property="og:image" content="https://logicpacks.io/a/LP-7K3Q/og">');
    expect(h).toContain('@sara is building on LogicPacks');
    expect(h).not.toMatch(/access list|Get on the list/);
    expect(h).not.toContain('<b>salon</b>');
    expect(h).toContain('&lt;b&gt;salon');
  });
  it('404 for an unknown id, 503 when the registry does not answer', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 404 })));
    expect((await accessRoute(get('/a/LP-ZZZZ'), {})).status).toBe(404);
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('down'); }));
    expect((await accessRoute(get('/a/LP-ZZZZ'), {})).status).toBe(503);
  });
});
