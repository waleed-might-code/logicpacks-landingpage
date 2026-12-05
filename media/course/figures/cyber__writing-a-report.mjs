// Inline figure for /learn/cyber/writing-a-report.
import { C, spr, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 480, dur = 9;
  const parts = [['title', 'the bug, and where'], ['severity', 'how bad, honestly'], ['summary', 'one paragraph'], ['steps', 'numbered, exact'], ['impact', 'what an attacker gains'], ['fix', 'what to change']];
  const css = `@keyframes p{0%,100%{opacity:.4}5%,14%{opacity:1}18%{opacity:.4}}${parts.map((_, i) => `.p${i}{animation:p ${dur}s linear ${-dur + i * 1.5}s infinite}`).join('')}`;
  const body = kick('SIX PARTS OF A REPORT') + box(24, 70, 752, 390, C.surface) + spr('scroll', 52, 96, 6) +
    parts.map(([a, b], i) => `<g class="p${i}">${text(180, 122 + i * 58, `${i + 1}`, { size: 26, fill: C.amber })}${text(220, 122 + i * 58, a, { size: 26 })}${text(390, 122 + i * 58, b, { size: 22, fill: C.muted })}</g>`).join('');
  return [{ file: 'fig-report.svg', after: 0, width: W, height: H,
    alt: 'Diagram: the six parts of a security report: title, severity, summary, steps to reproduce, impact, and fix.',
    caption: 'Six short parts. The steps to reproduce are what gets a bug fixed.',
    svg: svg(W, H, 'The six parts of a security report', css, body) }];
};
