// Inline figure(s) for /learn/ai-coding-agents. Each entry: { file, after (section index or 'try'), width, height, alt, caption, svg }.
import { C, spr, sprW, sprH, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 500, cx = 400, cy = 275, r = 168, names = ['READ', 'PLAN', 'EDIT', 'RUN', 'CHECK'];
  const P = names.map((_, i) => { const a = (-90 + i * 72) * Math.PI / 180; return [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]; });
  const bw = 132, bh = 56, bot = 5, dur = 10;
  const kf = P.map((p, i) => `${i * 20}%{transform:translate(${p[0] - sprW('bot', bot) / 2}px,${p[1] - bh / 2 - sprH('bot', bot) - 4}px)}`).join('') + `100%{transform:translate(${P[0][0] - sprW('bot', bot) / 2}px,${P[0][1] - bh / 2 - sprH('bot', bot) - 4}px)}`;
  const css = `@keyframes go{${kf}}@keyframes on{0%,18%{fill:${C.amber}}20%,100%{fill:${C.raised}}}@keyframes ont{0%,18%{fill:${C.bg}}20%,100%{fill:${C.text}}}
.tok{animation:go ${dur}s cubic-bezier(.6,0,.4,1) infinite}
${names.map((_, i) => `.n${i}{animation:on ${dur}s linear ${i * 2 - dur}s infinite}.t${i}{animation:ont ${dur}s linear ${i * 2 - dur}s infinite}`).join('')}`;
  const body = kick('THE AGENT LOOP') +
    P.map((p, i) => { const n = P[(i + 1) % 5]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${n[0]}" y2="${n[1]}" stroke="${C.amberDeep}" stroke-width="4"/>`; }).join('') +
    names.map((n, i) => box(P[i][0] - bw / 2, P[i][1] - bh / 2, bw, bh, i === 0 ? C.amber : C.raised, `n${i}`) + text(P[i][0], P[i][1] + 9, n, { anchor: 'middle', size: 26, weight: 600, fill: i === 0 ? C.bg : C.text, cls: `t${i}` })).join('') +
    text(cx, cy - 2, 'until the', { anchor: 'middle', size: 24, fill: C.muted }) + text(cx, cy + 28, 'task is done', { anchor: 'middle', size: 24, fill: C.mint }) +
    `<g class="tok" style="transform:translate(${P[0][0] - sprW('bot', bot) / 2}px,${P[0][1] - bh / 2 - sprH('bot', bot) - 4}px)">${spr('bot', 0, 0, bot)}</g>`;
  return [{ file: 'fig-loop.svg', after: 0, width: W, height: H,
    alt: 'Diagram: a coding agent works in a loop. Read the files, make a plan, edit, run the app or the tests, check the result, then repeat until the task is done.',
    caption: 'The loop every coding agent runs: read, plan, edit, run, check, and again until the task is done.',
    svg: svg(W, H, 'The agent loop: read, plan, edit, run, check, repeat', css, body) }];
};
