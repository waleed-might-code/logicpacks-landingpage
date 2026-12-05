// Build-time snapshot of live GPU prices for the prerendered /gpu page and /gpu.md (the page refreshes from
// /api/gpu-prices in the browser). Keeps the previous snapshot when the provider is unreachable.
import { existsSync, writeFileSync } from 'node:fs';
import { fetchPrices } from '../functions/_gpuPrices.js';

const out = 'public/gpu-prices.json';
const d = await fetchPrices();
if (d.models.some((m) => m.available)) {
  writeFileSync(out, JSON.stringify(d, null, 1) + '\n');
  console.log(`gpu prices: ${d.models.filter((m) => m.available).length}/${d.models.length} models, ${d.updated_iso}`);
} else {
  console.log(`gpu prices: provider unreachable, keeping ${existsSync(out) ? 'the previous snapshot' : 'no snapshot'}`);
}
