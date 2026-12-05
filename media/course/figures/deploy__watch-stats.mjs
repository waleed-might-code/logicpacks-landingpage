// Inline figure for /learn/deploy/watch-stats (diagram with example values, not a product screen).
import { C, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 460, dur = 8;
  const css = `${[0, 1, 2].map((i) => `@keyframes k${i}{0%,${4 + i * 22}%{opacity:.3}${10 + i * 22}%,${24 + i * 22}%{opacity:1}${30 + i * 22}%,100%{opacity:.3}}.k${i}{animation:k${i} ${dur}s linear infinite}`).join('')}`;
  const code = (i, x, n, col, t, sub) => `<g class="k${i}">` + box(x, 76, 238, 170, C.surface) + text(x + 119, 136, n, { anchor: 'middle', size: 44, fill: col, weight: 700 }) + text(x + 119, 184, t, { anchor: 'middle', size: 24 }) + text(x + 119, 218, sub, { anchor: 'middle', size: 22, fill: C.muted }) + `</g>`;
  const hs = [16, 18, 20, 22, 24, 26, 30, 34, 40, 48, 58, 72, 92];
  const bars = hs.map((h, i) => `<rect x="${24 + i * 30}" y="${400 - h}" width="22" height="${h}" fill="${i === 6 ? C.amber : i === 11 ? C.rose : C.line}"/>`).join('');
  const body = kick('STATUS CODES AND LATENCY (EXAMPLE)') +
    code(0, 24, '2xx', C.mint, 'it worked', 'answer sent') + code(1, 281, '4xx', C.amber, 'caller error', 'wrong path') + code(2, 538, '5xx', C.rose, 'app broke', 'fix first') +
    bars + text(24, 436, 'requests, fastest to slowest', { size: 22, fill: C.muted }) +
    box(450, 300, 80, 44, C.amber, '', 3) + text(490, 331, 'p50', { anchor: 'middle', size: 22, fill: C.bg }) + text(546, 331, 'typical', { size: 23 }) +
    box(450, 360, 80, 44, C.rose, '', 3) + text(490, 391, 'p95', { anchor: 'middle', size: 22, fill: C.bg }) + text(546, 391, 'the slow tail', { size: 23 });
  return [{ file: 'fig-stats.svg', after: 0, width: W, height: H,
    alt: 'Diagram with example values: status codes sort answers into 2xx (it worked), 4xx (the caller made a mistake) and 5xx (the app broke, fix first). A row of bars shows requests from fastest to slowest, with p50 marking the typical request and p95 the slow tail.',
    caption: 'Status codes tell you what failed and whose side it was on; p50 and p95 tell you how long answers take.',
    svg: svg(W, H, 'Status codes and latency percentiles', css, body) }];
};
