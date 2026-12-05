// Inline figure for /learn/cyber/metasploit-basics.
import { C, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 480, dur = 8;
  const css = `@keyframes s{0%,100%{opacity:.35}6%,22%{opacity:1}28%{opacity:.35}}${[0, 1, 2, 3].map((i) => `.s${i}{animation:s ${dur}s linear ${-dur + i * 2}s infinite}`).join('')}`;
  const step = (i, n, t, sub, fill) => `<g class="s${i}">${box(24 + i * 192, 110, 176, 190, C.surface)}${text(44 + i * 192, 160, n, { size: 30, fill: C.faint })}${text(44 + i * 192, 214, t, { size: 26, fill })}${text(44 + i * 192, 256, sub, { size: 22, fill: C.muted })}</g>`;
  const body = kick('ONE LOOP FOR EVERY MODULE') +
    step(0, '1', 'search', 'the module', C.text) + step(1, '2', 'set', 'its options', C.text) + step(2, '3', 'run', 'one job', C.amber) + step(3, '4', 'read', 'the result', C.mint) +
    [0, 1, 2].map((i) => `<line x1="${200 + i * 192}" y1="205" x2="${216 + i * 192}" y2="205" stroke="${C.amber}" stroke-width="4"/>`).join('') +
    text(24, 366, 'scanners look and report', { size: 24, fill: C.mint }) + text(24, 404, 'exploits use one known weakness', { size: 24 }) +
    text(24, 446, 'start with scanners; results go in the database', { size: 22, fill: C.muted });
  return [{ file: 'fig-loop.svg', after: 0, width: W, height: H,
    alt: 'Diagram: every Metasploit module follows the same four steps: search for the module, set its options such as target and port, run it, and read the result.',
    caption: 'Every module works the same way: search, set options, run, read.',
    svg: svg(W, H, 'The four steps for any Metasploit module: search, set options, run, read', css, body) }];
};
