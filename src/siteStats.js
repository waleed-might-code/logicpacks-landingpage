// "By the numbers" (Waleed 2026-12-05): real usage, read from src/data/site-stats.json (not published), which
// scripts/update-stats.py writes (Cloudflare analytics for our own apps + token usage from our agents' logs).
// Rules: no file or no number, nothing shown; numbers are rounded DOWN ("k" formatting), never up; only our own apps
// (no client sites, stores, bringit or sevenarts.media); tokens are "processed by our AI agents", not served to users.
const files = import.meta.glob('./data/site-stats.json', { import: 'default', eager: true });
export const SITE_STATS = Object.values(files)[0] ?? null;
// Machine labels from scripts/update-stats.py; never "homelab" or "VPS" on the site (Waleed 2026-12-06): it is our cluster.
const machineLabel = (m) => String(m).replace(/^home\s?lab\b/i, 'Cluster').replace(/^VPS$/, 'Global compute');

const down = (n, unit) => Math.floor((n / unit) * 10) / 10;
// 999 -> "999", 37570 -> "37.5k", 2_345_678 -> "2.3M", 12_987_000_000 -> "12.9 billion". Never rounds up.
export function fmtCount(n) {
  if (!Number.isFinite(n) || n < 0) return null;
  if (n < 1e3) return String(Math.floor(n));
  if (n < 1e6) return `${down(n, 1e3)}k`;
  if (n < 1e9) return `${down(n, 1e6)}M`;
  return `${down(n, 1e9)} billion`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthYear = (iso) => (iso ? `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '');

const machinesLine = (tk) => {
  const m = (tk.machines ?? []).filter((x) => x.total_with_cache_reads > 0).map((x) => machineLabel(x.machine));
  return m.length ? `${m.length} of our machines (${m.join(', ')})` : "our lead developer's Mac";
};

export function byTheNumbers(stats = SITE_STATS) {
  if (!stats) return null;
  const cf = stats.cloudflare;
  const tk = stats.tokens;
  const items = [];
  const tokTotal = tk?.combined?.total_with_cache_reads;
  if (tokTotal > 0) {
    items.push({
      id: 'tokens',
      value: fmtCount(tokTotal),
      label: `tokens processed by our AI coding agents (Claude Code + Codex) across our machines since ${monthYear(tk.since)}`,
      note: `incl. cache reads; ${fmtCount(tk.combined.total_without_cache_reads)} without`,
    });
  }
  if (cf?.totals?.requests > 0) {
    items.push({ id: 'requests', value: fmtCount(cf.totals.requests), label: 'requests served by our apps in the last 30 days', note: `${fmtCount(cf.totals.visits)} visits` });
    items.push({ id: 'apps', value: String(cf.totals.apps), label: 'of our apps measured', note: cf.apps.map((a) => a.name).join(', ') });
  }
  if (!items.length) return null;
  const sources = [
    cf ? `Cloudflare analytics, last 30 days (${cf.window.from} to ${cf.window.to}; sampled, includes bots)` : null,
    tk ? `Claude Code and Codex usage logs on ${machinesLine(tk)} (${tk.since} to ${tk.to})` : null,
  ].filter(Boolean);
  return { items, source: `${sources.join('; ')}. Updated ${stats.updated}.` };
}

// The small stat on a "From us, with love" card, only where real data exists for that repo's live app.
export function appStat(repo, stats = SITE_STATS) {
  const a = stats?.cloudflare?.apps?.find((x) => x.repo === repo);
  if (!a || !(a.visits > 0)) return null;
  return `${fmtCount(a.visits)} visits / 30d`;
}

export function byTheNumbersMarkdown(stats = SITE_STATS) {
  const b = byTheNumbers(stats);
  if (!b) return '';
  const cf = stats.cloudflare;
  const lines = b.items.map((i) => `- ${i.value} ${i.label} (${i.note}).`);
  // The home counter ticks from the measured total at the 7-day average rate; the markdown keeps the measured number
  // and its date (home-page agent, 2026-12-05).
  const cm = stats.tokens?.combined;
  if (cm?.measured_at && cm?.rate_per_sec > 0) {
    const d = new Date(cm.measured_at);
    const day = `${d.getUTCDate()} ${d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' })} ${d.getUTCFullYear()}`;
    lines.push(`- Token counter on the home page: Measured total as of ${day}, ticking at our average rate over the last 7 days; it is an estimate between measurements. Measured total: ${fmtCount(cm.total_with_cache_reads)} tokens incl. cache reads (${cm.measured_at}).`);
  }
  if (cf?.apps?.length) lines.push(`- Per app, last 30 days: ${cf.apps.map((a) => `${a.name} ${fmtCount(a.requests)} requests, ${fmtCount(a.visits)} visits, ${a.countries} countries`).join('; ')}.`);
  const tk = stats.tokens;
  const ms = (tk?.machines ?? []).filter((x) => x.total_with_cache_reads > 0);
  if (ms.length) lines.push(`- Tokens per machine, incl. cache reads (without): ${ms.map((x) => `${machineLabel(x.machine)} ${fmtCount(x.total_with_cache_reads)} (${fmtCount(x.total_without_cache_reads)})`).join('; ')}.${tk.not_reached?.length ? ` Not counted (offline when measured): ${tk.not_reached.map(machineLabel).join(', ')}.` : ''}`);
  return `${lines.join('\n')}\n\nSource: ${b.source}`;
}

// Home "Numbers" section (Waleed 2026-12-05 motion redesign): two enlarged figures that count up, plus the daily
// requests series for the bar chart. Same data and the same round-down rule; no app count, no domain list.
// 53_226_214_888 -> "53.2B", 317_190 -> "317k" (whole thousands at this size), 830_000_000 -> "830M".
export function fmtShort(n, { kDecimals = false } = {}) {
  if (!Number.isFinite(n) || n < 0) return null;
  if (n < 1e3) return String(Math.floor(n));
  if (n < 1e6) return kDecimals && n < 1e5 ? `${down(n, 1e3)}k` : `${Math.floor(n / 1e3)}k`;
  if (n < 1e9) return n < 1e8 ? `${down(n, 1e6)}M` : `${Math.floor(n / 1e6)}M`;
  return `${down(n, 1e9)}B`;
}

export function homeNumbers(stats = SITE_STATS) {
  if (!stats) return null;
  const tk = stats.tokens;
  const cf = stats.cloudflare;
  const out = { source: '/index.md#numbers' };
  const tokTotal = tk?.combined?.total_with_cache_reads;
  if (tokTotal > 0) {
    out.tokens = {
      value: tokTotal,
      label: 'tokens built with AI',
      caveat: `incl. cache reads; Claude Code + Codex logs; since ${monthYear(tk.since)}`,
      measuredAt: tk.combined.measured_at ?? null,
      ratePerSec: tk.combined.rate_per_sec ?? 0,
    };
  }
  if (cf?.totals?.requests > 0) {
    const daily = (cf.daily ?? []).filter((d) => Number.isFinite(d.requests));
    out.requests = { value: cf.totals.requests, label: `requests, last ${cf.window?.days ?? 30} days`, daily, from: cf.window?.from, to: cf.window?.to };
  }
  return out.tokens || out.requests ? out : null;
}
