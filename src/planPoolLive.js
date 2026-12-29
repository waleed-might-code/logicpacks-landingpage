// The $1 plan's "up to" numbers from the registry's live plan (items.pool of GET /v1/web/access/price). Used at build time
// (scripts/sync-plan-pool.mjs) and on load (/pricing). Tokens round down to two figures. GPU minutes are the registry's exact
// figure (its equivalents.gpu_minutes, the same one Billing and the Rebalance dialog show), never rounded down to steps (Waleed 29 Dec).
const int = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
const two = (x) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return Math.floor(x / p) * p; };
export function tokensWords(n) {
  if (n >= 1e9) return `${+(two(n) / 1e9).toFixed(1)} billion`;
  if (n >= 1e6) return `${Math.round(two(n) / 1e6)} million`;
  return two(Math.max(n, 1)).toLocaleString('en-US');
}
export function poolFromLive(p) {
  if (!p || typeof p !== 'object') return null;
  const t = int(p.tokens), img = int(p.images), v = int(p.video_seconds), g = int(p.gpu_minutes), h = int(p.compute_hours);
  if ([t, img, v, g, h].some((x) => x === null) || t < 1e6) return null;      // something odd: keep what we had
  return { tokens: tokensWords(t), images: img, video_seconds: v, gpu_minutes: g, compute_hours: h };
}
export const poolLine = (e) => `One balance each month: up to ${e.tokens} AI tokens on Default (fewer on Smarter), or up to ${e.images} images, or up to ${e.video_seconds} seconds of video, or up to ${e.gpu_minutes} GPU minutes, or up to ${e.compute_hours} extra workspace hours. Use it on any mix of them.`;
// a snapshot file (planPool.json) that looks right: words for tokens, whole numbers for the rest
export const snapOk = (s) => !!s && /^\d[\d.,]* (million|billion)$|^[\d,]+$/.test(String(s.tokens)) && ['images', 'video_seconds', 'gpu_minutes', 'compute_hours'].every((k) => Number.isInteger(s[k]) && s[k] >= 0);
export const PRICE_URL = 'https://api.logicpacks.io/v1/web/access/price';
