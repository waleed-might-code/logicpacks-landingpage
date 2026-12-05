// Inline figure for /learn/share-safely. Each entry: { file, after (section index or 'try'), width, height, alt, caption, svg }.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 480, dur = 8;
  // A call dot goes teammate -> your machine -> API (amber), the answer comes back (mint). The key only shows between your machine and the API.
  const hop = (n, from, dx) => `@keyframes ${n}{0%,${from}%{transform:translateX(0);opacity:0}${from + 1}%{transform:translateX(0);opacity:1}${from + 17}%{transform:translateX(${dx}px);opacity:1}${from + 19}%,100%{transform:translateX(${dx}px);opacity:0}}`;
  const css = hop('h1', 2, 40) + hop('h2', 22, 40) + hop('h3', 50, -40) + hop('h4', 70, -40) + `
@keyframes ky{0%,20%{opacity:.25}24%,44%{opacity:1}48%,100%{opacity:.25}}
${[1, 2, 3, 4].map((i) => `.h${i}{animation:h${i} ${dur}s linear infinite}`).join('')}.ky{animation:ky ${dur}s linear -6s infinite}`;
  const col = (x, w, fill) => box(x, 90, w, 250, fill);
  const body = kick('USE THE KEY, NEVER SEE IT') +
    col(24, 210, C.surface) + spr('bot', 24 + (210 - sprW('bot', 7)) / 2, 112, 7) + text(129, 258, 'teammate', { anchor: 'middle', size: 24 }) + text(129, 290, 'placeholder', { anchor: 'middle', size: 22, fill: C.muted }) +
    col(295, 210, C.raised) + spr('lock', 295 + (210 - sprW('lock', 8)) / 2, 108, 8) + text(400, 232, 'your machine', { anchor: 'middle', size: 24, fill: C.amber }) + text(400, 264, 'vault', { anchor: 'middle', size: 22, fill: C.muted }) + spr('key', 400 - sprW('key', 4) / 2, 284, 4) +
    col(566, 210, C.surface) + spr('globe', 566 + (210 - sprW('globe', 8)) / 2, 116, 8) + text(671, 258, 'the API', { anchor: 'middle', size: 24 }) + text(671, 290, 'allowed host', { anchor: 'middle', size: 22, fill: C.muted }) +
    `<line x1="234" y1="170" x2="295" y2="170" stroke="${C.amber}" stroke-width="4"/><line x1="505" y1="170" x2="566" y2="170" stroke="${C.amber}" stroke-width="4"/>` +
    `<line x1="234" y1="214" x2="295" y2="214" stroke="${C.mint}" stroke-width="4"/><line x1="505" y1="214" x2="566" y2="214" stroke="${C.mint}" stroke-width="4"/>` +
    `<g class="ky">${spr('key', 512, 136, 3)}</g>` +
    `<rect class="h1" x="236" y="162" width="16" height="16" fill="${C.amber}" style="opacity:0"/><rect class="h2" x="507" y="162" width="16" height="16" fill="${C.amber}" style="opacity:0"/>` +
    `<rect class="h3" x="548" y="206" width="16" height="16" fill="${C.mint}" style="opacity:0"/><rect class="h4" x="277" y="206" width="16" height="16" fill="${C.mint}" style="opacity:0"/>` +
    text(24, 392, 'the key is added on your machine,', { size: 24 }) + text(24, 426, 'and scrubbed from the response', { size: 24 }) +
    text(24, 462, 'access expires, or you revoke it', { size: 22, fill: C.muted });
  return [{ file: 'fig-vault.svg', after: 2, width: W, height: H,
    alt: 'Diagram: a teammate\'s agent holds only a placeholder. Its call goes through your machine, where the key sits in a vault; your machine adds the key for an allowed host, calls the API, and scrubs the key from the response before it goes back.',
    caption: 'The key never leaves your machine: it is added there for allowed hosts and scrubbed from the response.',
    svg: svg(W, H, 'A teammate\'s call goes through your machine, which adds the key and scrubs it from the response', css, body) }];
};
