// The made-up link-preview picture of a space or one of its packs (1200x630 PNG), used when the owner set none:
//   GET /api/og/space/<handle>          @handle, a count line, the address
//   GET /api/og/space/<handle>/<pack>   the pack's name, "by @handle", the address
// Public data only (the same registry answer the page uses). No libraries: glyphs come from functions/_ogfont.js (the site's
// own fonts, made by scripts/og-atlas.py), the PNG is written here and compressed with CompressionStream.
import { BIG, MONO } from './_ogfont.js';

const W = 1200, H = 630;
const BG = [4, 6, 12], MINT = [134, 239, 172], GREEN = [34, 197, 94], DIM = [150, 158, 172], TEXT = [234, 243, 255];

async function inflate(b64) {
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new Uint8Array(await new Response(new Response(bin).body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
let fonts = null;
async function load() {
  if (!fonts) fonts = { big: { ...BIG, px: await inflate(BIG.data) }, mono: { ...MONO, px: await inflate(MONO.data) } };
  return fonts;
}

export function width(f, text, scale = 1) {
  let w = 0;
  for (const c of text) { const g = f.g[c] || f.g['-'] || f.g[' ']; if (g) w += g[2]; }
  return w * scale;
}

// draw text with its top-left at (x, y), alpha-blended, scaled (nearest sample of the atlas; fine for downscaling a little)
function draw(img, f, text, x, y, color, scale = 1) {
  let pen = x;
  for (const c of text) {
    const g = f.g[c] || f.g['-'] || f.g[' '];
    if (!g) continue;
    const [off, gw, adv, x0] = g;
    const dw = Math.ceil(gw * scale), dh = Math.ceil(f.h * scale);
    for (let yy = 0; yy < dh; yy++) {
      const py = Math.round(y + yy);
      if (py < 0 || py >= H) continue;
      const sy = Math.min(f.h - 1, Math.floor(yy / scale));
      for (let xx = 0; xx < dw; xx++) {
        const px = Math.round(pen + x0 * scale + xx);
        if (px < 0 || px >= W) continue;
        const a = f.px[off + sy * gw + Math.min(gw - 1, Math.floor(xx / scale))];
        if (!a) continue;
        const i = (py * W + px) * 3, t = a / 255;
        img[i] = img[i] * (1 - t) + color[0] * t; img[i + 1] = img[i + 1] * (1 - t) + color[1] * t; img[i + 2] = img[i + 2] * (1 - t) + color[2] * t;
      }
    }
    pen += adv * scale;
  }
}

function rect(img, x, y, w, h, color) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) { const i = (yy * W + xx) * 3; img[i] = color[0]; img[i + 1] = color[1]; img[i + 2] = color[2]; }
}

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc(bytes) { let c = 0xffffffff; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  out.set(new TextEncoder().encode(type), 4);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc(out.subarray(4, 8 + data.length)));
  return out;
}
async function png(img) {
  const raw = new Uint8Array((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (W * 3 + 1) + 1);
  const z = new Uint8Array(await new Response(new Response(raw).body.pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const ihdr = new Uint8Array(13), dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W); dv.setUint32(4, H); ihdr[8] = 8; ihdr[9] = 2;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', z), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// big: the headline (handle or pack name), line: one mono line under it, addr: the address at the bottom
export async function card({ big, line, addr }) {
  const { big: B, mono: M } = await load();
  const img = new Uint8Array(W * H * 3);
  for (let i = 0; i < img.length; i += 3) { img[i] = BG[0]; img[i + 1] = BG[1]; img[i + 2] = BG[2]; }
  const pad = 84;
  draw(img, M, 'logicpacks', pad, 70, TEXT, 1);
  rect(img, pad, 112, 56, 4, GREEN);
  const text = String(big).toLowerCase();
  const s = Math.min(1, (W - pad * 2) / Math.max(1, width(B, text)));
  draw(img, B, text, pad - 6 * s, 300 - B.asc * s * 0.72, MINT, s);
  if (line) draw(img, M, String(line).slice(0, 60), pad, 410, DIM, 1);
  draw(img, M, String(addr).slice(0, 60), pad, H - 96, TEXT, 1);
  return png(img);
}

const HANDLE = /^\/api\/og\/space\/([a-z][a-z0-9_]{2,29})(?:\/([a-z0-9][a-z0-9-]{0,62}))?\/?$/;
export async function ogRoute(request, env) {
  const url = new URL(request.url);
  const m = url.pathname.toLowerCase().match(HANDLE);
  if (!m) return new Response('Not found', { status: 404 });
  const [, handle, pack] = m;
  const base = (env && env.LP_API) || 'https://api.logicpacks.io';
  let d = null;
  try {
    const r = await fetch(`${base}/v1/web/space/${handle}`, { headers: { Accept: 'application/json', 'User-Agent': 'logicpacks-site/1.0' }, signal: AbortSignal.timeout(5000) });
    if (r.ok) d = await r.json();
  } catch { d = null; }
  let big = '@' + handle, line = '';
  if (d) {
    const nP = (d.shelves || []).reduce((a, s) => a + s.packs.length, 0), nA = (d.apps || []).length;
    line = [nA ? `${nA} app${nA === 1 ? '' : 's'}` : '', nP ? `${nP} pack${nP === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ');
    if (pack) {
      const known = (d.apps || []).some((a) => a.pack === pack) || (d.shelves || []).some((s) => s.packs.some((p) => p.name === pack));
      if (known) { big = pack; line = 'by @' + handle; }   // a pack that is not public is never named
    }
  }
  const body = await card({ big, line, addr: `logicpacks.io/@${handle}${pack && big === pack ? '/' + pack : ''}` });
  return new Response(body, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } });
}
