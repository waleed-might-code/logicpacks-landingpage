// Inline figure for /learn/deploy/build-an-api (diagram only, no product UI).
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 440, dur = 8;
  const css = `@keyframes r1{0%,6%{opacity:.25}12%,44%{opacity:1}50%,100%{opacity:.25}}
@keyframes r2{0%,50%{opacity:.25}56%,92%{opacity:1}98%,100%{opacity:.25}}
.r1{animation:r1 ${dur}s linear infinite}.r2{animation:r2 ${dur}s linear infinite}`;
  const row = (y, cls, path, ans, note) => `<g class="${cls}">` + box(24, y, 752, 110, C.surface) + box(48, y + 30, 150, 50, C.amber, '', 3) + text(123, y + 64, path, { anchor: 'middle', size: 24, fill: C.bg }) +
    text(222, y + 64, '>>', { size: 24, fill: C.amber }) + text(276, y + 50, ans, { size: 24, fill: C.mint }) + text(276, y + 86, note, { size: 22, fill: C.muted }) + `</g>`;
  const body = kick('TWO ROUTES, TWO ANSWERS') +
    row(76, 'r1', '/health', '{ "ok": true }', 'is the app alive?') +
    row(206, 'r2', '/hello', '{ "hello": "you" }', 'greets whoever asks') +
    spr('plug', 24, 344, 4) + text(96, 372, 'the app listens on the port in $PORT,', { size: 23 }) + text(96, 406, 'which the host sets', { size: 23, fill: C.muted });
  return [{ file: 'fig-routes.svg', after: 0, width: W, height: H,
    alt: 'Diagram: a small API with two routes. /health answers { "ok": true } to say the app is alive, and /hello answers { "hello": "you" } to greet whoever asks. The app listens on the port in $PORT, which the host sets.',
    caption: 'A small API: two routes that answer in JSON, listening on the port the host gives it.',
    svg: svg(W, H, 'A small API with two routes that answer in JSON', css, body) }];
};
