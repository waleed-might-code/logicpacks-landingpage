// Profile pictures for spaces. Stored in the site's D1 (bound as EV_DB; table `avatar`, made on first use), two sizes the
// browser makes before upload (256 and 64 px squares). The owner is checked with their web session at the registry.
//   GET  /api/avatar/<handle>[?s=64]          the picture (404 when none)
//   POST /api/avatar  {token, s256, s64}       base64 JPEG / PNG / WebP, square, 256x256 and 64x64, 120 KB and 16 KB at most
//   POST /api/avatar  {token, remove: true}
const HANDLE = /^[a-z][a-z0-9_]{2,29}$/;
const MAX = { 256: 120 * 1024, 64: 16 * 1024 };

export function kind(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return null;
}

// width and height for PNG and JPEG (WebP: the browser made it, the size cap is the guard)
export function size(b, mime) {
  if (mime === 'image/png') return [(b[16] << 24 | b[17] << 16 | b[18] << 8 | b[19]) >>> 0, (b[20] << 24 | b[21] << 16 | b[22] << 8 | b[23]) >>> 0];
  if (mime === 'image/jpeg') {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1], len = b[i + 2] << 8 | b[i + 3];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b[i + 7] << 8 | b[i + 8], b[i + 5] << 8 | b[i + 6]];
      i += 2 + len;
    }
    return null;
  }
  return 'any';
}

export function decode(b64, s) {
  if (typeof b64 !== 'string' || b64.length > MAX[s] * 1.4 + 8) throw new Error(`The ${s}px picture is too big.`);
  let b;
  try { b = Uint8Array.from(atob(b64.replace(/^data:[^,]*,/, '')), (c) => c.charCodeAt(0)); } catch { throw new Error('The picture could not be read.'); }
  if (b.length > MAX[s]) throw new Error(`The ${s}px picture is too big.`);
  const mime = kind(b);
  if (!mime) throw new Error('A JPEG, PNG or WebP picture, please.');
  const wh = size(b, mime);
  if (wh !== 'any' && (!wh || wh[0] !== Number(s) || wh[1] !== Number(s))) throw new Error(`The picture must be ${s}x${s}.`);
  return { b, mime };
}

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
let made = false;
async function table(db) {
  if (made) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS avatar (handle TEXT NOT NULL, s INTEGER NOT NULL, mime TEXT NOT NULL, data BLOB NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (handle, s))').run();
  made = true;
}

export async function has(env, handles) {
  if (!env || !env.EV_DB || !handles.length) return new Set();
  try {
    await table(env.EV_DB);
    const { results } = await env.EV_DB.prepare(`SELECT handle, updated FROM avatar WHERE s = 256 AND handle IN (${handles.map(() => '?').join(',')})`).bind(...handles).all();
    return new Map((results || []).map((r) => [r.handle, r.updated]));
  } catch { return new Map(); }
}

export async function avatarRoute(request, env) {
  const url = new URL(request.url);
  const db = env && env.EV_DB;
  if (request.method === 'GET' || request.method === 'HEAD') {
    const h = (url.pathname.match(/^\/api\/avatar\/([a-z][a-z0-9_]{2,29})\/?$/) || [])[1];
    if (!h || !db) return new Response('Not found', { status: 404 });
    await table(db);
    const s = url.searchParams.get('s') === '64' ? 64 : 256;
    const r = await db.prepare('SELECT mime, data FROM avatar WHERE handle = ? AND s = ?').bind(h, s).first();
    // ?has=1: the page asks whether there is a picture; no picture is an answer then, not a 404 in every visitor's console (r5-packs-handle-page-empty-state-avatar-404)
    if (url.searchParams.get('has') === '1') return new Response(JSON.stringify({ has: !!r }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
    if (!r) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } });
    return new Response(new Uint8Array(r.data), { headers: { 'Content-Type': r.mime, 'Cache-Control': url.searchParams.get('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=300', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" } });
  }
  if (request.method !== 'POST') return json(405, { error: 'GET or POST' });
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return json(403, { error: 'Same site only.' });
  if (!db) return json(503, { error: 'No store is bound.' });
  let body;
  try { const t = await request.text(); if (t.length > 300000) return json(413, { error: 'Too big.' }); body = JSON.parse(t); } catch { return json(400, { error: 'JSON body' }); }
  const token = String(body.token || '');
  if (!/^lpw_[A-Za-z0-9_-]{20,80}$/.test(token)) return json(401, { error: 'Sign in first.' });
  let handle = null;
  try {
    const r = await fetch(((env && env.LP_API) || 'https://api.logicpacks.io') + '/v1/web/me', { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'logicpacks-site/1.0' }, body: JSON.stringify({ token }), signal: AbortSignal.timeout(6000) });
    if (r.status === 200) handle = (await r.json()).handle || null;
  } catch { return json(502, { error: 'Could not check the session.' }); }
  if (!handle || !HANDLE.test(handle)) return json(401, { error: 'Sign in first.' });
  await table(db);
  if (body.remove === true) {
    await db.prepare('DELETE FROM avatar WHERE handle = ?').bind(handle).run();
    return json(200, { handle, avatar: null });
  }
  let big, small;
  try { big = decode(body.s256, 256); small = decode(body.s64, 64); } catch (e) { return json(400, { error: e.message }); }
  const now = Math.floor(Date.now() / 1000);
  await db.batch([
    db.prepare('INSERT OR REPLACE INTO avatar VALUES (?, 256, ?, ?, ?)').bind(handle, big.mime, big.b, now),
    db.prepare('INSERT OR REPLACE INTO avatar VALUES (?, 64, ?, ?, ?)').bind(handle, small.mime, small.b, now)]);
  return json(200, { handle, avatar: `/api/avatar/${handle}?v=${now}` });
}
