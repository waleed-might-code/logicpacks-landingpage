// Theme for the course media: the home page's pixel/developer look (tokens from src/index.css --px-* on
// redesign-immersive, 2026-12-05). Sprites are the same letter grids as src/components/Pixel.jsx.
export const C = {
  bg: '#0b0d10', surface: '#12151a', raised: '#1a1e25', line: '#2a2f38',
  text: '#ece8df', muted: '#9a978f', faint: '#5e636c',
  amber: '#efb548', amberDeep: '#a8742a', mint: '#7ed9a8', sky: '#8ab8ff', rose: '#f08a7e',
};
export const PALETTE = { k: '#0B0D10', c: '#ECE8DF', a: '#EFB548', d: '#A8742A', m: '#7ED9A8', s: '#8AB8FF', g: '#5E636C', l: '#2A2F38', r: '#F08A7E' };
export const SPRITES = {
  bot: ['.....a......', '.....k......', '..kkkkkkkk..', '.kcccccccck.', '.kckkkkkkck.', '.kckmkkmkck.', '.kckkkkkkck.', '.kcccccccck.', '..kkkkkkkk..', '.kkaaaaaakk.', 'kc.kaddak.ck', '...kaaaak...', '...kk..kk...', '...kk..kk...'],
  key: ['..kkkk..........', '.kaaaak.........', 'kaakkaak........', 'kak..kakkkkkkkk.', 'kak..kaaaaaaaaak', 'kaakkaakkkakkak.', '.kaaaak...kk.k..', '..kkkk..........'],
  code: ['...kk......kk...', '..kak......kak..', '..ka........ak..', '..ka........ak..', '.kak........kak.', 'kak....mm....kak', '.kak........kak.', '..ka........ak..', '..ka........ak..', '..kak......kak..', '...kk......kk...'],
  scroll: ['.kkkkkkkkkkk..', 'kccccccccccck.', 'kckkkkkkkkcck.', '.kcccccccccck.', '.kcggggggccck.', '.kcccccccccck.', '.kcgggggggcck.', '.kcccccccccck.', '.kcggggcccack.', '.kccccccccaak.', 'kckkkkkkkkkcck', 'kcccccccccccck', '.kkkkkkkkkkkk.'],
  chip: ['..k.k.k.k.k...', '.kkkkkkkkkkk..', 'kklllllllllkk.', '.klaaaaaaalk..', 'kkladdddaalkk.', '.klaadmdaalk..', 'kkladdddaalkk.', '.klaaaaaaalk..', 'kklllllllllkk.', '.kkkkkkkkkkk..', '..k.k.k.k.k...'],
  server: ['kkkkkkkkkkkkkk', 'klllllllllllgk', 'klmkgggggggglk', 'klllllllllllgk', 'kkkkkkkkkkkkkk', 'klllllllllllgk', 'klakgggggggglk', 'klllllllllllgk', 'kkkkkkkkkkkkkk', 'klllllllllllgk', 'klmkgggggggglk', 'klllllllllllgk', 'kkkkkkkkkkkkkk'],
  gpu: ['kkkkkkkkkkkkkkkk', 'klllllllllllllsk', 'kl.kkkk..kkkk.lk', 'kl.kssk..kssk.lk', 'kl.kssk..kssk.lk', 'kl.kkkk..kkkk.lk', 'klllllllllllllsk', 'kkkkkkkkkkkkkkkk', '..kakakakakak...'],
  box: ['.kkkkkkkkkkkk.', 'kaaaaaaaaaaaak', 'kddddddddddddk', '.kkkkkkkkkkkk.', '.kaaaaaaaaaak.', '.kaaaaccaaaak.', '.kaaaaccaaaak.', '.kaaaaaaaaaak.', '.kddddddddddk.', '.kkkkkkkkkkkk.'],
  block: ['kkkkkkkk', 'kaaaaaak', 'kaccaaak', 'kaaaaaak', 'kddddddk', 'kkkkkkkk'],
  // Course-only sprites (drawn for the lessons, same grid and palette).
  person: ['...kkkk...', '..kcccck..', '..kckkck..', '..kcccck..', '...kkkk...', '.kkssssk k'.replace(' ', 'k'), 'kskssssksk', 'kskssssksk', '.kkssssk k'.replace(' ', 'k'), '..kskksk..', '..kskksk..', '..kkkkkk..'],
  chat: ['.kkkkkkkkkkkk.', 'kcccccccccccck', 'kcggggggggccck', 'kcccccccccccck', 'kcgggggggccccK'.toLowerCase(), 'kcccccccccccck', '.kkkkckkkkkkk.', '....kck.......', '....kk........'],
  folder: ['.kkkkk........', 'kaaaaakkkkkkk.', 'kaaaaaaaaaaaak', 'kddddddddddddk', 'kaaaaaaaaaaaak', 'kaaaaaaaaaaaak', 'kaaaaaaaaaaaak', 'kaaaaaaaaaaaak', '.kkkkkkkkkkkk.'],
  file: ['kkkkkkkk..', 'kccccckck.', 'kccccckkk.', 'kcccccccck', 'kcggggggck', 'kcccccccck', 'kcgggggcck', 'kcccccccck', 'kcggggggck', 'kcccccccck', 'kkkkkkkkkk'],
  check: ['.........mm', '........mm.', '.......mm..', 'mm....mm...', '.mm..mm....', '..mmmm.....', '...mm......'],
  cross: ['rr....rr', '.rr..rr.', '..rrrr..', '...rr...', '..rrrr..', '.rr..rr.', 'rr....rr'],
  lock: ['...kkkk...', '..kggggk..', '.kgk..kgk.', '.kgk..kgk.', 'kkkkkkkkkk', 'kaaaaaaaak', 'kaaakkaaak', 'kaaakkaaak', 'kaddddddak', 'kkkkkkkkkk'],
  globe: ['...kkkk...', '.kkssmskk.', 'kssmmsssmk', 'ksmmmssmmk', 'kssmssssmk', 'ksssssmssk', 'kssmmmmssk', '.kksmmskk.', '...kkkk...'],
  plug: ['..k..k..', '..k..k..', '.kkkkkk.', '.kaaaak.', '.kaaaak.', '.kddddk.', '..kkkk..', '...kk...', '...kk...'],
  coin: ['..kkkk..', '.kaaaak.', 'kaadaaak', 'kaddddak'.replace('dddd', 'adda'), 'kaadaaak', 'kaadaaak'.replace('aada', 'adda'), '.kaaaak.', '..kkkk..'],
  rocket: ['....kk....', '...kcck...', '..kcssck..', '..kcssck..', '..kcccck..', '.kkcccckk.', 'krkcccckrk', 'kk.kaak.kk', '....aa....', '....a.....'],
};
// A lesson spec or figure can add its own sprite (same letters) without editing this file.
export const addSprite = (name, rows) => { SPRITES[name] = rows; };
function rects(rows) {
  const out = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x]; let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      if (ch !== '.' && PALETTE[ch]) out.push([x, y, w, ch]);
      x += w;
    }
  });
  return out;
}
// Inline SVG for a sprite; `px` = size of one art pixel.
export function sprite(name, px = 8, attrs = '') {
  const rows = SPRITES[name];
  if (!rows) throw new Error('no sprite ' + name);
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  return `<svg ${attrs} viewBox="0 0 ${w} ${h}" width="${w * px}" height="${h * px}" shape-rendering="crispEdges" style="display:block">${rects(rows).map(([x, y, rw, ch]) => `<rect x="${x}" y="${y}" width="${rw}" height="1" fill="${PALETTE[ch]}"/>`).join('')}</svg>`;
}
export const corners = (s = 8) => `polygon(0 ${2 * s}px, ${s}px ${2 * s}px, ${s}px ${s}px, ${2 * s}px ${s}px, ${2 * s}px 0, calc(100% - ${2 * s}px) 0, calc(100% - ${2 * s}px) ${s}px, calc(100% - ${s}px) ${s}px, calc(100% - ${s}px) ${2 * s}px, 100% ${2 * s}px, 100% calc(100% - ${2 * s}px), calc(100% - ${s}px) calc(100% - ${2 * s}px), calc(100% - ${s}px) calc(100% - ${s}px), calc(100% - ${2 * s}px) calc(100% - ${s}px), calc(100% - ${2 * s}px) 100%, ${2 * s}px 100%, ${2 * s}px calc(100% - ${s}px), ${s}px calc(100% - ${s}px), ${s}px calc(100% - ${2 * s}px), 0 calc(100% - ${2 * s}px))`;
