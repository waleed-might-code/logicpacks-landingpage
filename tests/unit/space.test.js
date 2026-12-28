import { afterEach, describe, expect, it, vi } from 'vitest';
import { spaceRoute, fromProfile, snapshot, structured } from '../../functions/_space.js';
import { ogRoute } from '../../functions/_og.js';
import { onRequestGet as sitemap } from '../../functions/api/sitemap/spaces.xml.js';

// The shell is a static page; the function only adds PUBLIC data to it. HTMLRewriter is a Workers global: a small stand-in
// here records what would be injected.
class FakeRewriter {
  constructor() { this.h = {}; }
  on(sel, handler) { this.h[sel] = handler; return this; }
  transform(res) {
    const out = [];
    const el = { setInnerContent: (t) => out.push(`<title>${t}</title>`), setAttribute: (k, v) => out.push(`${k}=${v}`), append: (t) => out.push(t), before: (t) => out.push(t) };
    for (const k of Object.keys(this.h)) this.h[k].element(el);
    return new Response(out.join('\n'), res);
  }
}
const env = { ASSETS: { fetch: async () => new Response('<html></html>', { status: 200 }) } };
const req = (path, accept = 'text/html') => new Request('https://logicpacks.io' + path, { headers: { Accept: accept } });
function stubApi(routes) {
  const calls = [];
  vi.stubGlobal('HTMLRewriter', FakeRewriter);
  vi.stubGlobal('fetch', vi.fn(async (u, init) => {
    calls.push({ url: String(u), headers: (init && init.headers) || {} });
    const path = String(u).replace(/^https:\/\/api\.logicpacks\.io/, '');
    const [status, body] = routes[path] || [404, { error: 'no' }];
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  }));
  return calls;
}
const SPACE = { handle: 'lpqa_sp', display_name: 'QA <b>', bio: null, since: 1, apps: [{ space: 'lpqa-sp-public', pack: 'blog', title: 'Blog', run: { launcher: 'wordpress' } }], shelves: [{ id: 's', title: 'S', packs: [{ name: 'p', summary: '</script><script>alert(1)</script>' }] }] };

afterEach(() => vi.unstubAllGlobals());

