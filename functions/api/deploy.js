// /api/deploy: who can deploy (Cloudflare's country for the visitor) + live backend capacity from the deploy API.
// POST {email, source?} records email requests. Homepage invites are separate from deploy and paid-tier interest.
const API = 'https://deploy.logicpacks.io';
const OPEN = new Set(['PK']);
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const real = request.cf?.country || request.headers.get('CF-IPCountry') || '';
  // ?as=PK previews the Pakistan view (view only: the real gate is the deploy API's signup).
  const country = (url.searchParams.get('as') || real).toUpperCase().slice(0, 2);
  let capacity = 'unknown';
  try {
    const r = await fetch(`${API}/v1/status`, { signal: AbortSignal.timeout(5000), headers: { 'User-Agent': 'logicpacks-site' } });
    capacity = (await r.json()).capacity || 'unknown';
  } catch {}
  return json({ country, real_country: real, deploy: OPEN.has(country), capacity });
}

export async function onRequestPost({ request }) {
  let email = '';
  let source = 'site';
  try {
    const b = await request.json();
    email = typeof b.email === 'string' ? b.email.trim() : '';
    if (b.source === 'home-invite') source = 'home-invite';
    else if (String(b.source || '').startsWith('paid')) source = 'paid-site';
  } catch {}
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return json({ error: 'A valid email is needed.' }, 400);
  try {
    const r = await fetch(`${API}/v1/waitlist`, {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'logicpacks-site' },
      body: JSON.stringify({ email, country: request.cf?.country || '', source }),
    });
    const data = await r.json();
    // The default backend message describes regional deploy availability.
    if (source === 'home-invite' && r.ok && data.ok === true) return json({ ok: true });
    return json(data, r.status);
  } catch {
    return json({ error: 'The waitlist is not reachable right now. Try again later.' }, 502);
  }
}
