// The space page (new look): /@<handle> public view, /u/<handle> the owner's door, /u/<alias.with.dots> an alias, /u claim or sign in.
// This function only ever asks the registry for PUBLIC data, and has no session: the owner's private view is fetched by the
// page itself with the signed-in person's token, straight from the registry (api.logicpacks.io /v1/web/space), which decides
// what they may see. So nothing private can be in this response or in the page source.
// The shell is the static /space/ page; public/_redirects sends the same paths to it when Functions are not running, and
// the page then reads the same public data itself. Markdown and JSON twins (/@h.md, /@h.json) stay in _identity.js.
const HANDLE = /^\/(@|u\/)([a-z][a-z0-9_]{2,29})\/?$/;
const PACK = /^\/@([a-z][a-z0-9_]{2,29})\/([a-z0-9][a-z0-9-]{0,62})\/?$/;   // one pack: the address an owner hands out
const ALIAS = /^\/(@|u\/)([a-z0-9-]+(?:\.[a-z0-9-]+)+)\/?$/;
const DOOR = /^\/u\/?$/;
// Names are resolved by the registry (/v1/web/who/<name>): aliases first, with or without the dot (waleeds.world, waleedsworld),
// then handles. A name that is someone's alias always leads to that space and is never shown as free to claim.
const SITE = 'https://logicpacks.io';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const jsonForScript = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));

async function api(env, path) {
  const base = (env && env.LP_API) || 'https://api.logicpacks.io';
  try {
    const r = await fetch(base + path, { headers: { Accept: 'application/json', 'User-Agent': 'logicpacks-site/1.0' }, redirect: 'manual', signal: AbortSignal.timeout(6000) });
    let data = null;
    try { data = await r.json(); } catch { data = null; }
    return { status: r.status, data };
  } catch {
    return { status: 502, data: null };
  }
}

// The public profile (always there) in the shape the page draws: packs only, no apps.
export function fromProfile(p) {
  return { handle: p.handle, display_name: p.display_name || null, bio: p.bio || null, since: p.since, apps: [],
    shelves: (p.public_spaces || []).filter((s) => s.packs && s.packs.length).map((s) => ({ id: s.id, title: s.title, category: s.category, visibility: 'public',
      packs: s.packs.map((k) => ({ name: k.name, version: k.version, category: k.category, summary: k.summary, verification: k.verification })) })) };
}

// What a crawler (or a browser without scripts) reads: the same public content the page draws, as plain HTML.
// The page script replaces it on load. Every value is escaped; nothing private is ever in `data`.
export function snapshot(data, pack) {
  const h = esc(data.handle);
  const link = (n, t, sub) => `<li><a href="/@${h}/${esc(n)}">${esc(t || n)}</a>${sub ? esc(sub) : ''}</li>`;
  const apps = new Map((data.apps || []).map((a) => [`${a.space}/${a.pack}`, a]));
  const packs = new Map((data.shelves || []).flatMap((s) => s.packs.map((p) => [`${s.id}/${p.name}`, p])));
  const item = (k) => { const a = apps.get(k); if (a) return link(a.pack, a.title, a.outcome || a.summary); const p = packs.get(k); return p ? link(p.name, p.name, p.summary) : ''; };
  if (pack) {
    const a = (data.apps || []).find((x) => x.pack === pack);
    const p = a ? null : [...packs.values()].find((x) => x.name === pack);
    if (!a && !p) return '';
    return `<article class="ssr"><p><a href="/@${h}">@${h}</a></p><h1>${esc(a ? a.title : pack)}</h1><p>${esc((a && (a.outcome || a.summary)) || (p && p.summary) || '')}</p></article>`;
  }
  const used = new Set();
  let out = `<article class="ssr"><h1>@${h}</h1>${data.display_name ? `<p>${esc(data.display_name)}</p>` : ''}${data.bio ? `<p>${esc(data.bio)}</p>` : ''}`;
  const pins = (data.pinned || []).map((p) => `${p.space}/${p.pack}`);
  if (pins.length) { out += `<h2>${esc((data.pinned_row || {}).title || 'Pinned')}</h2><ul>${pins.map(item).join('')}</ul>`; }
  for (const c of data.categories || []) { c.packs.forEach((k) => used.add(k)); out += `<h2>${esc(c.title)}</h2><ul>${c.packs.map(item).join('')}</ul>`; }
  const restApps = [...apps.keys()].filter((k) => !used.has(k));
  if (restApps.length) out += `<h2>Apps</h2><ul>${restApps.map(item).join('')}</ul>`;
  for (const s of data.shelves || []) {
    const ks = s.packs.map((p) => `${s.id}/${p.name}`).filter((k) => !used.has(k));
    if (ks.length) out += `<h2>${esc(s.title || s.id)}</h2><ul>${ks.map(item).join('')}</ul>`;
  }
  return out + '</article>';
}

