// Inline figure for /learn/mocks. Each entry: { file, after (section index or 'try'), width, height, alt, caption, svg }.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 470, dur = 8;
  // Left: a simple mock always gives the same canned answer. Right: a stateful mock keeps what you create.
  const css = `@keyframes nw{0%,30%{opacity:.2}36%,100%{opacity:1}}
.nw{animation:nw ${dur}s linear -4s infinite}`;
  const row = (x, y, t, fill = C.raised, cls = '', tf = C.text) => `<g class="${cls}">` + box(x, y, 290, 46, fill) + text(x + 18, y + 31, t, { size: 22, fill: tf }) + '</g>';
  const body = kick('SIMPLE MOCK OR STATEFUL MOCK') +
    box(24, 76, 360, 372, C.surface) + text(48, 122, 'simple mock', { size: 26, weight: 600 }) + text(48, 154, 'same canned answer', { size: 22, fill: C.muted }) +
    text(48, 206, 'create, then list:', { size: 22, fill: C.muted }) + row(48, 226, 'demo customer') + row(48, 282, 'demo customer') +
    spr('cross', 48, 356, 4) + text(96, 380, 'yours is not there', { size: 22, fill: C.rose }) +
    box(416, 76, 360, 372, C.raised) + text(440, 122, 'stateful mock', { size: 26, weight: 600, fill: C.mint }) + text(440, 154, 'it remembers', { size: 22, fill: C.muted }) +
    text(440, 206, 'create, then list:', { size: 22, fill: C.muted }) + row(440, 226, 'demo customer', C.surface) + row(440, 282, 'demo customer', C.surface) + row(440, 338, 'Test Customer', C.amber, 'nw', C.bg) +
    spr('check', 440, 402, 4) + text(496, 424, 'it is there', { size: 22, fill: C.mint });
  return [{ file: 'fig-stateful.svg', after: 1, width: W, height: H,
    alt: 'Diagram: a simple mock returns the same canned list, so a customer you create is not in it. A stateful mock remembers: create a customer, list customers, and the new one is there.',
    caption: 'A stateful mock remembers what you create, which is enough to click through most of an app.',
    svg: svg(W, H, 'A simple mock gives the same canned answer; a stateful mock remembers what you create', css, body) }];
};
