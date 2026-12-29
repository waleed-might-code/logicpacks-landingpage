import { PACKS } from './packsData';
// /how-we-host: uptime only, told with our own monitoring. Host-neutral (coordinator 2026-12-24): no place, no hardware, no
// power or setup details on the page, its twin or in the page titles. Every number comes from public/hosting/summary.json,
// which scripts/update-hosting.py writes from a read-only export; the page never queries it (no file, no numbers).
const files = import.meta.glob('../public/hosting/summary.json', { import: 'default', eager: true });
export const HOSTING = Object.values(files)[0] ?? null;
export { HOSTING_URL as HOSTING_PATH, HOSTING_QUESTION } from './computeNotice';
export const HOSTING_TITLE = 'Hosted by LogicPacks.';
export const HOSTING_LEAD = 'Workspaces, apps and packs are hosted by LogicPacks. If the main server goes down, cloud servers take over. Your data is snapshotted and apps fall back to a cached copy.';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDay = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}` : '');
export const fmtDayYear = (iso) => (iso ? `${fmtDay(iso)} ${iso.slice(0, 4)}` : '');
export const fmtStamp = (s) => (s ? `${fmtDayYear(s.slice(0, 10))}${s.length > 10 ? `, ${s.slice(11, 16)}` : ''}` : '');
export const fmtDur = (min) => {
  if (min == null) return '';
  if (min < 60) return `${min} min`;
  if (min < 48 * 60) return `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`;
  return `${(min / 1440).toFixed(1)} days`;
};
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// Everything the page shows, derived once: uptime only (the data file holds nothing else). Returns null with no data file.
export function hostingView(h = HOSTING) {
  if (!h?.days?.n) return null;
  const d = h.days;
  const dates = Array.from({ length: d.n }, (_, i) => addDays(d.start, i));
  const u = h.uptime;
  return {
    h, d, dates,
    stamp: { from: fmtDayYear(h.from), through: fmtStamp(h.data_through), delay: h.delay_hours, generated: h.generated_at.slice(0, 10) },
    uptime: {
      ...u,
      newFrom: fmtDayYear(u.new_monitor_from),
      newHours: Math.round(u.since_new_monitor.up_hours + u.since_new_monitor.down_hours + u.since_new_monitor.norecord_hours),
      streak: u.current_streak_hours >= 48 ? `${(u.current_streak_hours / 24).toFixed(1)} days` : `${Math.round(u.current_streak_hours)} h`,
    },
    incidents: h.incidents.map((x) => ({ ...x, when: fmtStamp(x.start), length: fmtDur(x.minutes) })),
  };
}

// Planned stops: live 2026-12-06 (Machines agent tested). Host-neutral wording 2026-12-24.
export const PLANNED_STOP_LIVE = true;
export const PLANNED_STOP = 'Before a planned stop, running workspaces get a 6-minute warning, are saved and paused, and start again by themselves.';

// What runs on it. Each item is marked live or planned.
export const WE_HOST = [
  ['Linux workspaces', 'live', '/machines'],
  ['Sandboxes and set environments (python, node, data, ai, cyber)', 'live', '/machines#images'],
  PACKS.packs.length ? ['Packs, inside our own ecosystem', 'live', '/packs'] : ['Packs, inside our own ecosystem (coming back soon)', 'planned', null],
  ['Android workspaces', 'planned', null],
];
