// Helpers for the inline lesson figures (animated SVG). Text >= 22 units in an 800-wide viewBox (readable at 360px).
import { C, SPRITES, PALETTE, addSprite } from './theme.mjs';
export { C, addSprite };
export const FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

// A sprite as a <g> at (x, y) with pixel size px.
export function spr(name, x, y, px, cls = '') {
  const rows = SPRITES[name]; let out = '';
  rows.forEach((row, ry) => { let i = 0; while (i < row.length) { const ch = row[i]; let w = 1; while (i + w < row.length && row[i + w] === ch) w++; if (ch !== '.' && PALETTE[ch]) out += `<rect x="${i * px}" y="${ry * px}" width="${w * px}" height="${px}" fill="${PALETTE[ch]}"/>`; i += w; } });
  return `<g class="${cls}" transform="translate(${x} ${y})" shape-rendering="crispEdges">${out}</g>`;
}
export const sprW = (n, px) => Math.max(...SPRITES[n].map((r) => r.length)) * px;
export const sprH = (n, px) => SPRITES[n].length * px;
// Stepped pixel-corner box.
export const box = (x, y, w, h, fill, cls = '', s = 4) => `<path class="${cls}" fill="${fill}" d="M${x + 2 * s} ${y}h${w - 4 * s}v${s}h${s}v${s}h${s}v${h - 4 * s}h-${s}v${s}h-${s}v${s}h-${w - 4 * s}v-${s}h-${s}v-${s}h-${s}v-${h - 4 * s}h${s}v-${s}h${s}z"/>`;
export const text = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size ?? 26}" fill="${o.fill ?? C.text}" text-anchor="${o.anchor ?? 'start'}" font-weight="${o.weight ?? 500}" class="${o.cls ?? ''}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${t}</text>`;
export const svg = (w, h, title, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}" font-family="${FONT}">
<title>${title}</title>
<style>${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
<rect width="${w}" height="${h}" fill="${C.bg}"/>
${body}
</svg>
`;
export const kick = (t, x = 28, y = 44) => `<text x="${x}" y="${y}" font-size="20" letter-spacing="3" fill="${C.muted}"><tspan fill="${C.amber}">[ </tspan>${t}<tspan fill="${C.amber}"> ]</tspan></text>`;

