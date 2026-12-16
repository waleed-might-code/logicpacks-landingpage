// The launch line-up (2026-12-17), kept honest at build time: no page, script or data file that ships may point at a shared demo
// host (*-demo.techrealm.online, shut down), or at a launcher route (?run=) outside the line-up. Runs last in `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RUNS = ['terminal', 'cyber', 'python', 'jupyter', 'excalidraw', 'opencode'];
const TEXT = /\.(html|js|mjs|css|json|md|txt|xml|svg|webmanifest)$/;
export function problems(text) {
  const out = [];
  for (const m of text.matchAll(/[a-z0-9-]+-demo\.techrealm\.online/gi)) out.push(`demo host ${m[0]}`);
  for (const m of text.matchAll(/(?:machines\.techrealm\.online|logicpacks\.io\/m)\/?\?(?:[^"'`\s<>]*?&(?:amp;)?)?run=([a-z0-9][a-z0-9:._/-]*)/gi)) if (!RUNS.includes(m[1])) out.push(`launcher route ?run=${m[1]}`);
  return out;
}
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export const scan = (dir) => walk(dir).filter((p) => TEXT.test(p)).flatMap((p) => [...new Set(problems(readFileSync(p, 'utf8')))].map((x) => `${p}: ${x}`));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dirs = (process.argv.length > 2 ? process.argv.slice(2) : ['dist']).filter(existsSync);
  const bad = dirs.flatMap(scan);
  if (bad.length || !dirs.length) { console.error(`check-lineup: ${bad.length ? `outside the line-up:\n  ${bad.join('\n  ')}` : 'nothing to scan'}`); process.exit(1); }
  console.log('check-lineup: no demo hosts, no launcher routes outside the line-up');
}
