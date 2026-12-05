// "Open in LogicPacks" badges.
//   /badge.svg                       static (public/badge.svg)
//   /badge/<owner>/<repo>.svg        live: reads the repo's committed .logicpacks/pack.yaml (GitHub, public repos only)
//                                    and, when it names a registry pack, its level from api.logicpacks.io. Cached 1 h.
// Nothing here needs an account or a key; private repos simply show "open".
const API = 'https://api.logicpacks.io';
const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const textWidth = (s) => Math.round([...String(s)].reduce((w, c) => w + (/[ilj.,:;|!'`]/.test(c) ? 3.6 : /[mwMW@]/.test(c) ? 9.5 : /[A-Z0-9]/.test(c) ? 7.4 : 6.4), 0)) + 12;

export function badgeSvg(label, message, color = '#16a34a') {
  const lw = textWidth(label);
  const mw = textWidth(message);
  const w = lw + mw;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="20" role="img" aria-label="${esc(label)}: ${esc(message)}">` +
    `<title>${esc(label)}: ${esc(message)}</title>` +
    `<linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient>` +
    `<clipPath id="r"><rect width="${w}" height="20" rx="3" fill="#fff"/></clipPath>` +
    `<g clip-path="url(#r)"><rect width="${lw}" height="20" fill="#18181b"/><rect x="${lw}" width="${mw}" height="20" fill="${color}"/>` +
    `<rect width="${w}" height="20" fill="url(#s)"/></g>` +
    `<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">` +
    `<text x="${lw / 2}" y="14">${esc(label)}</text><text x="${lw + mw / 2}" y="14">${esc(message)}</text></g></svg>`;
}

// The few fields the badge needs from a repo pack's pack.yaml (a tiny reader, not a YAML parser).
export function readManifest(text) {
  if (!text || !/^kind:\s*["']?repo["']?\s*$/m.test(text)) return null;
  const services = (text.match(/^services:\s*\n((?:[ \t]+.*\n?|\s*\n)*)/m) || [, ''])[1];
  const names = [...services.matchAll(/^\s*-\s*name:\s*["']?([a-z0-9-]+)/gm)].map((m) => m[1]);
  const blocks = services.split(/^\s*-\s*name:/m).slice(1);
  const allMock = blocks.length === 0 || blocks.every((b) => /mock/.test((b.match(/modes:[^\n]*(?:\n\s+-\s*\w+)*/) || [''])[0]));
  const space = (text.match(/^registry:\s*\n(?:\s+.*\n)*?\s+space:\s*["']?([a-z0-9-]+)/m) || [])[1];
  const pack = (text.match(/^registry:\s*\n(?:\s+.*\n)*?\s+pack:\s*["']?([a-z0-9-]+)/m) || [])[1];
  return { services: names, mocksReady: allMock, space, pack };
}

async function fetchText(url, ttl) {
  try {
    const r = await fetch(url, { cf: { cacheTtl: ttl, cacheEverything: true }, headers: { 'User-Agent': 'logicpacks-badge/1.0' }, signal: AbortSignal.timeout(4000) });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}

export async function repoBadge(owner, repoRaw) {
  const repo = String(repoRaw || '').replace(/\.svg$/, '');
  if (!OWNER.test(owner || '') || !REPO.test(repo)) return { status: 404, svg: badgeSvg('LogicPacks', 'not found', '#71717a') };
  const yaml = await fetchText(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/.logicpacks/pack.yaml`, 3600);
  const m = readManifest(yaml);
  if (!m) return { status: 200, svg: badgeSvg('LogicPacks', 'open', '#2563eb') };
  let level = null;
  if (m.space && m.pack) {
    const j = await fetchText(`${API}/v1/spaces/${m.space}`, 3600);
    try {
      const p = (JSON.parse(j || '{}').packs || []).find((x) => x.name === m.pack);
      level = p?.verification || null;
    } catch { /* not public: no level */ }
  }
  const msg = ['pack', m.mocksReady ? 'mocks ready' : 'keys needed', level].filter(Boolean).join(' · ');
  return { status: 200, svg: badgeSvg('LogicPacks', msg, m.mocksReady ? '#16a34a' : '#ca8a04') };
}

export async function badgeResponse(owner, repo) {
  const { status, svg } = await repoBadge(owner, repo);
  return new Response(svg, {
    status,
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' },
  });
}
