// Verified outcomes: pack results that ran in a sandbox and passed their checks 3 of 3.
// Read from public/outcomes-stats.json (the harvester's export, copied by
// scripts/sync-release.mjs); later from api.logicpacks.io/v1/stats. Only
// outcomes_verified is ever shown, never listing counts. No file, no number.
import { API_URL, LIVE } from './release';

const files = import.meta.glob('../public/outcomes-stats.json', { import: 'default', eager: true });
export const STATIC_STATS = Object.values(files)[0] ?? null;

export const VERIFIED_DEFINITION = 'A verified outcome is a pack result that ran in a sandbox and passed its checks 3 of 3 times. Listings and untested imports do not count.';

export function verifiedCount(stats) {
  const n = Number(stats?.outcomes_verified);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

// Shown only once `lp review` ships (LIVE.review); until then the site says "verified" only.
export function humanReviewedCount(stats) {
  if (!LIVE.review) return null;
  const n = Number(stats?.outcomes_human_reviewed);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

// Breakdown of verified outcomes by source, as [[label, n]]: accepts
// { by_source: { mcp: 3 } } or { by_source: [{ source, outcomes_verified|verified|count }] }.
const LABELS = { mcp: 'MCP servers', apify: 'Apify', trigger: 'Trigger.dev', 'trigger.dev': 'Trigger.dev', triggerdev: 'Trigger.dev', cherry: 'Our notes', spaces: 'Our spaces' };
export function verifiedBySource(stats) {
  const raw = stats?.by_source ?? stats?.sources;
  if (!raw) return [];
  const rows = Array.isArray(raw)
    ? raw.map((r) => [r.label ?? r.source ?? r.name, r.outcomes_verified ?? r.verified ?? r.count])
    : Object.entries(raw).map(([k, v]) => [k, typeof v === 'object' && v ? v.outcomes_verified ?? v.verified : v]);
  return rows
    .map(([k, v]) => [LABELS[String(k).toLowerCase()] ?? k, Number(v)])
    .filter(([, v]) => Number.isFinite(v) && v > 0)
    .sort((a, b) => b[1] - a[1]);
}

export async function fetchLiveStats(signal) {
  if (!LIVE.registry) return null;
  const res = await fetch(`${API_URL}/v1/stats`, { signal, headers: { Accept: 'application/json' } });
  return res.ok ? res.json() : null;
}
