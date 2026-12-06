import { createContext, useContext } from 'react';
import { LAUNCH_TOOLS } from '../machines';

// Pixel art for the home page (Waleed 2026-12-05: "developer friendly characters", the onecli.sh / pixel-game feel).
// Every sprite is original: drawn here as rows of palette letters and rendered as crisp SVG rects, so it
// server-renders, scales without blur and costs no image request. One letter = one pixel.
//   . clear  k ink  c cream  a amber  d deep amber  m mint  s sky  g grey  l line
export const PALETTE = {
  k: '#0B0D10',
  c: '#ECE8DF',
  a: '#EFB548',
  d: '#A8742A',
  m: '#7ED9A8',
  s: '#8AB8FF',
  g: '#5E636C',
  l: '#2A2F38',
};

export const SPRITES = {
  // Our character: a small square robot with an amber body and a visor.
  bot: [
    '.....a......',
    '.....k......',
    '..kkkkkkkk..',
    '.kcccccccck.',
    '.kckkkkkkck.',
    '.kckmkkmkck.',
    '.kckkkkkkck.',
    '.kcccccccck.',
    '..kkkkkkkk..',
    '.kkaaaaaakk.',
    'kc.kaddak.ck',
    '...kaaaak...',
    '...kk..kk...',
    '...kk..kk...',
  ],
  botStep: [
    '.....a......',
    '.....k......',
    '..kkkkkkkk..',
    '.kcccccccck.',
    '.kckkkkkkck.',
    '.kckmkkmkck.',
    '.kckkkkkkck.',
    '.kcccccccck.',
    '..kkkkkkkk..',
    '.kkaaaaaakk.',
    'kc.kaddak.ck',
    '...kaaaak...',
    '..kk....kk..',
    '.kk......kk.',
  ],
  key: [
    '..kkkk..........',
    '.kaaaak.........',
    'kaakkaak........',
    'kak..kakkkkkkkk.',
    'kak..kaaaaaaaaak',
    'kaakkaakkkakkak.',
    '.kaaaak...kk.k..',
    '..kkkk..........',
  ],
  code: [
    '...kk......kk...',
    '..kak......kak..',
    '..ka........ak..',
    '..ka........ak..',
    '.kak........kak.',
    'kak....mm....kak',
    '.kak........kak.',
    '..ka........ak..',
    '..ka........ak..',
    '..kak......kak..',
    '...kk......kk...',
  ],
  scroll: [
    '.kkkkkkkkkkk..',
    'kccccccccccck.',
    'kckkkkkkkkcck.',
    '.kcccccccccck.',
    '.kcggggggccck.',
    '.kcccccccccck.',
    '.kcgggggggcck.',
    '.kcccccccccck.',
    '.kcggggcccack.',
    '.kccccccccaak.',
    'kckkkkkkkkkcck',
    'kcccccccccccck',
    '.kkkkkkkkkkkk.',
  ],
  chip: [
    '..k.k.k.k.k...',
    '.kkkkkkkkkkk..',
    'kklllllllllkk.',
    '.klaaaaaaalk..',
    'kkladdddaalkk.',
    '.klaadmdaalk..',
    'kkladdddaalkk.',
    '.klaaaaaaalk..',
    'kklllllllllkk.',
    '.kkkkkkkkkkk..',
    '..k.k.k.k.k...',
  ],
  server: [
    'kkkkkkkkkkkkkk',
    'klllllllllllgk',
    'klmkgggggggglk',
    'klllllllllllgk',
    'kkkkkkkkkkkkkk',
    'klllllllllllgk',
    'klakgggggggglk',
    'klllllllllllgk',
    'kkkkkkkkkkkkkk',
    'klllllllllllgk',
    'klmkgggggggglk',
    'klllllllllllgk',
    'kkkkkkkkkkkkkk',
  ],
  gpu: [
    'kkkkkkkkkkkkkkkk',
    'klllllllllllllsk',
    'kl.kkkk..kkkk.lk',
    'kl.kssk..kssk.lk',
    'kl.kssk..kssk.lk',
    'kl.kkkk..kkkk.lk',
    'klllllllllllllsk',
    'kkkkkkkkkkkkkkkk',
    '..kakakakakak...',
  ],
  box: [
    '.kkkkkkkkkkkk.',
    'kaaaaaaaaaaaak',
    'kddddddddddddk',
    '.kkkkkkkkkkkk.',
    '.kaaaaaaaaaak.',
    '.kaaaaccaaaak.',
    '.kaaaaccaaaak.',
    '.kaaaaaaaaaak.',
    '.kddddddddddk.',
    '.kkkkkkkkkkkk.',
  ],
  terminal: [
    'kkkkkkkkkkkkkkkk',
    'kgggggggggggggak',
    'kkkkkkkkkkkkkkkk',
    'kllllllllllllllk',
    'klmlllllllllllk.',
    'kllmllllllllllk.',
    'klmlllmmmmllllk.',
    'kllllllllllllllk',
    'kllllllllllllllk',
    'kkkkkkkkkkkkkkkk',
  ],
  notebook: [
    '.kkkkkkkkkkkk.',
    'kccccccccccck.',
    'kcaaacccccccck',
    'kcccccccccccck',
    'kcggggggggcck.',
    'kcccccccccccck',
    'kcsssccmmmmcck',
    'kcsssccmmmmcck',
    'kcsssccccccck.',
    'kcccccccccccck',
    '.kkkkkkkkkkkk.',
  ],
  shield: [
    '..kkkkkkkkkk..',
    '.kmmmmmmmmmmk.',
    'kmmmmmkkmmmmmk',
    'kmmmmkcckmmmmk',
    'kmmmmkcckmmmmk',
    'kmmmkkkkkkmmmk',
    'kmmmkccccckmmk',
    '.kmmkcckcckmk.',
    '.kmmkccccckmk.',
    '..kmmkkkkkmk..',
    '...kmmmmmmk...',
    '....kkkkkk....',
  ],
  snake: [
    '...kkkkkk.....',
    '..ksssssk.....',
    '..kskssskk....',
    '..ksssssssk...',
    '...kkkksssk...',
    '.kkkkkkksssk..',
    'kaaaaaaaaaaak.',
    'kaakkkkkkkaak.',
    '.kaak.kaaaaak.',
    '.kaaakaaaaak..',
    '..kaaaaaak....',
    '...kkkkkk.....',
  ],
  block: [
    'kkkkkkkk',
    'kaaaaaak',
    'kaccaaak',
    'kaaaaaak',
    'kddddddk',
    'kkkkkkkk',
  ],
};

