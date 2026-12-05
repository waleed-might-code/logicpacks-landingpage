// Inline figure(s) for /learn/ade-vs-ide. Each entry: { file, after (section index or 'try'), width, height, alt, caption, svg }.
import { C, spr, sprW, sprH, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 470, ys = [170, 280, 390], names = ['agent/login', 'agent/dark-mode', 'agent/tests'], bot = 4;
  const css = `@keyframes run{0%{transform:translateX(0)}70%,100%{transform:translateX(330px)}}
${ys.map((_, i) => `.b${i}{animation:run 6s cubic-bezier(.4,0,.6,1) ${i * 0.5 - 6}s infinite}`).join('')}`;
  const body = kick('ONE COPY PER AGENT') +
    `<line x1="40" y1="84" x2="760" y2="84" stroke="${C.text}" stroke-width="6"/>` + text(40, 120, 'main', { size: 24 }) +
    ys.map((y, i) => `<polyline points="150,84 150,${y} 560,${y}" fill="none" stroke="${C.amber}" stroke-width="4"/>` + text(166, y - 12, names[i], { size: 22, fill: C.amber }) + `<g class="b${i}">${spr('bot', 170, y + 10, bot)}</g>`).join('') +
    `<polyline points="560,170 640,170 640,84" fill="none" stroke="${C.mint}" stroke-width="6"/>` + text(656, 162, 'approve', { size: 24, fill: C.mint }) +
    `<polyline points="560,280 600,280 600,320 420,320 420,280" fill="none" stroke="${C.amber}" stroke-width="4"/>` + text(616, 290, 'ask for fixes', { size: 22, fill: C.amber }) +
    spr('cross', 572, 378, 3) + text(610, 399, 'discard', { size: 24, fill: C.rose });
  return [{ file: 'fig-copies.svg', after: 1, width: W, height: H,
    alt: 'Diagram: three agents each work on their own branch off main (agent/login, agent/dark-mode, agent/tests). One change is approved and merged into main, one is sent back for fixes, one is discarded.',
    caption: 'Each agent gets its own copy (a git branch or worktree). You review each change: approve, ask for fixes, or discard.',
    svg: svg(W, H, 'Each agent works on its own branch; every change is reviewed before it reaches main', css, body) }];
};
