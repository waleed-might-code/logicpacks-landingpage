// Inline figure for /learn/remix. A diagram of what the lesson says (not a screenshot of the Edit page).
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 450;
  const css = `@keyframes fk{0%{transform:translateX(0);opacity:0}8%{opacity:1}45%,100%{transform:translateX(104px)}90%{opacity:1}100%{opacity:0}}
@keyframes cr{0%,45%{stroke-dashoffset:1}90%,100%{stroke-dashoffset:0}}
.tok{animation:fk 6s cubic-bezier(.4,0,.6,1) infinite}.cr{stroke-dasharray:1;stroke-dashoffset:0;animation:cr 6s linear infinite}`;
  const body = kick('A REMIX') +
    box(30, 76, 300, 224, C.surface) + spr('folder', 54, 100, 6) + text(156, 138, 'original', { size: 24 }) +
    spr('lock', 60, 178, 4) + text(116, 198, "owner's keys", { size: 22 }) + text(116, 226, 'never copied', { size: 22, fill: C.rose }) +
    text(54, 278, 'check the licence', { size: 22, fill: C.muted }) +
    text(400, 132, 'fork', { anchor: 'middle', size: 24, fill: C.amber }) + `<line x1="334" y1="150" x2="456" y2="150" stroke="${C.amber}" stroke-width="4"/><polygon points="454,141 466,150 454,159" fill="${C.amber}"/>` +
    `<g class="tok">${spr('block', 338, 160, 3)}</g>` +
    box(470, 76, 300, 224, C.surface) + spr('folder', 494, 100, 6) + text(596, 138, 'your fork', { size: 24 }) +
    spr('key', 494, 182, 4) + text(572, 208, 'your own keys', { size: 22, fill: C.amber }) +
    text(494, 278, 'starts on mocks', { size: 22, fill: C.mint }) +
    `<polyline class="cr" pathLength="1" points="620,304 620,352 180,352 180,316" fill="none" stroke="${C.mint}" stroke-width="4"/><polygon points="171,318 180,304 189,318" fill="${C.mint}"/>` +
    text(400, 394, '"Remixed from" credit line', { anchor: 'middle', size: 22, fill: C.mint }) + text(400, 426, 'and its own Edit button', { anchor: 'middle', size: 22, fill: C.muted });
  return [{ file: 'fig-remix.svg', after: 2, width: W, height: H,
    alt: "Diagram: the original repo is forked into your fork. The owner's keys are never copied. Your fork starts on mocks and uses your own keys. A credit line, Remixed from, points back from your fork to the original, and your fork gets its own Edit button.",
    caption: "A remix is your own fork: the owner's keys stay behind, yours runs on mocks until you add your own keys, and a credit line points back.",
    svg: svg(W, H, 'A remix: fork the original, use your own keys, credit points back', css, body) }];
};
