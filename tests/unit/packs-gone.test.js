import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequest } from '../../functions/_middleware.js';
import { packsMarkdown, PACKS_COUNT_LINE } from '../../src/spacesMd.js';

// Old pack addresses (packs archived 24 Dec 2026) go to /packs?gone=...; a pack the registry lists now keeps the shell.
const shell = { ASSETS: { fetch: async () => new Response('<html>shell</html>', { headers: { 'Content-Type': 'text/html' } }) } };
const ask = (path) => onRequest({ request: new Request(`https://logicpacks.io${path}`, { headers: { Accept: 'text/html' } }), env: shell, next: async () => new Response('nf', { status: 404 }) });
afterEach(() => vi.unstubAllGlobals());

describe('old pack addresses', () => {
  it('a pack the registry no longer lists goes to /packs with a note', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ packs: [] }), { headers: { 'Content-Type': 'application/json' } })));
    const r = await ask('/packs/3d-blender-animation-public/3d-printing');
    expect([r.status, r.headers.get('Location')]).toEqual([302, '/packs?gone=3d-blender-animation-public%2F3d-printing']);
    expect(fetch.mock.calls[0][0]).toBe('https://api.logicpacks.io/v1/packs?space=3d-blender-animation-public');
  });
  it('a pack published after the build still opens', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ packs: [{ name: 'fresh', visibility: 'public-approved' }] }))));
    const r = await ask('/packs/new-space/fresh');
    expect(r.status).toBe(200);
    expect(await r.text()).toContain('shell');
  });
  it('the registry down: the shell as before', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('down'); }));
    expect((await ask('/packs/a/b')).status).toBe(200);
  });
});

describe('agent files with no packs', () => {
  it('say none are listed, never "0 packs"', () => {
    expect(PACKS_COUNT_LINE).toContain('packs are coming back soon');
    const md = packsMarkdown();
    expect(md).toContain('Packs are coming back soon.');
    expect(md).not.toMatch(/\| Pack \||0 public packs/);
  });
});