export function structured(data, pack, canonical, image) {
  const person = { '@type': 'Person', name: data.display_name || '@' + data.handle, alternateName: '@' + data.handle, url: `${SITE}/@${data.handle}`, ...(data.bio ? { description: data.bio } : {}) };
  if (pack) {
    const a = (data.apps || []).find((x) => x.pack === pack);
    const p = a ? null : (data.shelves || []).flatMap((s) => s.packs).find((x) => x.name === pack);
    if (!a && !p) return null;
    return { '@context': 'https://schema.org', '@type': a ? 'SoftwareApplication' : 'SoftwareSourceCode', name: a ? a.title : pack, url: canonical, image,
      description: (a && (a.outcome || a.summary)) || (p && p.summary) || undefined, author: person, ...(a ? { applicationCategory: 'WebApplication', operatingSystem: 'Linux (your own machine)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } } : {}) };
  }
  const items = [...(data.apps || []).map((a) => [a.pack, a.title]), ...(data.shelves || []).flatMap((s) => s.packs.map((p) => [p.name, p.name]))].slice(0, 100);
  return { '@context': 'https://schema.org', '@type': 'ProfilePage', url: canonical, image, mainEntity: person,
    hasPart: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map(([n, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, url: `${SITE}/@${data.handle}/${n}` })) } };
}

async function shell(env, url, { status = 200, title, description, embed, canonical, noindex, cache, image, ld, body, md }) {
  const res = await env.ASSETS.fetch(new URL('/space/', url));
  if (!res.ok) return null;
  const rw = new HTMLRewriter()
    .on('title', { element: (e) => e.setInnerContent(title) })
    .on('meta[name="description"]', { element: (e) => e.setAttribute('content', description) })
    .on('head', { element: (e) => e.append(
      (canonical ? `<link rel="canonical" href="${esc(canonical)}">` : '') + (noindex ? '<meta name="robots" content="noindex, nofollow">' : '') +
      `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:site_name" content="LogicPacks"><meta property="og:image" content="${esc(image || SITE + '/og/home.png')}">` +
      (image ? `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(image)}">` : '') +
      (canonical ? `<meta property="og:url" content="${esc(canonical)}"><meta property="og:type" content="profile">` : '') +
      (ld ? `<script type="application/ld+json">${jsonForScript(ld)}</script>` : '') +
      // only where a markdown twin exists (/@handle.md, _identity.js); /u.md and /@handle/<pack>.md are 404s
      (md ? `<link rel="alternate" type="text/markdown" href="${esc(md)}">` : ''), { html: true }) })
    .on('main#space', { element: (e) => { if (embed) e.before(`<script id="lp-space-data" type="application/json">${jsonForScript(embed)}</script>`, { html: true }); if (body) e.setInnerContent(body, { html: true }); } });
  const out = rw.transform(res);
  return new Response(out.body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin',
    'Cache-Control': cache || 'no-store', ...(noindex ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}) } });
}

