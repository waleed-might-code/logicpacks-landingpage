// /gpu.md is prerendered at build time with the price snapshot of that build, while /gpu and /gpu.json refresh
// about every 20 minutes. This swaps the snapshot's "updated" time and price table for the live copy (the same
// edge-cached answer /gpu.json gives), so agents reading the markdown quote today's prices (e2e 28 Dec).
// GPU credits per hour only, never the provider's dollar price (e2e-swarm/bugs/r1-gpu-api-exposes-provider-cost.md).
import { creditsH } from './_gpuPrices.js';

const cr = (x) => (x == null ? '-' : Number(x).toFixed(1));
const when = (iso) => iso.replace('T', ' ').replace(/:\d\dZ$/, ' UTC');

export function gpuRow(m) {
  const vram = m.vram_gb ? `${m.vram_gb} GB` : '';
  return `| ${m.gpu}${vram ? ` ${vram}` : ''} | ${vram || '-'} | ${m.available ? cr(creditsH(m, 'lowest')) : '-'} | ${m.available ? cr(creditsH(m, 'median')) : '-'} | ${m.available || 'none now'} | ${m.grant_ok ? 'Yes' : ''} |`;
}

export function liveGpuMd(md, data) {
  if (!data?.updated_iso || !data.models?.some((m) => m.available)) return md;
  const lines = md.split('\n');
  const head = lines.findIndex((l) => /^\| GPU \| VRAM \|/.test(l));
  if (head < 0 || !/^\| ---/.test(lines[head + 1] || '')) return md;
  let end = head + 2;
  while (end < lines.length && lines[end].startsWith('|')) end += 1;
  lines.splice(head + 2, end - head - 2, ...data.models.map(gpuRow));
  return lines.join('\n').replace(/updated \d{4}-\d\d-\d\d \d\d:\d\d UTC/, `updated ${when(data.updated_iso)}`);
}

export async function withLiveGpu(res, ctx, prices) {
  if (res.status !== 200 || (res.headers.get('Content-Type') || '').includes('text/html')) return res;
  const body = await res.text();
  let data = null;
  try {
    data = await (await prices(ctx)).json();
  } catch { /* provider and cache both failed: the build snapshot stays */ }
  const h = new Headers(res.headers);
  h.set('Cache-Control', 'public, max-age=300');
  return new Response(liveGpuMd(body, data), { status: 200, headers: h });
}
