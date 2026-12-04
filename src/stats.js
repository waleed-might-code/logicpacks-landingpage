// Verified outcomes: pack results that ran in a sandbox and passed their checks 3 of 3.
// Read from public/outcomes-stats.json (the harvester's export, copied by
// scripts/sync-release.mjs); later from api.logicpacks.io/v1/stats. Only
// outcomes_verified is ever shown, never listing counts. No file, no number.
import { API_URL, LIVE, STAGED } from './release';

const files = import.meta.glob('../public/outcomes-stats.json', { import: 'default', eager: true });
export const STATIC_STATS = Object.values(files)[0] ?? null;

export const VERIFIED_DEFINITION = 'A verified outcome is a unique outcome at level L2 or higher: its checks passed in a sandbox, 3 of 3 runs. Variants of one outcome count once; listings do not count.';

// Verification levels. The counter counts unique outcomes (distinct outcome_id) at L2+.
export const LEVELS = [
  ['L0', 'Catalogued'],
  ['L1', 'Executed'],
  ['L2', 'Test-verified'],
  ['L3', 'Human-verified'],
  ['L4', 'Reproducible'],
];

// What every pack carries as evidence.
export const EVIDENCE = ['Inputs', 'Tools', 'Compute', 'Checks', 'Reliability runs (ok / total)', 'Measured cost', 'Compatibility'];

const num = (...vals) => {
  for (const v of vals) {
    const n = Number(v);
    if (v != null && Number.isFinite(n)) return n;
  }
  return null;
};
const pos = (n) => (n != null && n > 0 ? Math.floor(n) : null);

// Only public numbers are shown: until the registry reports at least one public-approved space, every
// count is hidden (QA 2026-12-04: /v1/stats and the harvester export still include private packs).
export function isPublicStats(stats) {
  const n = Number(stats?.public_spaces ?? stats?.headline?.public_spaces);
  return Number.isFinite(n) && n > 0;
}

// The headline: "1,000+" at 1,000 or more, else the exact live number; hidden at 0. The staged preview shows 1,000+.
export const formatVerified = (n) => (n >= 1000 ? '1,000+' : n.toLocaleString('en-US'));
export function verifiedCount(stats) {
  if (STAGED) return 1000;
  if (!isPublicStats(stats)) return null;
  return pos(num(stats?.headline?.verified_outcomes_L2plus, stats?.unique_verified_l2plus, stats?.outcomes_verified_unique, stats?.levels_unique?.L2plus, stats?.outcomes_verified));
}

// L3+ unique outcomes; shown beside the count only once nonzero.
export function humanVerifiedCount(stats) {
  if (!isPublicStats(stats)) return null;
  return pos(num(stats?.headline?.human_verified_L3plus, stats?.unique_verified_l3plus, stats?.outcomes_human_verified_unique, stats?.levels_unique?.L3plus, stats?.outcomes_human_verified));
}

// Breakdown of verified outcomes by source, as [[label, n]]: accepts
// { by_source: { mcp: 3 } } or { by_source: [{ source, outcomes_verified|verified|count }] }.
const LABELS = { mcp: 'MCP servers', apify: 'Apify', trigger: 'Trigger.dev', 'trigger.dev': 'Trigger.dev', triggerdev: 'Trigger.dev', cherry: 'Our notes', spaces: 'Our spaces' };
export function verifiedBySource(stats) {
  if (!isPublicStats(stats)) return [];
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

// Live from the registry through the same-origin proxy (functions/api/stats.js), so no CORS.
export async function fetchLiveStats(signal) {
  if (!LIVE.registry) return null;
  const res = await fetch('/api/stats', { signal, headers: { Accept: 'application/json' } });
  if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) return null;
  return res.json();
}
