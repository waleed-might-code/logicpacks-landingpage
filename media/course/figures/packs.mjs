// Inline figure for /learn/packs. Each entry: { file, after (section index or 'try'), width, height, alt, caption, svg }.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 500, dur = 8;
  const rows = [['scroll', 4, 'core logic and purpose', 'in plain words'], ['file', 5, 'playbooks', 'design, deploy, CI/CD, security'], ['key', 4, 'key names, never values', 'local mocks for the rest'], ['bot', 4, 'rules for the agent', 'working on the code']];
  const css = `@keyframes hi{0%,22%{fill:${C.raised}}25%,100%{fill:${C.surface}}}
${rows.map((_, i) => `.r${i}{animation:hi ${dur}s linear ${i * 2 - dur}s infinite}`).join('')}`;
  const body = kick('WHAT IS INSIDE A PACK') +
    spr('box', 40, 190, 12) + text(40 + sprW('box', 12) / 2, 350, 'a pack', { anchor: 'middle', size: 26, fill: C.amber, weight: 600 }) +
    `<line x1="212" y1="250" x2="236" y2="250" stroke="${C.amberDeep}" stroke-width="4"/>` +
    rows.map(([s, px, a, b], i) => { const y = 76 + i * 102; return box(240, y, 536, 88, i === 0 ? C.raised : C.surface, `r${i}`) + spr(s, 262 + (64 - sprW(s, px)) / 2, y + 20, px) + text(346, y + 38, a, { size: 24 }) + text(346, y + 68, b, { size: 22, fill: C.muted }); }).join('');
  return [{ file: 'fig-inside.svg', after: 0, width: W, height: H,
    alt: 'Diagram: a pack holds four things. The core logic and purpose in plain words; playbooks for design, deploy, CI/CD and security; the names of the keys (never the values) with local mocks for the rest; and rules for the agent working on the code.',
    caption: 'What a pack carries besides the code: purpose, playbooks, key names with mocks, and rules for the agent.',
    svg: svg(W, H, 'What is inside a pack: purpose, playbooks, key names with mocks, rules for the agent', css, body) }];
};
