// logicpacks.io/spaces: the Spaces directory, creator by creator (reviewed public packs only), and /spaces/start (how to make one).
//   GET /spaces                  the page: static shell (public/spaces-dir/) + the directory embedded + a plain copy for crawlers
//   GET /api/spaces/directory    the same data as JSON (registry GET /v1/web/directory + which creators have a picture)
//   GET /spaces/start            the start page (static)
//   GET /spaces/review           the listing review queue (static page; the registry answers only reviewers)
// Public data only: the registry lists packs on reviewed (public-approved) shelves, never private or unreviewed ones.
import { has } from './_avatar.js';

const SITE = 'https://logicpacks.io';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const forScript = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));

export async function directory(env) {
  const base = (env && env.LP_API) || 'https://api.logicpacks.io';
  let d = null;
  try {
    const r = await fetch(base + '/v1/web/directory', { headers: { Accept: 'application/json', 'User-Agent': 'logicpacks-site/1.0' }, cf: { cacheTtl: 120, cacheEverything: true }, signal: AbortSignal.timeout(6000) });
    if (r.ok) d = await r.json();
  } catch { d = null; }
  if (!d) return null;
  const av = await has(env, (d.creators || []).map((c) => c.handle));
  for (const c of d.creators || []) c.avatar = av.has(c.handle) ? `/api/avatar/${c.handle}?v=${av.get(c.handle)}` : null;
  return d;
}

export function snapshot(d) {
  const rows = (d.creators || []).map((c) => `<li><h2><a href="/@${esc(c.handle)}">@${esc(c.handle)}</a></h2>${c.bio ? `<p>${esc(c.bio)}</p>` : ''}<ul>${c.packs.slice(0, 12).map((p) =>
    `<li><a href="/@${esc(c.handle)}/${esc(p.name)}">${esc(p.title)}</a>${p.summary ? ' ' + esc(p.summary) : ''}</li>`).join('')}</ul></li>`).join('');
  return `<article class="ssr"><h1>Spaces</h1><p>People who make packs and apps, and what they made.</p><ul>${rows}</ul><p><a href="/spaces/start">Make your own space</a></p></article>`;
}

export async function dirRoute(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  const accept = request.headers.get('Accept') || '';
  if (path === '/api/spaces/directory') {
    const d = await directory(env);
    if (!d) return new Response(JSON.stringify({ error: 'The directory is not answering. Try again in a minute.' }), { status: 502, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    return new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=120', 'Access-Control-Allow-Origin': '*' } });
  }
  if (path === '/spaces/start' || path === '/spaces/review') {
    if (path === '/spaces/start' && accept.includes('text/markdown') && !accept.startsWith('text/html')) return null;
    const res = await env.ASSETS.fetch(new URL(path === '/spaces/start' ? '/spaces-dir/start' : '/spaces-dir/review', url));
    if (!res.ok) return null;
    return new Response(res.body, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } });
  }
  if (path !== '/spaces') return null;
  if (accept.includes('text/markdown') && !accept.startsWith('text/html')) return null;   // agents: the markdown twin
  const res = await env.ASSETS.fetch(new URL('/spaces-dir/', url));
  if (!res.ok) return null;
  const d = await directory(env);
  const out = new HTMLRewriter()
    .on('head', { element: (e) => e.append(`<link rel="canonical" href="${SITE}/spaces"><meta property="og:url" content="${SITE}/spaces"><meta property="og:image" content="${SITE}/og/spaces.png"><link rel="alternate" type="text/markdown" href="${SITE}/spaces-list.md">` +
      (d ? `<script type="application/ld+json">${forScript({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Spaces', url: `${SITE}/spaces`,
        hasPart: (d.creators || []).map((c) => ({ '@type': 'ProfilePage', url: `${SITE}/@${c.handle}`, name: c.display_name || '@' + c.handle })) })}</script>` : ''), { html: true }) })
    .on('main#dir', { element: (e) => { if (d) { e.before(`<script id="lp-dir-data" type="application/json">${forScript(d)}</script>`, { html: true }); e.setInnerContent(snapshot(d), { html: true }); } } })
    .transform(res);
  return new Response(out.body, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': d ? 'public, max-age=120' : 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}
