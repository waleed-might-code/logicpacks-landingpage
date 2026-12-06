// /how-we-host: how the free compute is hosted, with our own telemetry (Waleed 2026-12-06: "what? pakistan? how did
// you do that?"). Every number comes from public/hosting/summary.json, which scripts/update-hosting.py writes from a
// read-only export on the server. The page never queries the homelab: no file, no page numbers. Rules: nothing is
// invented (no tariff is recorded, so no cost), gaps are shown as gaps, "Pakistan" is the only location, the newest
// hours are held back and nothing about the home itself (its own load, devices, addresses) is published.
const files = import.meta.glob('../public/hosting/summary.json', { import: 'default', eager: true });
export const HOSTING = Object.values(files)[0] ?? null;
// Real photos drop in by filename: public/hosting/photos/<slot>.webp (or .jpg). Until a file exists the slot is a frame.
const photoFiles = import.meta.glob('../public/hosting/photos/*.{webp,jpg}', { query: '?url', import: 'default', eager: true });
const photoUrl = (slot) => {
  const hit = Object.keys(photoFiles).find((k) => k.endsWith(`/${slot}.webp`) || k.endsWith(`/${slot}.jpg`));
  return hit ? `/hosting/photos/${hit.split('/').pop()}` : null;
};

export { HOSTING_URL as HOSTING_PATH, HOSTING_QUESTION } from './computeNotice';

