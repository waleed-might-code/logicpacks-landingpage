import { SPRITES, PALETTE } from './Pixel';

// "With free compute comes free risks": our own three-panel meme in the pixel style (Waleed 2026-12-06),
// on top of /machines/terms (the page every "Expect outages" link opens). All art is drawn here from
// palette rows and rects: the bot on a sunny roof, the sun going down, then load-shedding night with a candle.
const C = { ...PALETTE, r: '#F08A7E', n: '#151a22', y: '#2b3446', o: '#6b4a1f' };
const W = 120;
const H = 70;

function Rows({ rows, x, y, s = 1, swap = {} }) {
  const out = [];
  rows.forEach((row, ry) => {
    let rx = 0;
    while (rx < row.length) {
      const ch = row[rx];
      let w = 1;
      while (rx + w < row.length && row[rx + w] === ch) w++;
      const col = C[swap[ch] || ch];
      if (ch !== '.' && col) out.push(<rect key={`${rx}-${ry}`} x={x + rx * s} y={y + ry * s} width={w * s} height={s} fill={col} />);
      rx += w;
    }
  });
  return <g>{out}</g>;
}

function Caption({ text, y }) {
  return (
    <text
      x={W / 2}
      y={y}
      textAnchor="middle"
      fontFamily="'Pixelify Sans', 'Geist Mono', monospace"
      fontSize="10"
      fontWeight="700"
      fill={C.c}
      stroke={C.k}
      strokeWidth="2.2"
      paintOrder="stroke"
      letterSpacing="0.4"
    >
      {text}
    </text>
  );
}

// City skyline: [x, width, height]; lit = which windows glow.
const TOWERS = [[0, 14, 26], [15, 10, 34], [26, 16, 22], [80, 12, 30], [93, 15, 38], [109, 11, 24]];
function Skyline({ base, body, lit, win }) {
  return (
    <g>
      {TOWERS.map(([x, w, h], i) => (
        <g key={x}>
          <rect x={x} y={base - h} width={w} height={h} fill={body} />
          {Array.from({ length: Math.floor((h - 4) / 5) }, (_, r) => [2, w - 5].map((wx, c) => (
            <rect key={`${r}-${c}`} x={x + wx} y={base - h + 3 + r * 5} width="2" height="2" fill={lit(i, r, c) ? win : C.n} />
          )))}
        </g>
      ))}
    </g>
  );
}

const solar = ['ksksksk', 'sksksks', 'ksksksk', '...k...', '...k...'];
const candle = ['.a.', 'aca', '.a.', 'ccc', 'ccc', 'ccc'];
const batteryLow = ['kkkkkkkkk.', 'krkgggggkk', 'krkgggggkk', 'kkkkkkkkk.'];

const PANELS = [
  // 1. With free compute: day, solar, server lights on
  (
        <g>
          <rect x="0" y="0" width={W} height={H} fill={C.s} />
          <rect x="0" y="34" width={W} height="20" fill="#a9cbff" />
          <rect x="44" y="20" width="10" height="10" fill={C.a} />
          <Skyline base={58} body={C.g} win={C.c} lit={() => false} />
          <rect x="0" y="58" width={W} height="12" fill={C.l} />
          <Rows rows={solar} x={24} y={48} s={1.5} />
          <Rows rows={SPRITES.server} x={84} y={39} s={1.5} />
          <Rows rows={SPRITES.bot} x={48} y={30} s={2} />
          <Caption text="WITH FREE COMPUTE" y={15} />
        </g>
  ),
  // 2. Comes: dusk, battery running low
  (
        <g>
          <rect x="0" y="0" width={W} height={H} fill={C.o} />
          <rect x="0" y="30" width={W} height="28" fill={C.d} />
          <rect x="52" y="50" width="18" height="8" fill={C.a} /><rect x="55" y="47" width="12" height="3" fill={C.a} />
          <Skyline base={58} body={C.k} win={C.a} lit={(i, r, c) => (i + r + c) % 3 === 0} />
          <rect x="0" y="58" width={W} height="12" fill={C.l} />
          <Rows rows={SPRITES.bot} x={24} y={30} s={2} />
          <Rows rows={batteryLow} x={52} y={24} s={2} />
          <Caption text="COMES" y={15} />
        </g>
  ),
  // 3. Free risks: night, power out, candle
  (
        <g>
          <rect x="0" y="0" width={W} height={H} fill={C.n} />
          <rect x="18" y="10" width="2" height="2" fill={C.c} />
          <rect x="70" y="22" width="1" height="1" fill={C.c} />
          <rect x="102" y="12" width="2" height="2" fill={C.c} />
          <Skyline base={58} body={C.y} win={C.a} lit={() => false} />
          <rect x="0" y="58" width={W} height="12" fill={C.l} />
          <Rows rows={SPRITES.server} x={84} y={39} s={1.5} swap={{ m: 'g', a: 'g' }} />
          <Rows rows={SPRITES.bot} x={46} y={30} s={2} swap={{ m: 'g' }} />
          <Rows rows={candle} x={70} y={48} s={1.5} />
          <text x="98" y="34" fontFamily="'Pixelify Sans', monospace" fontSize="6" fill={C.g}>z z</text>
          <Caption text="FREE RISKS" y={15} />
        </g>
  ),
];

export default function FreeRisksMeme({ className = '' }) {
  const label = "Meme in three panels: with free compute (our robot on a sunny roof next to a clean-energy panel and a running server), comes (the sun goes down), free risks (night, the power is out, the robot holds a candle next to a dark server).";
  const svg = (wide) => (
    <svg
      viewBox={wide ? `0 0 ${W * 3 + 4} ${H}` : `0 0 ${W} ${H * 3 + 4}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
      className={`h-auto w-full border border-line ${wide ? 'hidden sm:block' : 'block sm:hidden'}`}
      style={{ imageRendering: 'pixelated', background: C.k }}
    >
      {PANELS.map((panel, i) => (
        <g key={i} transform={wide ? `translate(${i * (W + 2)} 0)` : `translate(0 ${i * (H + 2)})`}>{panel}</g>
      ))}
    </svg>
  );
  return (
    <figure data-testid="free-risks-meme" data-md-skip className={`max-w-[360px] sm:max-w-[720px] ${className}`}>
      {svg(true)}
      {svg(false)}
      <figcaption className="mt-2 text-[13px] text-faint">Free compute comes with free risks: expect outages, snapshot often.</figcaption>
    </figure>
  );
}
