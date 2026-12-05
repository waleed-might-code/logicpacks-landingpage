// Inline figure for /learn/costs. No prices or limits: only what the lesson says.
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 410, free = ['LogicPacks', 'local mocks', 'local models', 'free hosting plans'], bw = 340, lim = 250;
  const css = `@keyframes fl{0%{transform:scaleX(.08)}55%,100%{transform:scaleX(1)}}
.fl{transform-box:fill-box;transform-origin:left center;animation:fl 6s cubic-bezier(.3,0,.5,1) infinite}.f1{animation-delay:-5.4s}`;
  const bar = (y, cls) => `<rect x="410" y="${y}" width="${bw}" height="26" fill="${C.raised}"/><rect class="fl ${cls}" x="410" y="${y}" width="${lim}" height="26" fill="${C.amber}"/><rect x="${410 + lim}" y="${y - 8}" width="5" height="42" fill="${C.rose}"/>`;
  const body = kick('WHERE THE MONEY GOES') +
    box(24, 70, 340, 316, C.surface) + text(48, 114, 'free to start', { size: 24, fill: C.mint }) +
    free.map((f, i) => spr('check', 48, 146 + i * 54, 3) + text(98, 166 + i * 54, f, { size: 22 })).join('') +
    text(410, 114, 'watch these two', { size: 24, fill: C.amber }) +
    spr('coin', 410, 136, 4) + text(456, 160, 'model use', { size: 22 }) + bar(182, 'f0') +
    spr('coin', 410, 232, 4) + text(456, 256, 'paid APIs', { size: 22 }) + bar(278, 'f1') +
    text(750, 346, 'your spending limit', { size: 22, fill: C.rose, anchor: 'end' }) + text(750, 378, 'set in every dashboard', { size: 22, fill: C.muted, anchor: 'end' });
  return [{ file: 'fig-costs.svg', after: 2, width: W, height: H,
    alt: 'Diagram: on the left, things that are free to start: LogicPacks, local mocks, local models and free hosting plans. On the right, the two costs to watch, model use and paid APIs, each as a bar that stops at your spending limit, set in every provider dashboard.',
    caption: 'Most of the learning is free. Watch the two meters that cost money, model use and paid APIs, and put a spending limit on each.',
    svg: svg(W, H, 'Free to start, and the two costs to watch: model use and paid APIs', css, body) }];
};
