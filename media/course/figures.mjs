#!/usr/bin/env node
// Inline lesson figures: small animated SVGs (CSS keyframes inside the file, so they work in <img>, cost a few KB,
// and stop for prefers-reduced-motion, where the still frame is the complete diagram).
//   node media/course/figures.mjs            -> public/learn/media/<slug>/fig-*.svg + media/course/out/figures.json
// Text is >= 24 units in an 800-wide viewBox so it stays readable at 360px.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, SPRITES, PALETTE } from './lib/theme.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

// A sprite as a <g> at (x, y) with pixel size px.
function spr(name, x, y, px, cls = '') {
  const rows = SPRITES[name]; let out = '';
  rows.forEach((row, ry) => { let i = 0; while (i < row.length) { const ch = row[i]; let w = 1; while (i + w < row.length && row[i + w] === ch) w++; if (ch !== '.' && PALETTE[ch]) out += `<rect x="${i * px}" y="${ry * px}" width="${w * px}" height="${px}" fill="${PALETTE[ch]}"/>`; i += w; } });
  return `<g class="${cls}" transform="translate(${x} ${y})" shape-rendering="crispEdges">${out}</g>`;
}
const sprW = (n, px) => Math.max(...SPRITES[n].map((r) => r.length)) * px;
const sprH = (n, px) => SPRITES[n].length * px;
// Stepped pixel-corner box.
const box = (x, y, w, h, fill, cls = '', s = 4) => `<path class="${cls}" fill="${fill}" d="M${x + 2 * s} ${y}h${w - 4 * s}v${s}h${s}v${s}h${s}v${h - 4 * s}h-${s}v${s}h-${s}v${s}h-${w - 4 * s}v-${s}h-${s}v-${s}h-${s}v-${h - 4 * s}h${s}v-${s}h${s}z"/>`;
const text = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size ?? 26}" fill="${o.fill ?? C.text}" text-anchor="${o.anchor ?? 'start'}" font-weight="${o.weight ?? 500}" class="${o.cls ?? ''}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${t}</text>`;
const svg = (w, h, title, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}" font-family="${FONT}">
<title>${title}</title>
<style>${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
<rect width="${w}" height="${h}" fill="${C.bg}"/>
${body}
</svg>
`;
const kick = (t, x = 28, y = 44) => `<text x="${x}" y="${y}" font-size="20" letter-spacing="3" fill="${C.muted}"><tspan fill="${C.amber}">[ </tspan>${t}<tspan fill="${C.amber}"> ]</tspan></text>`;

const FIGS = {};
const add = (slug, f) => (FIGS[slug] ||= []).push(f);

// ---------- lesson 1: the agent loop ----------
{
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
  fs.mkdirSync(path.join(REPO, 'public/learn/media/ai-coding-agents'), { recursive: true });
  fs.writeFileSync(path.join(REPO, 'public/learn/media/ai-coding-agents/fig-loop.svg'), svg(W, H, 'The agent loop: read, plan, edit, run, check, repeat', css, body));
  add('ai-coding-agents', { after: 0, kind: 'svg', src: 'fig-loop.svg', width: W, height: H,
    alt: 'Diagram: a coding agent works in a loop. Read the files, make a plan, edit, run the app or the tests, check the result, then repeat until the task is done.',
    caption: 'The loop every coding agent runs: read, plan, edit, run, check, and again until the task is done.' });
}

// ---------- lesson 2: one task, one agent, one isolated copy, one review ----------
{
  const W = 800, H = 470, ys = [170, 280, 390], names = ['agent/login', 'agent/dark-mode', 'agent/tests'], bot = 4;
  const css = `@keyframes run{0%{transform:translateX(0)}70%,100%{transform:translateX(330px)}}
${ys.map((_, i) => `.b${i}{animation:run 6s cubic-bezier(.4,0,.6,1) ${i * 0.5 - 6}s infinite}`).join('')}`;
  const body = kick('ONE COPY PER AGENT') +
    `<line x1="40" y1="84" x2="760" y2="84" stroke="${C.text}" stroke-width="6"/>` + text(40, 120, 'main', { size: 24 }) +
    ys.map((y, i) => `<polyline points="150,84 150,${y} 560,${y}" fill="none" stroke="${C.amber}" stroke-width="4"/>` + text(166, y - 12, names[i], { size: 22, fill: C.amber }) + `<g class="b${i}">${spr('bot', 170, y + 10, bot)}</g>`).join('') +
    `<polyline points="560,170 640,170 640,84" fill="none" stroke="${C.mint}" stroke-width="6"/>` + text(656, 162, 'approve', { size: 24, fill: C.mint }) +
    `<polyline points="560,280 600,280 600,320 420,320 420,280" fill="none" stroke="${C.amber}" stroke-width="4"/>` + text(616, 290, 'ask for fixes', { size: 22, fill: C.amber }) +
    spr('cross', 572, 378, 3) + text(610, 399, 'discard', { size: 24, fill: C.rose });
  fs.mkdirSync(path.join(REPO, 'public/learn/media/ade-vs-ide'), { recursive: true });
  fs.writeFileSync(path.join(REPO, 'public/learn/media/ade-vs-ide/fig-copies.svg'), svg(W, H, 'Each agent works on its own branch; every change is reviewed before it reaches main', css, body));
  add('ade-vs-ide', { after: 1, kind: 'svg', src: 'fig-copies.svg', width: W, height: H,
    alt: 'Diagram: three agents each work on their own branch off main (agent/login, agent/dark-mode, agent/tests). One change is approved and merged into main, one is sent back for fixes, one is discarded.',
    caption: 'Each agent gets its own copy (a git branch or worktree). You review each change: approve, ask for fixes, or discard.' });
}

fs.mkdirSync(path.join(HERE, 'out'), { recursive: true });
fs.writeFileSync(path.join(HERE, 'out/figures.json'), JSON.stringify(FIGS, null, 2) + '\n');
for (const [s, fs_] of Object.entries(FIGS)) for (const f of fs_) console.log(s, f.src, fs.statSync(path.join(REPO, 'public/learn/media', s, f.src)).size, 'bytes');
