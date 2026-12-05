// Inline figure for /learn/deploy/deploy-it (diagram only, no product UI).
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 460, dur = 8;
  const css = `${[0, 1, 2].map((i) => `@keyframes n${i}{0%,${4 + i * 16}%{opacity:.25}${10 + i * 16}%,100%{opacity:1}}.n${i}{animation:n${i} ${dur}s linear infinite}`).join('')}
@keyframes u{0%,56%{opacity:.2}64%,100%{opacity:1}}.u{animation:u ${dur}s linear infinite}`;
  const need = (i, x, s, t, sub) => `<g class="n${i}">` + box(x, 76, 238, 190, C.surface) + spr(s, x + (238 - sprW(s, 6)) / 2, 96, 6) + text(x + 119, 212, t, { anchor: 'middle', size: 24 }) + text(x + 119, 244, sub, { anchor: 'middle', size: 22, fill: C.muted }) + `</g>`;
  const body = kick('WHAT A HOST NEEDS') +
    need(0, 24, 'code', 'your code', 'the project') + need(1, 281, 'rocket', 'a start line', 'on $PORT') + need(2, 538, 'key', 'keys', 'set on the app') +
    `<line x1="400" y1="266" x2="400" y2="310" stroke="${C.amber}" stroke-width="4"/>` +
    `<g class="u">` + box(200, 310, 400, 64, C.amber, '', 3) + text(400, 351, 'a public URL', { anchor: 'middle', size: 26, fill: C.bg }) + `</g>` +
    spr('cross', 24, 400, 4) + text(84, 428, 'keys never go in the code', { size: 23, fill: C.rose });
  return [{ file: 'fig-deploy.svg', after: 0, width: W, height: H,
    alt: 'Diagram: a host needs three things: your code, a start line that listens on $PORT, and keys set on the app. The result is a public URL. Keys never go in the code.',
    caption: 'A deploy is your code, a start line and keys set on the app. The result is a public URL.',
    svg: svg(W, H, 'Code, a start line and keys set on the app become a public URL', css, body) }];
};
