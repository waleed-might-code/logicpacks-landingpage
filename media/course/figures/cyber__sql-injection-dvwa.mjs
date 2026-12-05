// Inline figure for /learn/cyber/sql-injection-dvwa: glued query vs prepared statement. Teaching example, no payload.
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 470, dur = 8;
  const css = `@keyframes a{0%,45%{opacity:1}50%,95%{opacity:.3}100%{opacity:1}}@keyframes b{0%,45%{opacity:.3}50%,95%{opacity:1}100%{opacity:.3}}
.ga{animation:a ${dur}s linear infinite}.gb{animation:b ${dur}s linear infinite}`;
  const q = (y, slot, fill, w) => box(24, y, 752, 70, '#07090b') + text(44, y + 45, 'WHERE id =', { size: 24, fill: C.muted }) + `<rect x="204" y="${y + 14}" width="${w}" height="42" fill="${fill}"/>` + text(214, y + 44, slot, { size: 24, fill: C.bg });
  const body = kick('INPUT AS CODE, OR INPUT AS DATA') +
    `<g class="ga">${text(24, 100, 'glued into the query', { size: 26, fill: C.rose })}${q(116, 'a quote, then more SQL', C.rose, 340)}${text(24, 222, 'the input is read as SQL: every row comes back', { size: 22, fill: C.muted })}</g>` +
    `<g class="gb">${text(24, 290, 'prepared statement', { size: 26, fill: C.mint })}${q(306, '?', C.mint, 36)}${spr('lock', 262, 318, 4)}${text(322, 350, 'input sent separately', { size: 24, fill: C.text })}${text(24, 412, 'the shape is fixed: input can only be data', { size: 22, fill: C.muted })}</g>` +
    text(24, 452, 'only on training apps, or systems you may test', { size: 22, fill: C.faint });
  return [{ file: 'fig-sqli.svg', after: 0, width: W, height: H,
    alt: 'Diagram: two ways to build a database query. Glued into the query, input with a quote is read as SQL and every row comes back. With a prepared statement the query shape is fixed and the input is sent separately, so it can only be data.',
    caption: 'SQL injection is input being read as code. A prepared statement fixes the query shape, so input can only ever be data.',
    svg: svg(W, H, 'A glued query reads input as SQL; a prepared statement keeps input as data', css, body) }];
};
