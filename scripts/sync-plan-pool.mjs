// Build-time snapshot of the $1 plan's "up to" numbers from the registry's live plan (GET /v1/web/access/price, the same
// source as /access). Every public number then follows the prices (the GPU price moves daily); GPU minutes stay the registry's exact figure.
// Keeps the previous snapshot when the registry is unreachable or answers something odd; src/hosted.js falls back to POOL_EQ.
import { existsSync, writeFileSync } from 'node:fs';
import { poolFromLive } from '../src/planPoolLive.js';

const out = 'src/planPool.json';
let eq = null;
try {
  const r = await fetch('https://api.logicpacks.io/v1/web/access/price', { signal: AbortSignal.timeout(10000) });
  eq = r.ok ? poolFromLive(((await r.json()).items || {}).pool) : null;
} catch { eq = null; }
if (eq) {
  writeFileSync(out, JSON.stringify(eq, null, 1) + '\n');
  console.log(`plan pool: ${eq.tokens} tokens, ${eq.images} images, ${eq.video_seconds} s video, ${eq.gpu_minutes} GPU min, ${eq.compute_hours} h`);
} else {
  console.log(`plan pool: registry unreachable, keeping ${existsSync(out) ? 'the previous snapshot' : 'the built-in numbers'}`);
}
