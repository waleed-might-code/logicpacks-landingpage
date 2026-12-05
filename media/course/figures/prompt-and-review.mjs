// Inline figure for /learn/prompt-and-review.
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 430, checks = ['read the diff', 'run the app', 'run the tests', 'nothing invented', 'no key in the commit'], dur = 10;
  const css = `@keyframes ck{0%,4%{opacity:.2}10%,100%{opacity:1}}
${checks.map((_, i) => `.c${i}{animation:ck ${dur}s linear ${i * 1.4 - dur + 0.01}s infinite}`).join('')}
@keyframes cm{0%,72%{opacity:.25}80%,100%{opacity:1}}.cm{animation:cm ${dur}s linear infinite}`;
  const arrow = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2 - 10}" y2="${y}" stroke="${C.amber}" stroke-width="4"/><polygon points="${x2 - 12},${y - 9} ${x2},${y} ${x2 - 12},${y + 9}" fill="${C.amber}"/>`;
  const body = kick('DONE IS A CLAIM') +
    spr('bot', 44, 150, 6) + text(80, 276, '"done"', { anchor: 'middle', size: 24, fill: C.amber }) + text(80, 308, 'is a claim', { anchor: 'middle', size: 22, fill: C.muted }) +
    arrow(132, 186, 200) +
    box(190, 70, 400, 330, C.surface) + text(216, 112, 'YOU CHECK', { size: 22, fill: C.mint, ls: 2 }) +
    checks.map((c, i) => `<g class="c${i}">${spr('check', 216, 140 + i * 50, 3)}${text(266, 160 + i * 50, c, { size: 22 })}</g>`).join('') +
    arrow(594, 648, 200) +
    `<g class="cm">${box(652, 160, 124, 80, C.raised)}${text(714, 208, 'commit', { anchor: 'middle', size: 24, fill: C.mint })}</g>`;
  return [{ file: 'fig-verify.svg', after: 1, width: W, height: H,
    alt: 'Diagram: the agent says done, which is a claim. Before the commit you check five things: read the diff, run the app, run the tests, nothing invented, and no key in the commit.',
    caption: 'Between "done" and the commit sits your review: read the diff, run the app, run the tests, look for invented things, keep keys out.',
    svg: svg(W, H, 'Done is a claim: your checks sit between the agent and the commit', css, body) }];
};
