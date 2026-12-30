// Live hourly GPU prices from the provider's public offer search (no key needed). Used by functions/api/gpu-prices.js
// (Cloudflare edge, cached ~20 min, so visitors never trigger provider calls) and by scripts/sync-gpu-prices.mjs
// (the build-time snapshot the prerendered /gpu page and /gpu.md show).
// every card a grant can use is in the table too (RTX A4000 and RTX 4060 Ti were missing: the API, CLI and GPU tab offer them)
export const MODELS = ['RTX 3060', 'RTX A4000', 'RTX 4060 Ti', 'RTX 3090', 'RTX 4090', 'RTX 5090', 'RTX A5000', 'RTX A6000', 'L40S', 'A100 PCIE', 'A100 SXM4', 'H100 PCIE', 'H100 SXM', 'H200'];
export const GRANT_GPUS = ['RTX 3060', 'RTX A4000', 'RTX 4060 Ti', 'RTX 3090', 'RTX 4090', 'RTX A6000', 'L40S'];
export const DISK_GB = 20;
export const REFRESH_SECONDS = 1200;
export const FILTER = `on-demand, 1 GPU, verified hosts, reliability >= 0.98; price incl. ${DISK_GB} GB disk`;
const BASE = 'https://console.vast.ai/api/v0/bundles/';

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
// Public outputs carry GPU credits per hour only, never the provider's dollar price (no-oversharing rule, e2e-swarm/bugs/
// r1-gpu-api-exposes-provider-cost.md). 1 GPU credit = 1/100 of the hourly rate unit the launcher bills (lp money.CREDIT_USD).
export const CREDITS_PER_USD = 100;
const c1 = (usd) => Math.round(usd * CREDITS_PER_USD * 10) / 10;
// A price row's credits per hour ('lowest' or 'median'): the *_credits_h field (this file, the launcher's /v1/gpu/prices), or a
// copy of the older shape with dollars only, converted here so no dollar figure is ever shown. null when the row has none.
export function creditsH(m, which) {
  if (m?.[`${which}_credits_h`] != null) return Number(m[`${which}_credits_h`]);
  return m?.[`${which}_usd_h`] != null ? c1(Number(m[`${which}_usd_h`])) : null;
}

export function query(gpu) {
  return {
    verified: { eq: true }, external: { eq: false }, rentable: { eq: true }, rented: { eq: false }, num_gpus: { eq: 1 },
    reliability2: { gte: 0.98 }, gpu_name: { eq: gpu }, type: 'on-demand', order: [['dph_total', 'asc']],
    allocated_storage: DISK_GB, limit: 500,
  };
}

// Card specs, not the provider's usable memory (r2-site-gpu-vram-a100-h200-wrong: L40S 45, H200 140, A100 SXM4 60 = the median of
// 40 and 80 GB offers). Each offer is snapped to the nearest real size of its card, then the most common size is shown.
export const VRAM_SPECS = {
  'RTX 3060': [12], 'RTX A4000': [16], 'RTX 4060 Ti': [8, 16], 'RTX 3090': [24], 'RTX 4090': [24], 'RTX A6000': [48], L40S: [48], 'RTX 3080': [10, 12],
  'RTX 4080': [16], 'RTX 5060 Ti': [8, 16], 'RTX 5070 Ti': [16], 'RTX 5080': [16], 'RTX 5090': [32], 'RTX A5000': [24], 'A100 PCIE': [40, 80], 'A100 SXM4': [40, 80],
  'H100 PCIE': [80], 'H100 SXM': [80], 'H100 NVL': [94], H200: [141], 'H200 NVL': [141], B200: [180],
};
export function cardVram(gpu, offers) {
  const gb = offers.map((o) => Number(o.gpu_ram || 0) / 1024).filter((x) => x > 0);
  const spec = VRAM_SPECS[gpu];
  if (!gb.length) return 0;
  if (!spec) return Math.round(median(gb));
  const n = {};
  for (const x of gb) { const v = spec.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); n[v] = (n[v] || 0) + 1; }
  return Number(Object.keys(n).sort((a, b) => n[b] - n[a] || b - a)[0]);
}

export function summarize(gpu, offers) {
  const p = offers.map((o) => Number(o.dph_total)).filter((x) => x > 0);
  if (!p.length) return { gpu, available: 0, grant_ok: GRANT_GPUS.includes(gpu) };
  return {
    gpu,
    vram_gb: cardVram(gpu, offers),
    available: p.length,
    lowest_credits_h: c1(Math.min(...p)),
    median_credits_h: c1(median(p)),
    grant_ok: GRANT_GPUS.includes(gpu),
  };
}

export async function fetchPrices(fetchImpl = fetch) {
  const rows = await Promise.all(MODELS.map(async (gpu) => {
    try {
      const r = await fetchImpl(`${BASE}?q=${encodeURIComponent(JSON.stringify(query(gpu)))}`, {
        headers: { Accept: 'application/json', 'User-Agent': 'logicpacks-gpu-prices/1' },
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) return null;
      const d = await r.json();
      return summarize(gpu, d.offers || []);
    } catch {
      return null;
    }
  }));
  const models = rows.filter(Boolean);
  const now = new Date();
  return {
    updated: Math.floor(now.getTime() / 1000),
    updated_iso: now.toISOString().replace(/\.\d+Z$/, 'Z'),
    source: 'Public offers from independent GPU cloud providers',
    unit: 'GPU credits per hour',
    filter: FILTER,
    refresh_seconds: REFRESH_SECONDS,
    complete: models.length === MODELS.length,
    models,
  };
}
