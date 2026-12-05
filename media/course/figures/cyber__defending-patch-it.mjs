// Inline figure for /learn/cyber/defending-patch-it.
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 480;
  const css = `@keyframes b{0%,100%{opacity:1}50%{opacity:.45}}.bl{animation:b 3s linear infinite}`;
  const blk = (x, y, w, fill, t, fg, cls = '') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="50" fill="${fill}"/>${text(x + w / 2, y + 33, t, { anchor: 'middle', size: 22, fill: fg })}`;
  const body = kick('GLUED IN, OR SENT SEPARATELY') +
    box(24, 70, 364, 390, C.surface) + text(44, 112, 'the bug', { size: 26, fill: C.rose }) +
    blk(44, 140, 170, C.raised, 'query text', C.text) + blk(214, 140, 154, C.rose, 'user input', C.bg, 'bl') +
    text(44, 240, 'one string:', { size: 22, fill: C.muted }) + text(44, 272, 'input can change', { size: 22 }) + text(44, 302, 'what the query does', { size: 22 }) + spr('cross', 44, 340, 6) +
    box(412, 70, 364, 390, C.surface) + text(432, 112, 'the fix', { size: 26, fill: C.mint }) +
    blk(432, 140, 230, C.raised, 'query text', C.text) + blk(662, 140, 50, C.amber, '?', C.bg) + blk(432, 206, 154, C.sky, 'user input', C.bg) +
    text(432, 300, 'sent separately:', { size: 22, fill: C.muted }) + text(432, 332, 'input stays data', { size: 22 }) + spr('check', 432, 364, 5);
  return [{ file: 'fig-prepared.svg', after: 0, width: W, height: H,
    alt: 'Diagram: on the left, user input is glued into the query text, so the database sees one string and the input can change the query. On the right, a prepared statement sends the query with a placeholder and the input separately, so the input stays data.',
    caption: 'Injection comes from gluing input into the query. A prepared statement sends the value separately.',
    svg: svg(W, H, 'Input glued into a query versus a prepared statement that sends the value separately', css, body) }];
};