// Merge runs of the same colour on each row into one rect.
function rects(rows) {
  const out = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      if (ch !== '.' && PALETTE[ch]) out.push([x, y, w, ch]);
      x += w;
    }
  });
  return out;
}

// Pages that draw many sprites (the home page: pack, cards, scenes) render <SpriteDefs /> once inside <SpriteSymbols>;
// each Sprite is then one <use>, not dozens of rects, which keeps the phone's first parse and paint (its LCP) cheap.
const SymbolMode = createContext(false);
export function SpriteSymbols({ children }) {
  return (
    <SymbolMode.Provider value>
      <SpriteDefs />
      {children}
    </SymbolMode.Provider>
  );
}
function SpriteDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {Object.entries(SPRITES).map(([name, rows]) => (
          <symbol key={name} id={`sp-${name}`} viewBox={`0 0 ${Math.max(...rows.map((r) => r.length))} ${rows.length}`}>
            {rects(rows).map(([x, y, rw, ch]) => <rect key={`${x}-${y}`} x={x} y={y} width={rw} height="1" fill={PALETTE[ch]} />)}
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

export function Sprite({ name, scale = 4, className = '', style, title }) {
  const symbols = useContext(SymbolMode);
  const rows = SPRITES[name];
  if (!rows) return null;
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w * scale}
      height={h * scale}
      shapeRendering="crispEdges"
      className={`px-sprite ${className}`}
      style={style}
      aria-hidden={title ? undefined : 'true'}
      role={title ? 'img' : undefined}
      aria-label={title}
    >
      {symbols ? <use href={`#sp-${name}`} /> : rects(rows).map(([x, y, rw, ch]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={rw} height="1" fill={PALETTE[ch]} />
      ))}
    </svg>
  );
}

// The cards that come out of the pack are the hero's launch cards (src/machines.js LAUNCH_TOOLS).
export const PACK_CARDS = LAUNCH_TOOLS;

export function PackCard({ card, i, className = '', style }) {
  return (
    <div className={`px-card ${card.rare ? 'px-card--rare' : ''} ${className}`} style={style} data-card={card.id}>
      <div className="px-card__in">
        <span className="px-card__no">{String(i + 1).padStart(2, '0')}</span>
        <span className="px-card__art"><Sprite name={card.sprite} scale={4} /></span>
        <span className="px-card__name">{card.name}</span>
        <span className="px-card__sub">{card.sub}</span>
      </div>
      <span className="px-card__holo" />
    </div>
  );
}

// Pixel digits for the number tiles (Waleed 2026-12-05: the Pixelify "5" read as an "S" in "53,226,..."). A plain 5x7 set:
// 5 has a flat top bar and an open left side, 0 is slashed (never an O), 2 has a round top (never a Z), 8 is closed
// on both sides (never a B).
const DIGIT_ROWS = {
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
};
const DIGIT_RECTS = Object.fromEntries(Object.entries(DIGIT_ROWS).map(([d, rows]) => [d, rects(rows.map((r) => r.replace(/#/g, 'c')))]));

// Drawn once per page (PixelDigitDefs), then referenced: a tile column of 0-9 costs 10 <use> nodes, not ~90 rects,
// which keeps the phone's first render (and so its LCP) cheap.
export function PixelDigitDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {Object.entries(DIGIT_RECTS).map(([d, rs]) => (
          <symbol key={d} id={`pxd-${d}`} viewBox="0 0 5 7">
            {rs.map(([x, y, w]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height="1" />)}
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

export function PixelDigit({ d }) {
  return (
    <svg viewBox="0 0 5 7" className="px-digit" shapeRendering="crispEdges" aria-hidden="true">
      <use href={`#pxd-${d}`} />
    </svg>
  );
}

// A short figure such as "317k": digits drawn with PixelDigit, anything else as pixel-font text.
export function PixelNumber({ text }) {
  return (
    <span className="px-num" aria-hidden="true">
      {[...String(text ?? "")].map((ch, i) => (/\d/.test(ch) ? <PixelDigit key={i} d={ch} /> : <span key={i} className="px-num__ch">{ch}</span>))}
    </span>
  );
}
