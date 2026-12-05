// Inline figure for /learn/cyber/xss-and-auth-juice-shop: how user text ends up running in a browser. Concept only, no payload.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 450, dur = 8;
  const css = `@keyframes h1{0%,2%{transform:translateX(0);opacity:0}4%{opacity:1}22%{transform:translateX(64px);opacity:1}24%,100%{transform:translateX(64px);opacity:0}}
@keyframes h2{0%,32%{transform:translateX(0);opacity:0}34%{opacity:1}52%{transform:translateX(64px);opacity:1}54%,100%{transform:translateX(64px);opacity:0}}
@keyframes rn{0%,52%{opacity:.55}56%,90%{opacity:1}96%,100%{opacity:.55}}
.h1{animation:h1 ${dur}s linear infinite}.h2{animation:h2 ${dur}s linear infinite}.rn{animation:rn ${dur}s linear infinite}`;
  const col = (x, fill) => box(x, 80, 200, 230, fill);
  const body = kick('CROSS-SITE SCRIPTING') +
    col(24, C.surface) + spr('person', 24 + (200 - sprW('person', 8)) / 2, 104, 8) + text(124, 244, 'user text', { anchor: 'middle', size: 24 }) + text(124, 278, 'really a script', { anchor: 'middle', size: 22, fill: C.muted }) +
    col(300, C.raised) + spr('file', 300 + (200 - sprW('file', 8)) / 2, 108, 8) + text(400, 244, 'the page', { anchor: 'middle', size: 24 }) + text(400, 278, 'not cleaned', { anchor: 'middle', size: 22, fill: C.muted }) +
    `<g class="rn">${col(576, C.surface)}${spr('globe', 576 + (200 - sprW('globe', 9)) / 2, 112, 9)}${text(676, 244, 'the browser', { anchor: 'middle', size: 24, fill: C.rose })}${text(676, 278, 'runs it', { anchor: 'middle', size: 22, fill: C.rose })}</g>` +
    `<line x1="224" y1="170" x2="300" y2="170" stroke="${C.amber}" stroke-width="4"/><line x1="500" y1="170" x2="576" y2="170" stroke="${C.rose}" stroke-width="4"/>` +
    `<rect class="h1" x="224" y="162" width="16" height="16" fill="${C.amber}" style="opacity:0"/><rect class="h2" x="496" y="162" width="16" height="16" fill="${C.rose}" style="opacity:0"/>` +
    text(24, 366, 'the fix: encode user text before it goes into a page', { size: 24, fill: C.mint }) +
    text(24, 420, 'only on training apps, or systems you may test', { size: 22, fill: C.faint });
  return [{ file: 'fig-xss.svg', after: 0, width: W, height: H,
    alt: 'Diagram: cross-site scripting. Text from a user that is really a script is put into a page without being cleaned, and the browser runs it as the site\'s own code. The fix is to encode user text before it goes into a page.',
    caption: 'XSS: user text that is really a script lands in a page uncleaned, and the browser runs it. Encoding user text stops it.',
    svg: svg(W, H, 'User text goes into a page uncleaned and the browser runs it', css, body) }];
};
