// First-party counter for the landing's demo clip. No cookies, no IP, no user agent, no third party: the only thing kept is
// a daily count per (event, variant, orientation, after_full). Storage is a D1 database bound to this Pages project as EV_DB
// (table made on first use). With no binding the beacon still answers 204 and nothing is kept.
//   POST /api/ev          {e: clip_reached|clip_full|start_click, v: n8n|wp, o: p|l, after_full: bool}   -> 204, always
//   GET  /api/ev/summary  owner only (Authorization: Bearer <web session of a handle in EV_OWNERS, default waleed>)
const E = new Set(['clip_reached', 'clip_full', 'start_click']);
const V = new Set(['n8n', 'wp']);
const O = new Set(['p', 'l']);
const PER_MIN = 12;                 // per address; a visit sends 3 at most
const seen = new Map();             // address -> [window start, count]; in memory only, gone with the isolate

export function clean(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { e, v, o } = body;
  if (!E.has(e) || !V.has(v) || !O.has(o)) return null;
  if (body.after_full !== undefined && typeof body.after_full !== 'boolean') return null;
  return { e, v, o, af: body.after_full ? 1 : 0 };
}

export function limited(ip, now = Date.now()) {
  if (seen.size > 5000) seen.clear();
  const w = seen.get(ip);
  if (!w || now - w[0] > 60000) { seen.set(ip, [now, 1]); return false; }
  w[1] += 1;
  return w[1] > PER_MIN;
}

let made = false;
async function table(db) {
  if (made) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS ev (day TEXT NOT NULL, e TEXT NOT NULL, v TEXT NOT NULL, o TEXT NOT NULL, af INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, e, v, o, af))').run();
  made = true;
}

const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

export async function record(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  try {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    if (origin && origin !== url.origin) return done();                       // only this site's own pages count
    if (limited(request.headers.get('CF-Connecting-IP') || 'x')) return done();
    const text = await request.text();
    if (text.length > 200) return done();
    const ev = clean(JSON.parse(text));
    if (!ev || !env || !env.EV_DB) return done();
    await table(env.EV_DB);
    await env.EV_DB.prepare('INSERT INTO ev (day, e, v, o, af, n) VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT (day, e, v, o, af) DO UPDATE SET n = n + 1')
      .bind(new Date().toISOString().slice(0, 10), ev.e, ev.v, ev.o, ev.af).run();
  } catch { /* a counter must never break a page */ }
  return done();
}

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export async function summary(request, env) {
  if (request.method !== 'GET') return json(405, { error: 'GET only' });
  const token = ((request.headers.get('Authorization') || '').match(/^Bearer (lpw_[A-Za-z0-9_-]{20,80})$/) || [])[1];
  if (!token) return json(401, { error: 'Sign in as the owner.' });
  let handle = null;
  try {
    const r = await fetch(((env && env.LP_API) || 'https://api.logicpacks.io') + '/v1/web/me', { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'logicpacks-site/1.0' }, body: JSON.stringify({ token }), signal: AbortSignal.timeout(6000) });
    if (r.status === 200) handle = (await r.json()).handle || null;
  } catch { return json(502, { error: 'Could not check the session.' }); }
  const owners = String((env && env.EV_OWNERS) || 'waleed').split(',').map((s) => s.trim()).filter(Boolean);
  if (!handle || !owners.includes(handle)) return json(403, { error: 'Owner only.' });
  if (!env.EV_DB) return json(503, { error: 'No store is bound (EV_DB). Nothing is being counted.' });
  await table(env.EV_DB);
  const days = Math.min(90, Math.max(1, parseInt(new URL(request.url).searchParams.get('days') || '14', 10) || 14));
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
  const { results } = await env.EV_DB.prepare('SELECT day, e, v, o, af, n FROM ev WHERE day >= ? ORDER BY day DESC, v, o, e, af').bind(since).all();
  const table_ = {};
  for (const r of results || []) {
    const row = ((table_[r.day] ||= {})[r.v] ||= { clip_reached: 0, clip_full: 0, start_click: 0, start_click_after_full: 0, by_orientation: {} });
    row[r.e] += r.n;
    if (r.e === 'start_click' && r.af) row.start_click_after_full += r.n;
    const bo = (row.by_orientation[r.o] ||= { clip_reached: 0, clip_full: 0, start_click: 0 });
    bo[r.e] += r.n;
  }
  return json(200, { since, days, by_day: table_, rows: results || [] });
}
