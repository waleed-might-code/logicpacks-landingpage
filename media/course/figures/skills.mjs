// Inline figures for /learn/skills. Each entry: { file, after (section index or 'try'), width, height, alt, caption, svg }.
import { C, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  // 1. Only the description is read until a task matches; then that one skill opens in full.
  const W = 800, H = 430, names = ['commit-message', 'pdf-generation', 'release-notes', 'db-migration'], dur = 8;
  const ins = ['Read git diff', '--staged. Write a', 'summary line, then', 'why it changed.'];
  const css1 = `@keyframes hit{0%,22%{fill:${C.raised}}30%,100%{fill:${C.amber}}}@keyframes hitt{0%,22%{fill:${C.text}}30%,100%{fill:${C.bg}}}
.r0{animation:hit ${dur}s linear -6s infinite}.rt0{animation:hitt ${dur}s linear -6s infinite}
.pane{animation:pane ${dur}s linear -6s infinite}@keyframes pane{0%,30%{opacity:.25}38%,100%{opacity:1}}
${ins.map((_, i) => `.i${i}{animation:i${i} ${dur}s linear -6s infinite}@keyframes i${i}{0%,${38 + i * 6}%{opacity:0}${42 + i * 6}%,100%{opacity:1}}`).join('')}`;
  const body1 = kick('ONE LINE EACH, UNTIL A TASK MATCHES') +
    names.map((n, i) => box(28, 76 + i * 70, 336, 54, i === 0 ? C.amber : C.raised, `r${i}`) + text(46, 111 + i * 70, n, { size: 23, weight: 600, fill: i === 0 ? C.bg : C.muted, cls: `rt${i}` })).join('') +
    `<path d="M370 103h44m-14-12l14 12l-14 12" fill="none" stroke="${C.amber}" stroke-width="4"/>` +
    `<g class="pane">${box(424, 76, 348, 264, C.surface)}${text(446, 116, 'SKILL.md, in full', { size: 23, weight: 600, fill: C.amber })}` +
    ins.map((t, i) => text(446, 166 + i * 40, t, { size: 22, cls: `i${i}` })).join('') + '</g>' +
    text(28, 398, 'task: "write a commit message"', { size: 22, fill: C.mint });
  // 2. AGENTS.md vs a skill vs a Super Skill.
  const H2 = 400, rows = [['AGENTS.md', 96], ['a skill', 196], ['Super Skill', 296]];
  const css2 = `@keyframes b1{0%,20%{opacity:.15}30%,100%{opacity:1}}@keyframes b2{0%,45%{opacity:.15}55%,100%{opacity:1}}
.code{animation:b1 7s linear -5s infinite}.chk{animation:b2 7s linear -5s infinite}`;
  const blk = (x, y, w, t, fill, tf, cls = '') => `<g class="${cls}">${box(x, y, w, 60, fill)}${text(x + w / 2, y + 38, t, { size: 22, anchor: 'middle', weight: 600, fill: tf })}</g>`;
  const body2 = kick('WHAT EACH ONE CARRIES') +
    rows.map(([n, y], i) => text(28, y + 38, n, { size: 24, weight: 600, fill: i === 2 ? C.mint : i === 1 ? C.amber : C.text })).join('') +
    blk(220, 96, 190, 'house rules', C.raised, C.text) + text(428, 134, 'for one project', { size: 22, fill: C.muted }) +
    blk(220, 196, 190, 'instructions', C.raised, C.text) + text(428, 234, 'for one kind of job', { size: 22, fill: C.muted }) +
    blk(220, 296, 190, 'instructions', C.raised, C.text) + blk(422, 296, 130, '+ code', C.amber, C.bg, 'code') + blk(564, 296, 150, '+ checks', C.mint, C.bg, 'chk');
  return [
    { file: 'fig-skill-load.svg', after: 0, width: W, height: H,
      alt: 'Diagram: four installed skills, each shown as one line. The task "write a commit message" matches the commit-message skill, and only that skill opens in full to show its instructions.',
      caption: 'The agent reads one line per skill. Only the skill that matches the task opens in full.',
      svg: svg(W, H, 'Only the matching skill opens in full', css1, body1) },
    { file: 'fig-skill-vs.svg', after: 1, width: W, height: H2,
      alt: 'Diagram comparing three things. AGENTS.md carries house rules for one project. A skill carries instructions for one kind of job. A Super Skill carries instructions plus code plus checks.',
      caption: 'AGENTS.md is house rules, a skill is instructions, a Super Skill adds the code and the checks.',
      svg: svg(W, H2, 'AGENTS.md, a skill and a Super Skill compared', css2, body2) },
  ];
};
