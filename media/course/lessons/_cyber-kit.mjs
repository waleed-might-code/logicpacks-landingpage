// Layout helpers shared by the cyber track concept videos (lessons 1-5). Not a lesson: build.mjs never loads it directly.
// These videos are concept only: no terminal commands, no lab hostnames, no recordings, no drawn product UI.
import { SPRITES } from '../lib/theme.mjs';

export const kit = ({ C, sprite }) => {
  const sw = (n, px) => Math.max(...SPRITES[n].map((r) => r.length)) * px;
  const sh = (n, px) => SPRITES[n].length * px;
  // Title: two big lines (.l0, .l1).
  const title = (a, b, top = 190) => `<div class="abs" style="left:96px;top:${top}px"><div class="h1 l0">${a}</div><div class="h1 l1 amber" style="margin-top:18px">${b}</div></div>`;
  // Small section heading (.hd) and a faint diagram label (.dl).
  const head = (t, color = '') => `<div class="abs h3 hd ${color}" style="left:96px;top:160px">${t}</div>`;
  const label = (t) => `<div class="abs t30 faint dl" style="left:96px;top:150px;letter-spacing:.12em">${t}</div>`;
  // A framed node: sprite centred on top, a label and an optional muted sub line.
  const node = (cls, x, y, w, h, spr, px, main, sub = '', o = {}) => `<div class="frame ${o.raised ? 'raised ' : ''}${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="stitch"></div>
  <div class="abs" style="left:${(w - sw(spr, px)) / 2}px;top:${o.st ?? 46}px">${sprite(spr, px)}</div>
  <div class="abs t34 ${o.color || ''}" style="left:0;width:${w}px;top:${(o.st ?? 46) + sh(spr, px) + 26}px;text-align:center">${main}</div>
  ${sub ? `<div class="abs t30 muted ${cls}-sub" style="left:0;width:${w}px;top:${(o.st ?? 46) + sh(spr, px) + 80}px;text-align:center">${sub}</div>` : ''}
</div>`;
  // An empty frame to put rows in.
  const panel = (cls, x, y, w, h, inner, raised = false) => `<div class="frame ${raised ? 'raised ' : ''}${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="stitch"></div>${inner}</div>`;
  // Icon + text row (icon: 'check' | 'cross' | any sprite name).
  const row = (cls, x, y, icon, main, sub = '', px = 7) => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;display:flex;gap:30px;align-items:center">${sprite(icon, px)}<span class="t40">${main}${sub ? `<br/><span class="t34 muted">${sub}</span>` : ''}</span></div>`;
  // SVG layer with arrows; each path gets pathLength 1 so draw() works.
  const lines = (list) => `<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">${list.map(([cls, d, color]) => `<path class="${cls}" d="${d}" fill="none" stroke="${color}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</svg>`;
  const note = (cls, x, y, w, t, color = 'amber') => `<div class="abs t30 ${color} ${cls}" style="left:${x}px;width:${w}px;top:${y}px;text-align:center">${t}</div>`;
  // Closing scene: takeaway (.e0, .e1), an [ IN THE LAB ] block (.lab, lines .lb) and a sprite (.fin).
  const end = (a, b, lab, icon, px = 20) => `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">${a}</div>
  <div class="h2 e1 amber" style="margin-top:14px">${b}</div>
</div>
<div class="abs lab" style="left:96px;top:440px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  ${lab.map((t) => `<div class="t40 lb" style="margin-top:22px">${t}</div>`).join('')}
</div>
<div class="abs fin" style="right:120px;top:170px">${sprite(icon, px)}</div>`;
  const endJs = `inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+1.8,{}); pop('.fin',T[0]+1.8); inn('.lab',T[1],{}); inn('.lb',T[1]+0.3,{y:0,x:-20,s:1.1});`;
  return { title, head, label, node, panel, row, lines, note, end, endJs, sw, sh };
};
