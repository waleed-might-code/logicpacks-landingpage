// Inline figure for /learn/add-a-contributor. A diagram of what the lesson says (not a screenshot of the invite page).
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 450, rules = ['which keys', 'which hosts', 'how long: keys expire', 'how fast: a rate limit'], dur = 8;
  const css = `@keyframes mk{0%,22%{fill:${C.amber}}25%,100%{fill:${C.line}}}@keyframes sl{0%{transform:translateX(0);opacity:0}10%{opacity:1}60%,90%{transform:translateX(62px);opacity:1}100%{transform:translateX(62px);opacity:0}}
${rules.map((_, i) => `.m${i}{animation:mk ${dur}s linear ${i * 2 - dur}s infinite}`).join('')}
.tok{animation:sl 4s cubic-bezier(.4,0,.6,1) infinite}`;
  const arrow = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2 - 10}" y2="${y}" stroke="${C.amber}" stroke-width="4"/><polygon points="${x2 - 12},${y - 9} ${x2},${y} ${x2 - 12},${y + 9}" fill="${C.amber}"/>`;
  const body = kick('ACCESS WITH RULES') +
    spr('person', 50, 108, 6) + text(80, 216, 'you', { anchor: 'middle', size: 24 }) + text(80, 250, 'real keys', { anchor: 'middle', size: 22, fill: C.muted }) + text(80, 278, 'stay here', { anchor: 'middle', size: 22, fill: C.muted }) +
    text(170, 132, 'invite', { anchor: 'middle', size: 22, fill: C.amber }) + arrow(124, 216, 150) +
    box(220, 76, 366, 232, C.surface) +
    rules.map((r, i) => `<rect class="m${i}" x="244" y="${104 + i * 50}" width="16" height="16" fill="${C.amber}"/>` + text(274, 120 + i * 50, r, { size: 22 })).join('') +
    text(634, 132, 'scoped', { anchor: 'middle', size: 22, fill: C.amber }) + arrow(590, 678, 150) +
    `<g class="tok">${spr('block', 592, 160, 3)}</g>` +
    spr('person', 690, 108, 6) + text(720, 216, 'them', { anchor: 'middle', size: 24 }) +
    box(30, 336, 740, 92, C.raised) + text(56, 372, 'OFFBOARD', { size: 22, fill: C.amber, ls: 2 }) + text(744, 372, 'nothing to rotate', { size: 22, fill: C.mint, anchor: 'end' }) +
    text(56, 406, 'take back each key, remove them from the repo', { size: 22 });
  return [{ file: 'fig-access.svg', after: 1, width: W, height: H,
    alt: 'Diagram: you invite a contributor through a set of rules: which keys, which hosts, how long before keys expire, and how fast with a rate limit. Your real keys stay with you. To offboard, take back each key and remove them from the repo, with nothing to rotate.',
    caption: 'Access goes through your rules: which keys, which hosts, how long, how fast. Offboarding leaves nothing to rotate.',
    svg: svg(W, H, 'Invite a contributor through rules, then offboard with nothing to rotate', css, body) }];
};
