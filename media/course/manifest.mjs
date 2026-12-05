#!/usr/bin/env node
// Assemble src/courseMedia.data.json from media/course/out/*.json (built videos) and out/figures.json (SVG figures).
// Also checks every referenced file exists and is under the Cloudflare Pages 25 MB cap, and prints the totals.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const OUT = path.join(HERE, 'out');
const PUB = path.join(REPO, 'public/learn/media');
const figs = fs.existsSync(path.join(OUT, 'figures.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'figures.json'), 'utf8')) : {};
const data = { lessons: {}, tracks: {} };
const order = (f) => (f.after === 'try' ? 99 : Number(f.after));
for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.json') && x !== 'figures.json').sort()) {
  const m = JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8'));
  const n = m.file;
  const video = {
    title: m.title, duration: m.duration, width: m.width, height: m.height,
    poster: n === 'lesson' ? 'poster.webp' : `${n}-poster.webp`, card: n === 'lesson' ? 'card.webp' : `${n}-card.webp`,
    webm: `${n}.webm`, mp4: `${n}.mp4`, vtt: `${n}.vtt`, bytes: m.files[`${n}.mp4`], transcript: m.transcript,
  };
  if (m.track && m.file !== 'lesson') data.tracks[m.track] = { trailer: video };
  else data.lessons[m.slug] = { video, figures: [...(figs[m.slug] || []), ...(m.figClips || [])].sort((a, b) => order(a) - order(b)) };
}
for (const [slug, list] of Object.entries(figs)) if (!data.lessons[slug]) data.lessons[slug] = { figures: list };
let total = 0; const rows = [];
const check = (key, file) => { const p = path.join(PUB, key, file); if (!fs.existsSync(p)) throw new Error(`missing ${p}`); const b = fs.statSync(p).size; if (b > 25e6) throw new Error(`${p} is over 25 MB`); total += b; return b; };
for (const [k, m] of Object.entries(data.lessons)) {
  let b = 0;
  if (m.video) for (const f of ['poster', 'card', 'webm', 'mp4', 'vtt']) b += check(k, m.video[f]);
  for (const f of m.figures || []) for (const x of ['src', 'mp4', 'webm', 'poster']) if (f[x]) b += check(k, f[x]);
  rows.push([k, b]);
}
for (const [k, m] of Object.entries(data.tracks)) { let b = 0; for (const f of ['poster', 'card', 'webm', 'mp4', 'vtt']) b += check(`_tracks/${k}`, m.trailer[f]); rows.push([`_tracks/${k}`, b]); }
fs.writeFileSync(path.join(REPO, 'src/courseMedia.data.json'), JSON.stringify(data, null, 2) + '\n');
for (const [k, b] of rows) console.log(k.padEnd(28), (b / 1e6).toFixed(2), 'MB');
console.log('TOTAL'.padEnd(28), (total / 1e6).toFixed(2), 'MB');
