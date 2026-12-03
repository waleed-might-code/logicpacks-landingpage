// Same-origin read-only proxy to the registry (api.logicpacks.io), so the site can read
// it without CORS. GET only, JSON only, short cache; errors come back as 502 JSON.
export async function proxy(upstreamPath, request) {
  if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
  const url = new URL(request.url);
  try {
    const res = await fetch(`https://api.logicpacks.io${upstreamPath}${url.search}`, { headers: { Accept: 'application/json' }, cf: { cacheTtl: 60 } });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('application/json')) throw new Error(String(res.status));
    return new Response(res.body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'registry unavailable' }), { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
}
