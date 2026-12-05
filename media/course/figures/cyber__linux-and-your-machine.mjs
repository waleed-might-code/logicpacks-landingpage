// Inline figure for /learn/cyber/linux-and-your-machine: the folder tree. Concept only (no commands).
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 440, dur = 8;
  const dirs = [['home', 'your files'], ['etc', 'settings'], ['var', 'logs'], ['tmp', 'scratch']];
  const css = `@keyframes on{0%{opacity:.55}3%,24%{opacity:1}27%,100%{opacity:.55}}
${dirs.map((_, i) => `.d${i}{animation:on ${dur}s linear ${-dur + i * 2}s infinite}`).join('')}`;
  const cw = 176, gap = 18, x0 = 24;
  const body = kick('ONE TREE OF FOLDERS') +
    box(340, 70, 120, 64, C.amber) + text(400, 114, '/', { anchor: 'middle', size: 36, fill: C.bg, weight: 700 }) + text(480, 112, 'the root', { size: 22, fill: C.muted }) +
    dirs.map(([d, s], i) => { const x = x0 + i * (cw + gap), cx = x + cw / 2;
      return `<path d="M400 134 V160 H${cx} V186" fill="none" stroke="${C.faint}" stroke-width="3"/>` +
        `<g class="d${i}">${box(x, 190, cw, 200, i === 0 ? C.raised : C.surface)}${spr('folder', cx - sprW('folder', 6) / 2, 214, 6)}${text(cx, 316, d, { anchor: 'middle', size: 28, fill: i === 0 ? C.amber : C.text })}${text(cx, 354, s, { anchor: 'middle', size: 22, fill: C.muted })}</g>`; }).join('') +
    text(24, 424, 'your own files live in home', { size: 22, fill: C.muted });
  return [{ file: 'fig-tree.svg', after: 0, width: W, height: H,
    alt: 'Diagram: the Linux folder tree. Everything hangs under the root. Your own files live in home, settings in etc, logs in var and scratch files in tmp.',
    caption: 'Linux keeps everything in one tree that starts at the root. Your own files live in home.',
    svg: svg(W, H, 'The Linux folder tree: root, then home, etc, var and tmp', css, body) }];
};