export const PHOTO_SLOTS = [
  { slot: 'server-tower', label: 'Main server photo: coming', alt: 'The main server, a Dell PowerEdge T430 tower.' },
  { slot: 'gateway-pi', label: 'Gateway Pi photo: coming', alt: 'The Raspberry Pi gateway that stays on during a power cut.' },
  { slot: 'solar-panels', label: 'Solar panels photo: coming', alt: 'The solar panels on the roof.' },
  { slot: 'inverter-battery', label: 'Inverter and battery photo: coming', alt: 'The hybrid inverter and the battery.' },
].map((p) => ({ ...p, src: photoUrl(p.slot) }));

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
export const fmtBytes = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${Math.round(b / 1e6)} MB` : `${Math.round(b / 1e3)} kB`);
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const sum = (a) => a.reduce((x, y) => x + (y ?? 0), 0);
const r1 = (n) => Math.round(n * 10) / 10;

export const CAUSES = {
  grid_cut: 'Grid power cut',
  battery_guard: 'Grid cut, battery low: the guard shut the servers down cleanly',
  load_guard: 'Circuit near its limit: the guard shut the servers down cleanly',
  guard_false_alarm: 'Guard false alarm: it shut the servers down while the grid was up',
  monitor_dead: 'The monitoring host died: nothing was recorded, for either state',
  no_record: 'Not recorded (the monitor ran on the servers it watched)',
  down: 'Server did not answer',
};

// The table names in our telemetry database, in plain words.
const TABLES = {
  host_up: 'Server reachability (one ping a minute)',
  solar_metrics: 'Inverter: panels, battery, grid voltage',
  power_metrics: 'Inverter: one-line summary per minute',
  server_power: 'Server input power',
  net_ping: 'Internet checks from the gateway',
  net_speedtest: 'Speed tests',
  job_status: 'Background job states on the server',
};

// Everything the page shows, derived once. Returns null with no data file.
export function hostingView(h = HOSTING) {
  if (!h?.days?.n) return null;
  const d = h.days;
  const dates = Array.from({ length: d.n }, (_, i) => addDays(d.start, i));
  const u = h.uptime;

  // Month table (collapsible on the page, a table in the markdown twin).
  const months = [];
  dates.forEach((day, i) => {
    const key = day.slice(0, 7);
    let m = months[months.length - 1];
    if (!m || m.key !== key) months.push((m = { key, label: `${MONTHS[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`, days: 0, up: 0, down: 0, norec: 0, cuts: 0, gridMin: 0, solar: 0, solarDays: 0, server: 0, serverDays: 0 }));
    m.days += 1; m.up += d.up_min[i]; m.down += d.down_min[i]; m.norec += d.norecord_min[i];
    m.cuts += d.grid_cuts[i] ?? 0; m.gridMin += d.grid_out_min[i] ?? 0;
    if (d.solar_kwh[i] != null) { m.solar += d.solar_kwh[i]; m.solarDays += 1; }
    if (d.server_kwh[i] != null) { m.server += d.server_kwh[i]; m.serverDays += 1; }
  });
  const monthRows = months.map((m) => {
    const all = m.up + m.down + m.norec;
    return [m.label, `${((100 * m.up) / all).toFixed(1)}%`, `${r1(m.down / 60)} h`, `${r1(m.norec / 60)} h`, String(m.cuts), `${r1(m.gridMin / 60)} h`,
      m.solarDays ? `${Math.round(m.solar)} kWh (${m.solarDays} d)` : 'no data', m.serverDays ? `${r1(m.server)} kWh (${m.serverDays} d)` : 'not metered'];
  });

  // Days where both the panels and the server have a full day of readings.
  const both = dates.map((_, i) => i).filter((i) => d.server_hours[i] === 24 && (d.solar_cov_min[i] ?? 0) >= 1380);
  const solarBoth = sum(both.map((i) => d.solar_kwh[i]));
  const serverBoth = sum(both.map((i) => d.server_kwh[i]));
  const fullServer = dates.map((_, i) => i).filter((i) => d.server_hours[i] === 24);
  const fullSolar = dates.map((_, i) => i).filter((i) => (d.solar_cov_min[i] ?? 0) >= 1380);
  const best = fullSolar.reduce((b, i) => (d.solar_kwh[i] > (d.solar_kwh[b] ?? -1) ? i : b), fullSolar[0]);
  const socLow = d.soc_min.reduce((b, v, i) => (v != null && (b == null || v < d.soc_min[b]) ? i : b), null);
  const cutDays = d.grid_cuts.filter((c) => c > 0).length;
  const gridDays = d.grid_cuts.filter((c) => c != null).length;
  const net = dates.map((_, i) => i).filter((i) => d.net_loss_pct[i] != null);

  return {
    h, d, dates, months, monthRows,
    stamp: { from: fmtDayYear(h.from), through: fmtStamp(h.data_through), delay: h.delay_hours, generated: h.generated_at.slice(0, 10) },
    uptime: {
      ...u,
      newFrom: fmtDayYear(u.new_monitor_from),
      newHours: Math.round(u.since_new_monitor.up_hours + u.since_new_monitor.down_hours + u.since_new_monitor.norecord_hours),
      streak: u.current_streak_hours >= 48 ? `${(u.current_streak_hours / 24).toFixed(1)} days` : `${Math.round(u.current_streak_hours)} h`,
    },
    grid: { ...h.grid, cutDays, gridDays, longest: fmtDur(h.grid.longest_min), longestDay: fmtDayYear(h.grid.longest_day), from: fmtDayYear(h.grid.from) },
    solar: {
      ...h.solar,
      total: Math.round(sum(d.solar_kwh)), days: d.solar_kwh.filter((v) => v != null).length, fullDays: fullSolar.length,
      avgFull: fullSolar.length ? r1(sum(fullSolar.map((i) => d.solar_kwh[i])) / fullSolar.length) : null,
      best: best != null ? { kwh: d.solar_kwh[best], day: fmtDayYear(dates[best]) } : null,
      peakKw: h.solar.peak_w_p999 ? (h.solar.peak_w_p999 / 1000).toFixed(1) : null,
      socLow: socLow != null ? { soc: d.soc_min[socLow], day: fmtDayYear(dates[socLow]) } : null,
      both: both.length ? { days: both.length, solar: r1(solarBoth), server: r1(serverBoth), pct: Math.round((100 * serverBoth) / solarBoth), solarWins: both.filter((i) => d.solar_kwh[i] > d.server_kwh[i]).length } : null,
    },
    power: {
      ...h.server_power,
      from: fmtDayYear(h.server_power.from),
      kwhDay: fullServer.length ? r1(sum(fullServer.map((i) => d.server_kwh[i])) / fullServer.length) : null,
      fullDays: fullServer.length,
      total: r1(sum(d.server_kwh)),
    },
    internet: {
      ...h.internet,
      days: net.length,
      loss: net.length ? (sum(net.map((i) => d.net_loss_pct[i])) / net.length).toFixed(2) : null,
      downMin: sum(net.map((i) => d.net_down_min[i])),
      from: net.length ? fmtDayYear(dates[net[0]]) : null,
    },
    guard: h.guard ? {
      ...h.guard,
      batteryDays: h.guard.battery_days.length, loadDays: h.guard.load_days.length,
      lastBattery: fmtDayYear(h.guard.last_battery_day), firstFalse: fmtDayYear(h.guard.false_alarm_days[0]),
      falseIncident: h.incidents.filter((x) => x.cause === 'guard_false_alarm').map((x) => ({ day: fmtDayYear(x.start.slice(0, 10)), length: fmtDur(x.minutes) })).pop() ?? null,
    } : null,
    dataset: {
      total: fmtBytes(h.dataset.database_bytes), forecast: fmtBytes(h.dataset.forecast_bytes), used: fmtBytes(h.dataset.used_tables_bytes), other: fmtBytes(h.dataset.other_bytes),
      rows: sum(h.dataset.tables.map((t) => t.rows)),
      tables: h.dataset.tables.map((t) => [TABLES[t.table] ?? t.table, t.rows.toLocaleString('en-US'), `${fmtDay(t.from)} to ${fmtDayYear(t.to)}`, fmtBytes(t.bytes), t.on_page ? 'yes' : 'no']),
    },
    incidents: h.incidents.map((x) => ({ ...x, when: fmtStamp(x.start), length: fmtDur(x.minutes), why: CAUSES[x.cause] ?? x.cause })),
  };
}

export const HARDWARE = [
  ['Main server', 'Dell PowerEdge T430 tower: two Intel Xeon E5-2683 v3 (28 cores, 56 threads), 78 GB of memory, four 500 GB SATA SSDs in a ZFS pool. Every free machine and deployed app runs here.'],
  ['Gateway', 'Raspberry Pi 3 Model B on the battery circuit that is shed last. It holds the tunnel, watches the inverter and the server, and shuts the server down cleanly before the battery cut.'],
  ['Front door', 'A small rented VPS outside Pakistan: the ssh front door (ssh -p 2200 m.logicpacks.io), the API and the registry. It reaches the server over an encrypted WireGuard link.'],
  ['Power', 'A hybrid solar inverter with two strings of panels and a battery, shared with the home it sits in. The grid is the backup, and the grid here cuts out.'],
];

export const ISOLATION = [
  'Your machine is a sandbox under gVisor: its system calls go to a user-space kernel, not to the server\'s kernel.',
  'Its disk is its own ZFS dataset, cloned from an image in an instant. The host never writes inside it.',
  'It sits on its own network: it cannot reach our network, other machines or the server itself. Outbound is capped (about 10 Mbit/s), and mail, IRC and mining-pool ports are blocked.',
  'All free machines and apps share one fixed slice of the server (8 CPU threads and 12 GB of memory), so a busy machine cannot starve the host.',
];

export const TRAFFIC = [
  ['You', 'browser or ssh'],
  ['Edge', 'Cloudflare, or our VPS for ssh'],
  ['Tunnel', 'outbound only, from inside'],
  ['Server', 'the T430'],
  ['Sandbox', 'your machine'],
];

export const TRAFFIC_NOTES = [
  'No port is open on the home router. The server and the gateway dial out to the edge and keep that tunnel open; visitors only ever talk to the edge.',
  'When the server is off, an edge worker answers instead: app pages fall back to their last saved copy, APIs answer 503 origin_offline, and the status page keeps checking every two minutes from outside.',
];

export const SHUTDOWN_STEPS = [
  ['Grid cut', 'The inverter moves everything to the battery and the panels. The server keeps running.'],
  ['Battery at 86%', 'On two readings in a row with the grid still out, the gateway tells the server to power off cleanly: sandboxes stop, disks flush.'],
  ['Battery at 80%', 'The inverter cuts the heavy circuit. The server is already off, so nothing is lost mid-write.'],
  ['Grid back', 'The server is started again only when the grid is back (or the battery is above 90%), never on a draining battery. Machines keep their files and snapshots.'],
];

export const NOT_PUBLISHED = [
  'The home\'s own power use, the devices on its network and anything else that would show when people are in.',
  'Where it is, beyond "Pakistan". No addresses, names or provider details.',
  'The newest hours: every file here stops some hours before it was made.',
  'Minute-by-minute data. Days and hours only; incident times are rounded to the hour.',
  'A cost per kWh. No tariff is recorded in the telemetry, so we do not guess one.',
];
