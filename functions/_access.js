// logicpacks.io/a/<supportID>: a person's share page ("@x is building on LogicPacks"; the old 'access list' words went, r2-signin-old-access-list-wording).
//   GET /a/LP-7K3Q        page with link-preview tags (public card only: handle, tier, since, what they build if they made it public)
//   GET /a/LP-7K3Q/og     the 1200x630 preview picture (not .png: _routes.json keeps picture extensions away from Functions) (made with the site's own card renderer in _og.js)
// Data: GET https://api.logicpacks.io/v1/web/access/card/<id> (registry/access.py). Nothing private is asked for or shown.
import { card } from './_og.js';

const RE = /^\/a\/(lp-?[0-9a-z]{4,8})(\/og)?\/?$/i;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function fetchCard(env, id) {
  const base = (env && env.LP_API) || 'https://api.logicpacks.io';
  try {
    const r = await fetch(`${base}/v1/web/access/card/${encodeURIComponent(id)}`, { headers: { Accept: 'application/json', 'User-Agent': 'logicpacks-site/1.0' }, signal: AbortSignal.timeout(5000) });
    if (r.status === 404) return null;
    return r.ok ? await r.json() : undefined;
  } catch { return undefined; }
}

export async function accessRoute(request, env) {
  const url = new URL(request.url);
  const m = url.pathname.match(RE);
  if (!m || request.method !== 'GET') return null;
  const d = await fetchCard(env, m[1]);
  if (d === null) return new Response('No one with that supportID.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (d === undefined) return new Response('Could not load this card. Try again in a minute.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '30' } });
  const sid = d.support_id;
  if (m[2]) {
    const body = await card({ big: `@${d.handle}`, line: `is building on LogicPacks · ${sid}`, addr: `logicpacks.io/a/${sid}` });
    return new Response(body, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } });
  }
  const title = `@${d.handle} is building on LogicPacks`;
  const desc = d.building ? `Building: ${d.building}` : 'Ready-to-use workspaces, apps and AI for builders. Sign in to start.';
  const img = `${url.origin}/a/${sid}/og`;
  const links = (d.links || []).map((l) => `<li><a href="${esc(l)}" rel="nofollow noopener" target="_blank">${esc(l.replace(/^https?:\/\//, ''))}</a></li>`).join('');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#04060c">
<meta property="og:type" content="profile"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${esc(url.origin + '/a/' + sid)}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}">
<link rel="canonical" href="${esc(url.origin + '/a/' + sid)}"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/space/space.css"><link rel="stylesheet" href="/access/access.css"></head>
<body class="acc"><header class="nav"><a class="brand" href="/"><span>logicpacks</span></a></header>
<main><section class="a-hero"><p class="a-k">on logicpacks · since ${esc(d.since)}</p><h1 class="a-big sid">${esc(sid)}</h1>
<p class="a-lede"><a href="/@${esc(d.handle)}">@${esc(d.handle)}</a>${d.building ? ' is building ' + esc(d.building) : ' is building on LogicPacks'}.</p>
${links ? `<ul class="a-note" style="list-style:none;padding:0">${links}</ul>` : ''}
<div class="a-row"><a class="go big" href="/access">Start on LogicPacks</a></div></section></main></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}
