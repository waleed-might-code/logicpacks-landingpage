import { afterEach, describe, expect, it, vi } from 'vitest';
import { decode, kind } from '../../functions/_avatar.js';
import { snapshot, dirRoute } from '../../functions/_directory.js';

const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
// a minimal PNG header of the given size (only the header is read)
const png = (w, h) => { const b = new Uint8Array(64); b.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]); new DataView(b.buffer).setUint32(16, w); new DataView(b.buffer).setUint32(20, h); return b; };
afterEach(() => vi.unstubAllGlobals());

describe('profile pictures', () => {
  it('accepts a square of the right size, refuses the rest', () => {
    expect(decode(b64(png(256, 256)), 256).mime).toBe('image/png');
    expect(() => decode(b64(png(300, 300)), 256)).toThrow('256x256');
    expect(() => decode(b64(new Uint8Array([60, 115, 118, 103, 62])), 64)).toThrow('JPEG, PNG or WebP');   // <svg> is not a picture we take
    expect(() => decode('A'.repeat(200000), 64)).toThrow('too big');
    expect(kind(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
  });
});

describe('the Spaces directory', () => {
  const D = { creators: [{ handle: 'lpqa_cat', bio: '<b>hi</b>', counts: { packs: 1, apps: 0 }, packs: [{ name: 'p', title: 'p', summary: '</script>x' }] }] };
  it('the crawler copy is escaped', () => {
    const h = snapshot(D);
    expect(h).toContain('&lt;b&gt;hi');
    expect(h).toContain('href="/@lpqa_cat/p"');
    expect(h).not.toContain('</script>x');
  });
  it('/api/spaces/directory passes the registry data through with picture flags; a silent registry is a 502', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(D), { status: 200 })));
    const r = await dirRoute(new Request('https://logicpacks.io/api/spaces/directory'), {});
    const j = await r.json();
    expect(j.creators[0].avatar).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 503 })));
    expect((await dirRoute(new Request('https://logicpacks.io/api/spaces/directory'), {})).status).toBe(502);
    expect(await dirRoute(new Request('https://logicpacks.io/spaces/all'), {})).toBeNull();
  });
});
