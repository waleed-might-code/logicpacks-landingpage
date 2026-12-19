// Last build step: puts /measure.js (the Meta pixel, scripts/measure/measure.js) on the public pages below and on no other page.
// THE SWITCH: measure.config.json. "on": false (or no pixel id) = no page carries the tag, and /measure.js is an empty file, so a
// page still open or cached from before stops as well.
// Not on the list, on purpose: /access/*, /reviewers, /spaces/review, /u, /@handle, /j/<code>, /a/<id>, /gpu/status?id=, the
// repo pages (/<owner>/<repo>), the not-found page and the shell for packs published after a build (any address can end up there).
import { appendFileSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGES = ['index', 'grants/index', 'research/index', 'value/index', 'about', 'build', 'changelog', 'deploy', 'deploy/terms', 'docs', 'download', 'for-everyone',
  'funding', 'gpu', 'gpu/terms', 'how-it-works', 'how-we-host', 'install', 'learn', 'machines', 'machines/terms', 'numbers', 'packs', 'packs/contribute',
  'pricing', 'privacy', 'protocol', 'spaces/all', 'start', 'status', 'templates', 'terms', 'thesis', 'trust'];
const FOLDERS = /^(docs|learn|install|build)\/(?!media\/).+$|^packs\/[^/]+\/[^/_][^/]*$/;
const SERVED = { 'spaces-dir/index': '/spaces', 'spaces-dir/start': '/spaces/start' };   // served by functions/_directory.js
export const addressOf = (file) => {
  const n = file.replace(/\.html$/, '');
  if (SERVED[n]) return SERVED[n];
  return PAGES.includes(n) || FOLDERS.test(n) ? `/${n}`.replace(/\/?index$/, '') || '/' : null;
};
export const TAG = '<script src="/measure.js" defer></script>';
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

export function add(dist, cfg) {
  const on = cfg.on === true && /^\d{8,20}$/.test(cfg.pixel || '');
  const paths = [];
  if (on) for (const p of walk(dist)) {
    if (!p.endsWith('.html')) continue;
    const at = addressOf(relative(dist, p));
    if (!at) continue;
    const t = readFileSync(p, 'utf8'), i = t.lastIndexOf('</body>');
    if (i < 0) throw new Error(`measure: ${p} has no </body>`);
    writeFileSync(p, `${t.slice(0, i)}${TAG}${t.slice(i)}`);
    paths.push(at);
  }
  const missing = on ? PAGES.filter((n) => !paths.includes(addressOf(`${n}.html`))) : [];
  if (missing.length) throw new Error(`measure: pages of the list that were not built: ${missing.join(', ')}`);
  const list = paths.filter((p) => !/^\/packs\/[^/]+\/[^/]+$/.test(p)).sort();   // single packs go by their pattern
  writeFileSync(join(dist, 'measure.js'), on
    ? readFileSync('scripts/measure/measure.js', 'utf8').replace('__ID__', cfg.pixel).replace('__PATHS__', () => JSON.stringify(list))
    : '/* off */\n');
  appendFileSync(join(dist, '_headers'), '\n/measure.js\n  Content-Type: text/javascript; charset=utf-8\n  Cache-Control: public, max-age=300\n');
  const r = join(dist, '_routes.json');   // a static file: no Function runs for it
  if (existsSync(r)) { const j = JSON.parse(readFileSync(r, 'utf8')); if (!j.exclude.includes('/measure.js')) j.exclude.push('/measure.js'); if (j.exclude.length > 99) throw new Error('measure: too many routes'); writeFileSync(r, `${JSON.stringify(j, null, 1)}\n`); }
  return { on, pages: paths.length, list };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = add('dist', JSON.parse(readFileSync('measure.config.json', 'utf8')));
  console.log(r.on ? `measure: on ${r.pages} pages` : 'measure: off, no page carries it');
}
