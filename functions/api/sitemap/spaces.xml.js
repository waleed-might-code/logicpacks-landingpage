// Sitemap of space pages and their public packs: /api/sitemap/spaces.xml (listed in robots.txt). The registry decides who is
// in it (GET /v1/web/sitemap: public content only, owners who chose noindex are left out).
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
export async function onRequestGet({ env }) {
  let spaces = [];
  try {
    const r = await fetch(((env && env.LP_API) || 'https://api.logicpacks.io') + '/v1/web/sitemap', { headers: { Accept: 'application/json', 'User-Agent': 'logicpacks-site/1.0' }, signal: AbortSignal.timeout(6000) });
    if (r.ok) spaces = (await r.json()).spaces || [];
  } catch { /* an empty sitemap is still a valid one */ }
  const url = (loc, t) => `<url><loc>${esc(loc)}</loc>${t ? `<lastmod>${new Date(t * 1000).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`;
  const rows = [url('https://logicpacks.io/spaces'), url('https://logicpacks.io/spaces/start'), ...spaces.flatMap((s) => [url(`https://logicpacks.io/@${s.handle}`, s.updated), ...(s.packs || []).map((p) => url(`https://logicpacks.io/@${s.handle}/${p}`))])].slice(0, 45000);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rows.join('')}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
