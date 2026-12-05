// Inline figure for /learn/deploy/start-a-python-machine (diagram only, no product UI).
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 440, dur = 6;
  const css = `@keyframes go{0%,10%{transform:translateX(0);opacity:0}14%{opacity:1}60%{transform:translateX(196px);opacity:1}66%,100%{transform:translateX(196px);opacity:0}}
@keyframes ok{0%,62%{opacity:.2}70%,100%{opacity:1}}
.go{animation:go ${dur}s linear infinite}.ok{animation:ok ${dur}s linear infinite}`;
  const body = kick('SAME SETUP, FROM BUILD TO LIVE') +
    box(24, 80, 270, 250, C.raised) + spr('server', 24 + (270 - sprW('server', 7)) / 2, 104, 7) + text(159, 250, 'your machine', { anchor: 'middle', size: 26, fill: C.amber }) + text(159, 286, 'where you build', { anchor: 'middle', size: 22, fill: C.muted }) +
    box(506, 80, 270, 250, C.surface) + spr('globe', 506 + (270 - sprW('globe', 7)) / 2, 104, 7) + text(641, 250, 'live', { anchor: 'middle', size: 26, fill: C.mint }) + text(641, 286, 'where it runs', { anchor: 'middle', size: 22, fill: C.muted }) +
    `<line x1="294" y1="205" x2="506" y2="205" stroke="${C.amber}" stroke-width="4"/>` +
    `<rect class="go" x="296" y="197" width="16" height="16" fill="${C.amber}" style="opacity:0"/>` +
    text(400, 180, 'same Python', { anchor: 'middle', size: 22, fill: C.muted }) + text(400, 246, 'same tools', { anchor: 'middle', size: 22, fill: C.muted }) +
    `<g class="ok">${spr('check', 24, 362, 5)}</g>` + text(96, 392, 'what works on your machine works when you deploy', { size: 23 });
  return [{ file: 'fig-same-setup.svg', after: 0, width: W, height: H,
    alt: 'Diagram: your machine, where you build, and the live host, where the app runs, use the same Python and the same tools, so what works on your machine works when you deploy.',
    caption: 'Build on the same kind of system the app will run on, so what works there works when you deploy.',
    svg: svg(W, H, 'Your machine and the live host share the same setup', css, body) }];
};
