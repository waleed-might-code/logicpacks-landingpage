#!/usr/bin/env node
// Inline lesson figures: small animated SVGs (CSS keyframes inside the file, so they work in <img>, cost a few KB,
// and stop for prefers-reduced-motion, where the still frame is the complete diagram).
//   node media/course/figures.mjs  -> public/learn/media/<slug>/fig-*.svg + media/course/out/figures.json
// One module per lesson in media/course/figures/<slug>.mjs (for another track: figures/<track>__<slug>.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const FIGS = {};
for (const f of fs.readdirSync(path.join(HERE, 'figures')).filter((x) => x.endsWith('.mjs')).sort()) {
  const key = f.replace(/\.mjs$/, '').replace('__', '/');
  const list = (await import(pathToFileURL(path.join(HERE, 'figures', f)).href)).default();
  const dir = path.join(REPO, 'public/learn/media', key);
  fs.mkdirSync(dir, { recursive: true });
  FIGS[key] = list.map(({ file, svg, ...m }) => { fs.writeFileSync(path.join(dir, file), svg); console.log(key, file, Buffer.byteLength(svg), 'bytes'); return { kind: 'svg', src: file, ...m }; });
}
fs.mkdirSync(path.join(HERE, 'out'), { recursive: true });
fs.writeFileSync(path.join(HERE, 'out/figures.json'), JSON.stringify(FIGS, null, 2) + '\n');