describe('the space page', () => {
  it('embeds the public view, escaped, and never sends a credential to the registry', async () => {
    const calls = stubApi({ '/v1/web/space/lpqa_sp': [200, SPACE] });
    const r = await spaceRoute(new Request('https://logicpacks.io/@lpqa_sp', { headers: { Accept: 'text/html', Cookie: 'x=1', Authorization: 'Bearer lpw_secret' } }), env);
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain('"pack":"blog"');
    expect(html).not.toContain('</script><script>alert');
    expect(html).toContain('QA &lt;b&gt;');
    for (const c of calls) expect(JSON.stringify(c.headers)).not.toMatch(/lpw_|Cookie|Authorization/i);
    expect(r.headers.get('Cache-Control')).toContain('max-age');
  });
  it('/u/<handle> is the same public data, never cached or indexed; /u is the door', async () => {
    stubApi({ '/v1/web/space/lpqa_sp': [200, SPACE] });
    const r = await spaceRoute(req('/u/lpqa_sp'), env);
    expect(r.headers.get('Cache-Control')).toBe('no-store');
    expect(r.headers.get('X-Robots-Tag')).toContain('noindex');
    expect((await spaceRoute(req('/u'), env)).status).toBe(200);
  });
  it('r1-site-u-md-alternate-404: the markdown alternate is only on pages that have a twin (/@handle.md), not on /u or a pack page', async () => {
    stubApi({ '/v1/web/space/lpqa_sp': [200, SPACE] });
    expect(await (await spaceRoute(req('/u'), env)).text()).not.toContain('text/markdown');
    expect(await (await spaceRoute(req('/@lpqa_sp/blog'), env)).text()).not.toContain('text/markdown');
    expect(await (await spaceRoute(req('/@lpqa_sp'), env)).text()).toContain('<link rel="alternate" type="text/markdown" href="https://logicpacks.io/@lpqa_sp.md">');
  });
  it('falls back to the plain profile when spaces pages are off for the handle', async () => {
    stubApi({ '/v1/users/lpqa_sp/profile': [200, { handle: 'lpqa_sp', since: 1, public_spaces: [{ id: 'a', title: 'A', packs: [{ name: 'p1', summary: 's' }] }, { id: 'e', packs: [] }] }] });
    const html = await (await spaceRoute(req('/@lpqa_sp'), env)).text();
    expect(html).toContain('"apps":[]');
    expect(html).toContain('"name":"p1"');
  });
  it('an alias, with or without its dot or an @, is its owner\'s space; unknown is a 404', async () => {
    const WHO = { handle: 'waleed', via: 'alias', alias: 'waleeds.world', web_signin: { password: false, passkey: false } };
    const calls = stubApi({ '/v1/web/who/waleeds.world': [200, WHO], '/v1/web/who/waleedsworld': [200, WHO], '/v1/users/waleed/profile': [200, { handle: 'waleed', since: 1, public_spaces: [] }] });
    for (const path of ['/u/waleeds.world', '/@waleeds.world', '/u/Waleeds.World']) {
      const r = await spaceRoute(req(path), env);
      expect(r.status).toBe(200);
      const html = await r.text();
      expect(html).toContain('"alias":"waleeds.world"');
      expect(html).toContain('"handle":"waleed"');
    }
    // the dotless form is not a new, unclaimed handle: it goes to the owner's space (door for /u, public page for /@)
    let r = await spaceRoute(req('/@waleedsworld'), env);
    expect([r.status, r.headers.get('Location')]).toEqual([302, 'https://logicpacks.io/@waleed']);
    r = await spaceRoute(req('/u/waleedsworld'), env);
    expect([r.status, r.headers.get('Location')]).toEqual([302, 'https://logicpacks.io/u/waleed']);
    expect((await spaceRoute(req('/u/nobody.example'), env)).status).toBe(404);
    expect(await spaceRoute(req('/@waleed.json'), env)).toBeNull();
    expect(await spaceRoute(req('/@waleed.md'), env)).toBeNull();
    expect(calls.some((c) => /waleedsworld$/.test(c.url) && c.url.includes('/v1/web/space/'))).toBe(true);
  });
  it('unknown handle 404, renamed 301, markdown and other paths left alone', async () => {
    stubApi({ '/v1/web/space/oldname': [301, { moved_to: 'newname' }] });
    expect((await spaceRoute(req('/@nobody_here'), env)).status).toBe(404);
    const r = await spaceRoute(req('/@oldname'), env);
    expect([r.status, r.headers.get('Location')]).toEqual([301, 'https://logicpacks.io/@newname']);
    expect(await spaceRoute(req('/@lpqa_sp', 'text/markdown'), env)).toBeNull();
    expect(await spaceRoute(req('/@lpqa_sp.json'), env)).toBeNull();
    expect(await spaceRoute(req('/spaces'), env)).toBeNull();
    expect(await spaceRoute(req('/u/a/b'), env)).toBeNull();
  });
  it('a registry that does not answer is never "No one here": the shell is served and the page retries', async () => {
    stubApi({ '/v1/web/who/waleeds.world': [502, {}], '/v1/web/space/lpqa_sp': [503, {}], '/v1/users/lpqa_sp/profile': [503, {}] });
    for (const path of ['/u/waleeds.world', '/@lpqa_sp', '/u/lpqa_sp']) {
      const r = await spaceRoute(req(path), env);
      expect(r.status).toBe(200);
      expect(r.headers.get('Cache-Control')).toBe('no-store');
      const html = await r.text();
      expect(html).not.toContain('No one here');
      expect(html).not.toContain('"status":404');
    }
  });
  it('/@handle/<pack> is the pack page: its own title when public, nothing named when not', async () => {
    stubApi({ '/v1/web/space/lpqa_sp': [200, SPACE] });
    let r = await spaceRoute(req('/@lpqa_sp/blog'), env);
    let html = await r.text();
    expect(r.status).toBe(200);
    expect(html).toContain('<title>Blog by @lpqa_sp · LogicPacks</title>');
    expect(html).toContain('https://logicpacks.io/@lpqa_sp/blog');
    r = await spaceRoute(req('/@lpqa_sp/secret-thing'), env);
    html = await r.text();
    expect(r.status).toBe(404);
    expect(html).toContain('<title>Pack · LogicPacks</title>');
    expect(html).not.toContain('secret thing');
    expect(r.headers.get('Cache-Control')).toBe('no-store');
    expect(await spaceRoute(req('/@lpqa_sp/a/b'), env)).toBeNull();
  });
  it('SEO: the owner\'s title, description and picture; made-up picture otherwise; structured data; crawlers get the content', async () => {
    const data = { ...SPACE, categories: [{ id: 'pay', title: 'Pay <x>', packs: ['s/p'] }], labels: { 's/p': ['usdt'] }, seo: { title: 'QA builds things', description: 'Payments & more', image: 'https://cdn.example.com/q.png' } };
    stubApi({ '/v1/web/space/lpqa_sp': [200, data] });
    let r = await spaceRoute(req('/@lpqa_sp'), env);
    let html = await r.text();
    expect(html).toContain('<title>QA builds things</title>');
    expect(html).toContain('content=Payments & more');
    expect(html).toContain('og:image" content="https://cdn.example.com/q.png"');
    expect(html).toContain('"@type":"ProfilePage"');
    expect(html).toContain('Pay &lt;x&gt;');                     // the category heading, escaped, in the crawler copy
    expect(html).not.toContain('</script><script>alert');
    expect(r.headers.get('X-Robots-Tag')).toBeNull();
    stubApi({ '/v1/web/space/lpqa_sp': [200, { ...SPACE, seo: {} }] });
    html = await (await spaceRoute(req('/@lpqa_sp'), env)).text();
    expect(html).toContain('og:image" content="https://logicpacks.io/api/og/space/lpqa_sp"');
    expect(html).toContain('<title>@lpqa_sp (QA <b>) · LogicPacks</title>');   // text content: HTMLRewriter escapes it
    stubApi({ '/v1/web/space/lpqa_sp': [200, { ...SPACE, seo: { noindex: true } }] });
    r = await spaceRoute(req('/@lpqa_sp'), env);
    expect(r.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(await r.text()).not.toContain('ld+json');
    stubApi({ '/v1/web/space/lpqa_sp': [200, { ...SPACE, apps: [], shelves: [] }] });   // nothing public: kept out of search
    expect((await spaceRoute(req('/@lpqa_sp'), env)).headers.get('X-Robots-Tag')).toContain('noindex');
    // an alias page canonicalises to the handle
    stubApi({ '/v1/web/who/qa.example': [200, { handle: 'lpqa_sp', via: 'alias', alias: 'qa.example' }], '/v1/web/space/lpqa_sp': [200, SPACE] });
    html = await (await spaceRoute(req('/@qa.example'), env)).text();
    expect(html).toContain('rel="canonical" href="https://logicpacks.io/@lpqa_sp"');
  });
  it('the crawler copy and structured data never name a pack that is not in the public view', () => {
    expect(snapshot(SPACE, 'hidden-one')).toBe('');
    expect(structured(SPACE, 'hidden-one', 'x', 'y')).toBeNull();
    const ld = structured(SPACE, 'blog', 'https://logicpacks.io/@lpqa_sp/blog', 'i');
    expect([ld['@type'], ld.name, ld.author.alternateName]).toEqual(['SoftwareApplication', 'Blog', '@lpqa_sp']);
    expect(snapshot(SPACE, null)).toContain('&lt;/script&gt;');
  });
  it('the made-up picture is a PNG, and a pack that is not public is not named in it', async () => {
    stubApi({ '/v1/web/space/lpqa_sp': [200, SPACE] });
    const r = await ogRoute(new Request('https://logicpacks.io/api/og/space/lpqa_sp/blog'), {});
    expect(r.headers.get('Content-Type')).toBe('image/png');
    const b = new Uint8Array(await r.arrayBuffer());
    expect([...b.slice(1, 4)].map((c) => String.fromCharCode(c)).join('')).toBe('PNG');
    expect((await ogRoute(new Request('https://logicpacks.io/api/og/space/../x'), {})).status).toBe(404);
  });
  it('the spaces sitemap lists what the registry says, escaped', async () => {
    stubApi({ '/v1/web/sitemap': [200, { spaces: [{ handle: 'lpqa_sp', updated: 1765400000, packs: ['blog', 'p'] }] }] });
    const xml = await (await sitemap({ env: {} })).text();
    expect(xml).toContain('<loc>https://logicpacks.io/@lpqa_sp</loc><lastmod>');
    expect(xml).toContain('<loc>https://logicpacks.io/@lpqa_sp/blog</loc>');
  });
  it('fromProfile keeps only what the page draws', () => {
    expect(fromProfile({ handle: 'x', since: 2, public_spaces: [{ id: 'a', title: 'A', packs: [{ name: 'p', summary: 's', secret: 1 }] }] }).shelves[0].packs[0]).toEqual({ name: 'p', version: undefined, category: undefined, summary: 's', verification: undefined });
  });
});
