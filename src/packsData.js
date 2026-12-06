// The public packs snapshot (content/packs.json, refreshed by scripts/sync-packs.mjs before every build) and the
// rules for ranking them. Live usage is read again in the browser from /api/usage; numbers are never invented.
import data from '../content/packs.json';

export const PACKS = data;

// Spec and file list per pack id: filled by the prerender (server) from content/packs-full.json; the browser fetches
// /packs/<space>/<pack>.json instead (written by the prerender).
export const FULL = {};
// A prerendered pack page embeds its own entry (scripts/prerender.mjs), so hydration sees the same spec as the server.
if (typeof document !== 'undefined') {
  try {
    const el = document.getElementById('lp-pack-full');
    if (el) { const d = JSON.parse(el.textContent); FULL[d.id] = { spec: d.spec, files: d.files }; }
  } catch { /* fall back to the fetch */ }
}

export const installCmd = (id) => `logicpacks pack use ${id}`;
export const mcpCmd = (id) => `get_pack ${id}`;

// skills.sh-style tabs. Each ranks by real counts from the registry; with no data a pack shows "new".
export const TABS = [
  { id: 'all', label: 'All time', key: 'total', note: 'Unique people per day, all time' },
  { id: 'trending', label: 'Trending (24h)', key: '24h', note: 'Unique people in the last 24 hours' },
  { id: 'hot', label: 'Hot', key: 'hot', note: 'Most growth: last 7 days against the 7 days before' },
];

export const usageOf = (usage, id) => usage?.packs?.[id] ?? null;

export function score(u, key) {
  if (!u) return 0;
  if (key === 'hot') return (u['7d'] || 0) - (u.prev_7d || 0);
  return u[key] || 0;
}

export const LEVEL_TEXT = { L0: 'Catalogued', L1: 'Executed', L2: 'Checks passed 3 of 3 runs', L3: 'Human-verified', L4: 'Reproducible' };

export function rank(packs, usage, { tab = 'all', q = '', repo = '' } = {}) {
  const key = (TABS.find((t) => t.id === tab) || TABS[0]).key;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return packs
    .filter((p) => !repo || p.repoName === repo)
    .filter((p) => {
      if (!words.length) return true;
      const hay = `${p.name} ${p.space} ${p.repoName} ${p.summary} ${p.category} ${(p.env || []).join(' ')}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    })
    .map((p) => ({ ...p, u: usageOf(usage, p.id) }))
    .sort((a, b) => score(b.u, key) - score(a.u, key) || (b.u?.total || 0) - (a.u?.total || 0) || b.level.localeCompare(a.level) || a.id.localeCompare(b.id));
}

// Last 8 weeks of daily counts -> 8 weekly buckets (oldest first), for the activity sparkline.
export function weekly(u, today = new Date()) {
  const out = Array(8).fill(0);
  for (const [day, n] of u?.daily || []) {
    const ago = Math.floor((Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - Date.parse(`${day}T00:00:00Z`)) / 86400000);
    const w = 7 - Math.floor(ago / 7);
    if (w >= 0 && w < 8) out[w] += n;
  }
  return out;
}

export const fmtCount = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
