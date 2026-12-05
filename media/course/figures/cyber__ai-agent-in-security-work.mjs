// Inline figure for /learn/cyber/ai-agent-in-security-work.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 480, dur = 8;
  const css = `@keyframes a{0%,100%{opacity:.35}6%,28%{opacity:1}34%{opacity:.35}}.a0{animation:a ${dur}s linear infinite}.a1{animation:a ${dur}s linear -5.4s infinite}.a2{animation:a ${dur}s linear -2.8s infinite}`;
  const body = kick('SCOPE FIRST, THEN YOU APPROVE') +
    box(24, 80, 300, 300, C.surface) + text(44, 122, 'scope file', { size: 24, fill: C.muted }) +
    text(44, 172, 'in scope', { size: 22, fill: C.mint }) + text(44, 202, 'the practice lab', { size: 24 }) +
    text(44, 252, 'off limits', { size: 22, fill: C.rose }) + text(44, 282, 'everything else', { size: 24 }) +
    text(44, 332, 'ask first', { size: 22, fill: C.amber }) + text(44, 362, 'anything intrusive', { size: 24 }) +
    `<g class="a0">${box(360, 110, 190, 220, C.raised)}${spr('bot', 360 + (190 - sprW('bot', 7)) / 2, 132, 7)}${text(455, 270, 'agent', { anchor: 'middle', size: 24 })}${text(455, 302, 'proposes', { anchor: 'middle', size: 22, fill: C.muted })}</g>` +
    `<g class="a1">${box(586, 110, 190, 220, C.raised)}${spr('person', 586 + (190 - sprW('person', 7)) / 2, 140, 7)}${text(681, 270, 'you', { anchor: 'middle', size: 24, fill: C.amber })}${text(681, 302, 'approve or no', { anchor: 'middle', size: 22, fill: C.muted })}</g>` +
    `<line x1="324" y1="220" x2="360" y2="220" stroke="${C.amber}" stroke-width="4"/><line x1="550" y1="220" x2="586" y2="220" stroke="${C.amber}" stroke-width="4"/>` +
    `<g class="a2">${text(24, 426, 'then check its claims against the raw output', { size: 24 })}</g>`;
  return [{ file: 'fig-scope.svg', after: 0, width: W, height: H,
    alt: 'Diagram: a scope file lists what is in scope (the practice lab), what is off limits (everything else) and what needs asking first (anything intrusive). The agent proposes a step, and you approve it or say no.',
    caption: 'Give the agent a written scope, approve anything intrusive yourself, and check its claims.',
    svg: svg(W, H, 'A scope file, an agent that proposes a step, and a person who approves or says no', css, body) }];
};
