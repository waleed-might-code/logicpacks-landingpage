// Inline figure for /learn/put-it-live. A generic diagram ("your host"), not the output or UI of any tool.
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 420;
  const css = `@keyframes bd{0%{transform:translateX(0);opacity:0}8%{opacity:1}45%,88%{transform:translateX(52px);opacity:1}100%{transform:translateX(52px);opacity:0}}
@keyframes kp{0%,55%,100%{opacity:1}65%{opacity:.35}75%{opacity:1}85%{opacity:.35}}
.tok{animation:bd 5s cubic-bezier(.4,0,.6,1) infinite}.kp{animation:kp 5s linear infinite}`;
  const arrow = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2 - 10}" y2="${y}" stroke="${C.amber}" stroke-width="4"/><polygon points="${x2 - 12},${y - 9} ${x2},${y} ${x2 - 12},${y + 9}" fill="${C.amber}"/>`;
  const body = kick('PUTTING IT LIVE') +
    box(24, 76, 210, 232, C.surface) + spr('code', 89, 100, 5) + text(129, 196, 'your code', { anchor: 'middle', size: 24 }) +
    text(129, 242, 'no keys here', { anchor: 'middle', size: 22, fill: C.mint }) + text(129, 276, '.env ignored', { anchor: 'middle', size: 22, fill: C.muted }) +
    text(279, 150, 'build', { anchor: 'middle', size: 22, fill: C.amber }) + arrow(238, 320, 168) + `<g class="tok">${spr('block', 240, 180, 3)}</g>` +
    box(324, 76, 270, 232, C.surface) + spr('server', 344, 96, 5) + text(432, 138, 'your host', { size: 24 }) +
    box(340, 182, 238, 108, C.raised) + text(356, 216, 'env variables', { size: 22, fill: C.muted }) + `<g class="kp">${spr('key', 356, 236, 4)}</g>` + text(434, 264, 'live keys', { size: 22, fill: C.amber }) +
    text(641, 150, 'live', { anchor: 'middle', size: 22, fill: C.amber }) + arrow(598, 684, 168) +
    spr('globe', 692, 132, 8) + text(732, 240, 'users', { anchor: 'middle', size: 24 }) +
    text(400, 356, 'live keys are yours, set on the host', { anchor: 'middle', size: 22 }) + text(400, 390, 'never in the code', { anchor: 'middle', size: 22, fill: C.mint });
  return [{ file: 'fig-live.svg', after: 2, width: W, height: H,
    alt: 'Diagram: your code holds no keys and keeps .env ignored. It is built and sent to your host. On the host, live keys are set as environment variables. The host serves the app to users. Live keys are yours and set on the host, never in the code.',
    caption: 'Putting it live: the code is built and sent to your host, and your live keys are set there as environment variables, never in the code.',
    svg: svg(W, H, 'Putting it live: build to your host, live keys set on the host', css, body) }];
};