export async function spaceRoute(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  const accept = request.headers.get('Accept') || '';
  if (accept.includes('text/markdown') && !accept.startsWith('text/html')) return null;   // agents: the markdown twin (_identity.js)
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return null; }

  if (DOOR.test(path)) return shell(env, url, { title: 'Your space · LogicPacks', description: 'Claim your handle and put your apps in your own space.', canonical: `${SITE}/u`, cache: 'public, max-age=120' });

  let handle = null, door = false, alias = null, pack = null;
  path = path.toLowerCase();
  let m = path.match(PACK);
  if (m) { pack = m[2]; path = '/@' + m[1]; }
  m = path.match(HANDLE);
  if (m) { handle = m[2]; door = m[1] !== '@'; }
  else if ((m = path.match(ALIAS))) {
    alias = m[2];
    door = m[1] !== '@';
    if (!door && /\.(json|md)$/.test(alias)) return null;   // /@handle.json and /@handle.md are the data twins (_identity.js)
    // /u/<handle>.md and .json: the door page tells agents to add .md or .json, so send them to the same twins (r2-packs-profile-md-json-404-jsonld-version)
    const twin = door && alias.match(/^([a-z][a-z0-9_]{2,29})\.(json|md)$/);
    if (twin) return new Response(null, { status: 301, headers: { Location: `${url.origin}/@${twin[1]}.${twin[2]}`, 'Cache-Control': 'public, max-age=3600' } });
    const r = await api(env, `/v1/web/who/${encodeURIComponent(alias)}`);
    handle = (r.status === 200 && r.data && r.data.handle) || null;
    // Only a clear "no such alias" is a 404. A registry that did not answer is not: the page asks again itself and offers a retry.
    if (!handle && r.status !== 404) return shell(env, url, { status: 200, title: 'Space · LogicPacks', description: 'A space on LogicPacks.', noindex: true, cache: 'no-store' });
    if (!handle) return shell(env, url, { status: 404, title: 'No one here · LogicPacks', description: 'There is no LogicPacks space at this address.', noindex: true, embed: { alias, handle: null, status: 404 } });
  } else return null;

  const shelf = url.searchParams.get('shelf');
  let r = await api(env, `/v1/web/space/${handle}${shelf ? `?shelf=${encodeURIComponent(shelf)}` : ''}`);
  let data = r.status === 200 ? r.data : null;
  if (!data && r.status !== 301) {   // spaces pages are not on for this handle (or this registry): the plain public profile
    r = await api(env, `/v1/users/${handle}/profile`);
    if (r.status === 200 && r.data) data = fromProfile(r.data);
  }
  const tail = pack ? `/${pack}` : '';
  if (r.status === 301 && r.data && r.data.moved_to) return Response.redirect(`${url.origin}/${door ? 'u/' : '@'}${r.data.moved_to}${tail}`, 301);
  if (!data && r.status === 404) {   // not a handle: it may be someone's alias written without its dot
    const w = await api(env, `/v1/web/who/${handle}`);
    if (w.status === 200 && w.data && w.data.handle && w.data.handle !== handle) return Response.redirect(`${url.origin}/${door ? 'u/' : '@'}${w.data.handle}${tail}`, 302);
  }
  if (!data && r.status === 404) return shell(env, url, { status: 404, title: 'No one here · LogicPacks', description: 'There is no LogicPacks space at this address.', noindex: true, embed: { handle, status: 404 } });
  if (!data) return shell(env, url, { status: 200, title: `@${handle} · LogicPacks`, description: 'A space on LogicPacks.', noindex: true, cache: 'no-store' });   // the registry did not answer: the page asks it itself and offers a retry
  const nA = (data.apps || []).length;
  const nP = (data.shelves || []).reduce((a, s) => a + s.packs.length, 0);
  const title = `@${data.handle}${data.display_name ? ` (${data.display_name})` : ''} · LogicPacks`;
  const description = data.bio || `${nA ? `${nA} app${nA === 1 ? '' : 's'} you can run on your own machine` : ''}${nA && nP ? ', ' : ''}${nP ? `${nP} pack${nP === 1 ? '' : 's'} for AI agents` : ''}${nA || nP ? '.' : 'A space on LogicPacks.'}`;
  const seo = data.seo || {};
  // the owner's choice (logicpacks space seo / Search and sharing), else made from the space; private or empty spaces stay out of search
  const hidden = door || !!shelf || !!seo.noindex || (!nA && !nP);
  if (pack) {   // the pack's own title when it is public; a pack that is not public is never named beyond what the address already says
    const app = (data.apps || []).find((a) => a.pack === pack);
    const pin = (data.pinned || []).find((p) => p.pack === pack);
    const row = (data.shelves || []).flatMap((s) => s.packs).find((p) => p.name === pack);
    const found = app || pin || row;
    const name = app ? app.title : pack.replace(/-/g, ' ');
    const canonical = `${SITE}/@${data.handle}/${pack}`, image = found ? `${SITE}/api/og/space/${data.handle}/${pack}` : null;
    return shell(env, url, { status: found ? 200 : 404, title: found ? `${name} by @${data.handle} · LogicPacks` : 'Pack · LogicPacks', description: (found && ((app && (app.outcome || app.summary)) || found.summary)) || 'A pack on LogicPacks.',
      embed: { handle: data.handle, alias, data }, canonical, noindex: !found || hidden, cache: found ? 'public, max-age=120' : 'no-store',
      image, ld: found && !hidden ? structured(data, pack, canonical, image) : null, body: found ? snapshot(data, pack) : '' });
  }
  const canonical = `${SITE}/@${data.handle}`, image = seo.image || `${SITE}/api/og/space/${data.handle}`;
  return shell(env, url, { title: seo.title || title, description: seo.description || description, embed: { handle: data.handle, alias, data }, canonical, md: `${canonical}.md`,
    noindex: hidden, cache: door || shelf ? 'no-store' : 'public, max-age=120', image, ld: hidden ? null : structured(data, null, canonical, image), body: snapshot(data, null) });
}
