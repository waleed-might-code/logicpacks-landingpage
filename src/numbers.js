// /numbers (trust plan T6, approved by Waleed 2026-12-06): monthly, reproducible metrics with definitions, replacing the
// self-reported headline numbers. One snapshot file per month in public/numbers/<YYYY-MM>.json; the newest is shown.
// Add a month: copy the last file, re-run each source, update values. Never round up; say what is ours.
const files = import.meta.glob('../public/numbers/*.json', { import: 'default', eager: true });
export const SNAPSHOTS = Object.entries(files)
  .map(([f, d]) => ({ file: `/numbers/${f.split('/').pop()}`, ...d }))
  .sort((a, b) => b.month.localeCompare(a.month));
export const LATEST = SNAPSHOTS[0];
export const NUMBERS_LEAD = 'Numbers we can show you how to check. Each has a definition and a source you can re-run. Updated monthly.';
