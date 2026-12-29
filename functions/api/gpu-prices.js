import { fetchPrices, REFRESH_SECONDS } from '../_gpuPrices.js';

// GET /api/gpu-prices (and /gpu.json): live hourly GPU prices, cached at the edge for ~20 minutes.
// Only a cache miss calls the provider; visitors never do. On a provider error the last good copy is served.
// v2: credits per hour only (v1 copies held the provider's dollar prices and must never be served again)
const KEY = 'https://logicpacks.io/__cache/gpu-prices-v2';
const LAST = 'https://logicpacks.io/__cache/gpu-prices-last-v2';

export async function gpuPricesResponse(context) {
  const cache = caches.default;
  const hit = await cache.match(KEY);
  if (hit) return hit;
  let data = await fetchPrices();
  const good = data.models.some((m) => m.available);
  if (!good) {
    const last = await cache.match(LAST);
    if (last) return last;
  }
  const res = new Response(JSON.stringify(data, null, 1), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${REFRESH_SECONDS}`,
      'Access-Control-Allow-Origin': '*',
    },
  });
  if (good) {
    context.waitUntil(cache.put(KEY, res.clone()));
    const keep = new Response(res.clone().body, res);
    keep.headers.set('Cache-Control', 'public, max-age=604800');
    context.waitUntil(cache.put(LAST, keep));
  }
  return res;
}

export const onRequest = gpuPricesResponse;
