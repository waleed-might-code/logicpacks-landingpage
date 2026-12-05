// Inline figure for /learn/cyber/web-basics-and-proxy: the proxy sits between browser and server. Concept only.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 440, dur = 8;
  const css = `@keyframes h1{0%,2%{transform:translateX(0);opacity:0}4%{opacity:1}22%{transform:translateX(64px);opacity:1}24%,100%{transform:translateX(64px);opacity:0}}
@keyframes h2{0%,52%{transform:translateX(0);opacity:0}54%{opacity:1}72%{transform:translateX(64px);opacity:1}74%,100%{transform:translateX(64px);opacity:0}}
@keyframes pz{0%,22%{opacity:.35}26%,50%{opacity:1}54%,100%{opacity:.35}}
.h1{animation:h1 ${dur}s linear infinite}.h2{animation:h2 ${dur}s linear infinite}.pz{animation:pz ${dur}s linear -6s infinite}`;
  const col = (x, fill) => box(x, 80, 200, 230, fill);
  const body = kick('AN INTERCEPTING PROXY') +
    col(24, C.surface) + spr('person', 24 + (200 - sprW('person', 8)) / 2, 104, 8) + text(124, 244, 'browser', { anchor: 'middle', size: 24 }) +
    col(300, C.raised) + spr('code', 300 + (200 - sprW('code', 7)) / 2, 112, 7) + text(400, 244, 'proxy', { anchor: 'middle', size: 24, fill: C.amber }) + text(400, 278, 'your machine', { anchor: 'middle', size: 22, fill: C.muted }) +
    col(576, C.surface) + spr('server', 576 + (200 - sprW('server', 7)) / 2, 108, 7) + text(676, 244, 'server', { anchor: 'middle', size: 24 }) +
    `<line x1="224" y1="170" x2="300" y2="170" stroke="${C.amber}" stroke-width="4"/><line x1="500" y1="170" x2="576" y2="170" stroke="${C.amber}" stroke-width="4"/>` +
    `<rect class="h1" x="224" y="162" width="16" height="16" fill="${C.amber}" style="opacity:0"/><rect class="h2" x="496" y="162" width="16" height="16" fill="${C.amber}" style="opacity:0"/>` +
    `<g class="pz">${text(400, 356, 'read · pause · change · send again', { anchor: 'middle', size: 24, fill: C.amber })}</g>` +
    text(24, 412, 'so the server must check everything itself', { size: 22, fill: C.muted });
  return [{ file: 'fig-proxy.svg', after: 0, width: W, height: H,
    alt: 'Diagram: an intercepting proxy on your machine sits between your browser and the server. Each request stops at the proxy, where you can read it, pause it, change it and send it again.',
    caption: 'Every request stops at the proxy first, so anything the browser sends can be read and changed. The server has to check it all.',
    svg: svg(W, H, 'A request goes from the browser through the proxy to the server', css, body) }];
};
