import { GPU_LIVE as LIVE_FLAGS, COMPUTE_LINE, CREDIT_UNIT, DEFAULT_CREDITS, GPU_LIVE, PRICES_SNAPSHOT } from './gpu';

// The GPU section of llms.txt. Shown only once grants work end to end (GPU_LIVE.grants); until then /gpu is a
// noindex preview and llms.txt says nothing about GPU grants.
export function gpuLlmsSection() {
  if (!GPU_LIVE.grants) return '';
  const rows = (PRICES_SNAPSHOT.models || []).filter((m) => m.available)
    .map((m) => `${m.gpu} from $${m.lowest_usd_h.toFixed(2)}/h (median $${m.median_usd_h.toFixed(2)})`).join('; ');
  return `## GPUs

${COMPUTE_LINE}

- [GPU prices and grants](/gpu.md): live hourly prices from independent GPU cloud providers, provider prices as-is; JSON at [/gpu.json](/gpu.json). Snapshot ${PRICES_SNAPSHOT.updated_iso}: ${rows}.
- Bring your own provider account: \`logicpacks gpu launch --gpu 4090 --hours 1\` rents on the user's own GPU cloud account with the key in their local vault (never sent to LogicPacks); spend cap and auto-stop.
- A GPU grant needs no card, no invoice and no GPU cloud account of your own.
- GPU grant: \`logicpacks gpu grant apply --idea "..." --github <link>\` (or the form on /gpu). We aim to review within 24 hours. ${CREDIT_UNIT}; default ${DEFAULT_CREDITS} credits, about 1 hour of a mid-range GPU. Grant GPUs run on the LogicPacks sponsor account through our server and stop at zero credits or the time limit. Nobody is emailed; status at /gpu/status?id=<id> or \`logicpacks gpu grant status\`.
- The \`logicpacks gpu\` commands ${LIVE_FLAGS.cli ? 'are in the current logicpacks release' : 'ship in the next logicpacks release; the web form works today'}.
- Paying LogicPacks for GPU time is not offered. [GPU terms](/gpu/terms.md): no mining, temporary boxes, usage logs.

`;
}
