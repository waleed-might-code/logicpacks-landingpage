// Identity pages on logicpacks.io (server-rendered here; the site cannot sign requests, so nothing is managed in the browser):
//   /@<handle>          public profile: public spaces and packs (HTML; markdown twin for Accept: text/markdown; /@h.md, /@h.json)
//                       unknown or deleted -> a real 404 page; renamed -> 301 to the new handle for 90 days
//   /j/<LP-code>        what a share link gives, and the one line to give an agent. No account is needed to join.
//                       Invalid, expired, used-up or revoked codes all get the same 404 page (no oracle). Never cached,
//                       never indexed, no referrer, no scripts (the code stays out of analytics).
const HANDLE = /^\/@([a-z][a-z0-9_]{2,29})(\.md|\.json)?\/?$/;
const JOIN = /^\/j\/(LP-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4})\/?(\.md)?$/i;
const SITE = 'https://logicpacks.io';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const mdEsc = (s) => String(s ?? '').replace(/([\\`*_[\]<>])/g, '\\$1');

const STYLE = `body{font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;max-width:760px;margin:0 auto;padding:40px 20px 80px;color:#111;background:#fafaf9}
a{color:#0b57d0}h1{font-size:28px;margin:0 0 6px}h2{font-size:18px;margin:32px 0 10px}.muted{color:#666}.card{background:#fff;border:1px solid #e5e5e5;border-radius:10px;padding:14px 16px;margin:10px 0}
code,pre{font:14px ui-monospace,SFMono-Regular,Menlo,monospace;background:#f1f1ef;border-radius:6px}code{padding:2px 6px}pre{padding:12px 14px;white-space:pre-wrap;word-break:break-all}
.lvl{font-size:12px;border:1px solid #ccc;border-radius:999px;padding:1px 8px;margin-left:6px;color:#444}header{margin-bottom:28px}header a{text-decoration:none;color:#111;font-weight:600}
@media (prefers-color-scheme:dark){body{background:#111;color:#eee}.card{background:#191919;border-color:#2a2a2a}code,pre{background:#222}.muted{color:#999}a{color:#8ab4f8}header a{color:#eee}.lvl{color:#bbb;border-color:#444}}`;

function page(title, body, status = 200, extra = {}) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>${STYLE}</style></head><body><header><a href="/">LogicPacks</a></header>${body}
<p class="muted" style="margin-top:48px">GitHub made code shareable. LogicPacks makes working software shareable. <a href="/docs/sharing">How sharing works</a></p></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...extra } });
}

function text(body, status, type, extra = {}) {
  return new Response(body, { status, headers: { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', ...extra } });
}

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

const wantsMd = (request, suffix) => suffix === '.md' || (!suffix && (request.headers.get('Accept') || '').includes('text/markdown') && !(request.headers.get('Accept') || '').startsWith('text/html'));

// ------------------------------------------------------------------ profile
function profileMd(p) {
  const lines = [`# @${p.handle}${p.display_name ? ` (${mdEsc(p.display_name)})` : ''}`, ''];
  if (p.bio) lines.push(mdEsc(p.bio), '');
  lines.push(`On LogicPacks since ${new Date(p.since * 1000).toISOString().slice(0, 10)}. ${p.counts.spaces} public space(s), ${p.counts.packs} public pack(s).`, '');
  for (const s of p.public_spaces) {
    lines.push(`## ${mdEsc(s.title || s.id)}`, '', `Space \`${s.id}\`${s.description ? `: ${mdEsc(s.description)}` : ''}`, '');
    for (const k of s.packs) lines.push(`- [${s.id}/${k.name}](${SITE}/packs/${s.id}/${k.name}.md) ${k.version ? `v${k.version}` : ''} ${k.verification || ''}: ${mdEsc(k.summary || '')}`);
    lines.push('');
  }
  lines.push(`Use one: \`logicpacks pack use <space>/<pack>\` (install: https://logicpacks.io/setup.md). JSON: ${SITE}/@${p.handle}.json`, '');
  return lines.join('\n');
}

function profileHtml(p) {
  const spaces = p.public_spaces.map((s) => `<h2>${esc(s.title || s.id)}</h2><p class="muted">Space <code>${esc(s.id)}</code>${s.description ? ` · ${esc(s.description)}` : ''}</p>` +
    (s.packs.length ? s.packs.map((k) => `<div class="card"><a href="/packs/${esc(s.id)}/${esc(k.name)}"><b>${esc(k.name)}</b></a>${k.verification ? `<span class="lvl">${esc(k.verification)}</span>` : ''}
<div class="muted">${esc(k.summary || '')}</div></div>`).join('') : '<p class="muted">No public packs yet.</p>')).join('');
  return `<h1>@${esc(p.handle)}</h1>${p.display_name ? `<p>${esc(p.display_name)}</p>` : ''}${p.bio ? `<p>${esc(p.bio)}</p>` : ''}
<p class="muted">On LogicPacks since ${esc(new Date(p.since * 1000).toISOString().slice(0, 10))} · ${p.counts.spaces} public space${p.counts.spaces === 1 ? '' : 's'} · ${p.counts.packs} public pack${p.counts.packs === 1 ? '' : 's'}</p>
${spaces || '<p class="muted">Nothing public yet.</p>'}
<h2>Use a pack</h2><pre>logicpacks pack use &lt;space&gt;/&lt;pack&gt;</pre><p class="muted">For agents: <a href="/@${esc(p.handle)}.md">markdown</a> · <a href="/@${esc(p.handle)}.json">JSON</a></p>`;
}

function notFoundProfile(md) {
  if (md) return text('# Not found\n\nNo LogicPacks profile here. Browse public packs: https://logicpacks.io/packs.md\n', 404, 'text/markdown; charset=utf-8', { 'Cache-Control': 'public, max-age=60' });
  return page('Not found · LogicPacks', '<h1>No one here</h1><p class="muted">There is no LogicPacks profile at this address.</p><p><a href="/packs">Browse public packs</a></p>', 404, { 'Cache-Control': 'public, max-age=60' });
}

async function profile(request, env, handle, suffix, url) {
  const r = await api(env, `/v1/users/${handle}/profile`);
  const md = wantsMd(request, suffix);
  if (r.status === 301 && r.data && r.data.moved_to) return Response.redirect(`${url.origin}/@${r.data.moved_to}${suffix || ''}`, 301);
  if (r.status === 404) return notFoundProfile(md);
  if (r.status !== 200 || !r.data) return page('LogicPacks', '<h1>Try again in a minute</h1><p class="muted">The registry did not answer.</p>', 502, { 'Cache-Control': 'no-store' });
  const p = r.data;
  const cache = { 'Cache-Control': 'public, max-age=120', Vary: 'Accept', Link: `<${SITE}/@${p.handle}.md>; rel="alternate"; type="text/markdown"` };
  if (suffix === '.json') return text(JSON.stringify(p, null, 1), 200, 'application/json; charset=utf-8', { ...cache, 'Access-Control-Allow-Origin': '*' });
  if (md) return text(profileMd(p), 200, 'text/markdown; charset=utf-8', cache);
  return page(`@${p.handle} · LogicPacks`, profileHtml(p), 200, cache);
}

// ------------------------------------------------------------------ join links
const PRIVATE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };

function joinPrompt(link) {
  return `Use LogicPacks to join this link: ${link}. Read https://logicpacks.io/setup.md first, then run: logicpacks join ${link}`;
}

// The same words as lp ('used up or revoked'), for every bad code alike, so the page tells nobody which one it was (no oracle)
// (r2-packs-sharing-ledger-wording-r2, item h: agents read '# Not found').
const LINK_GONE = 'This link is used up or revoked';
const LINK_GONE_WHY = 'A link works a set number of times, and whoever made it can revoke it. It may also have expired, or the address may be mistyped. Ask whoever shared it for a new one.';
function linkInvalid(md) {
  if (md) return text(`# ${LINK_GONE}\n\n${LINK_GONE_WHY}\n\nHow sharing works: ${SITE}/docs/sharing\n`, 404, 'text/markdown; charset=utf-8', PRIVATE);
  return page('Link used up or revoked · LogicPacks', `<h1>${LINK_GONE}</h1><p class="muted">${LINK_GONE_WHY}</p><p><a href="/packs">Browse public packs</a></p>`, 404, PRIVATE);
}

function what(info) {
  if (info.kind === 'key') return `use of the key <b>${esc(info.title.split(' ')[2] || '')}</b> for ${esc(dur(info.grant_ttl))}${info.overlay_profile ? ` with the <b>${esc(info.overlay_profile)}</b> profile` : ''}. The key value stays on @${esc(info.owner_handle)}'s machine; calls go through it.`;
  return `the ${esc(info.kind === 'bundle' ? 'pack' : info.kind)} <b>${esc(info.title)}</b> as ${esc(info.role)}.`;
}

function dur(s) {
  if (!s) return 'a while';
  if (s % 86400 === 0) return `${s / 86400} day${s === 86400 ? '' : 's'}`;
  if (s % 3600 === 0) return `${s / 3600} hour${s === 3600 ? '' : 's'}`;
  return `${Math.round(s / 60)} minutes`;
}

async function join(request, env, code, suffix, url) {
  code = code.toUpperCase();
  const md = wantsMd(request, suffix);
  const r = await api(env, `/v1/links/resolve?code=${encodeURIComponent(code)}`);
  if (r.status !== 200 || !r.data) return linkInvalid(md);
  const info = r.data;
  const link = `${SITE}/j/${code}`;
  const exp = info.exp ? new Date(info.exp * 1000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : null;
  if (md) {
    const plain = what(info).replace(/<\/?b>/g, '**').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    return text([`# @${info.owner_handle} shared something with you`, '', `This link gives ${plain}`, exp ? `Join before ${exp}.` : '', '',
      'No account needed. On the computer where your agent runs:', '', '```', 'curl -fsSL https://logicpacks.io/lp.sh | sh', `logicpacks join ${link}`, '```', '',
      'Or give your agent this line:', '', `> ${joinPrompt(link)}`, ''].join('\n'), 200, 'text/markdown; charset=utf-8', PRIVATE);
  }
  return page(`@${info.owner_handle} shared something with you · LogicPacks`, `<h1>@${esc(info.owner_handle)} shared something with you</h1>
<p>This link gives ${what(info)}</p>${exp ? `<p class="muted">Join before ${esc(exp)}.</p>` : ''}
<h2>Give this to your agent</h2><pre>${esc(joinPrompt(link))}</pre>
<h2>Or run it yourself</h2><pre>curl -fsSL https://logicpacks.io/lp.sh | sh
logicpacks join ${esc(link)}</pre>
<p class="muted">No account needed: your computer joins as a device. Everything runs locally with your own agent. <code>logicpacks login</code> later keeps what you joined.</p>`, 200, PRIVATE);
}

export async function identityRoute(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  let m = url.pathname.match(HANDLE);
  if (m) return profile(request, env, m[1], m[2], url);
  if (url.pathname.startsWith('/@')) {
    const raw = decodeURIComponent(url.pathname.slice(2)).replace(/\/$/, '');
    if (/^[A-Za-z][A-Za-z0-9_]{2,29}$/.test(raw) && raw !== raw.toLowerCase()) return Response.redirect(`${url.origin}/@${raw.toLowerCase()}`, 301);
    return notFoundProfile(wantsMd(request, null));
  }
  m = url.pathname.match(JOIN);
  if (m) return join(request, env, m[1], m[2], url);
  return null;
}
