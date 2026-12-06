import { PALETTE } from './Pixel';
import { teamPhoto } from '../team';

// Pixel avatar placeholder in the home's pixel style (src/components/Pixel.jsx palette), until a real photo exists at
// public/team/<slug>.webp (then set photo: true in src/team.js). Original art: one face template, the hair style and the
// colours picked from the person's slug, so each placeholder is stable and different.
const HAIR = [
  ['..hhhhhh..', '.hhhhhhhh.', '.hcccccch.'],
  ['...hhhh...', '.hhhhhhhh.', 'hhcccccchh'],
  ['.hhhhhhhh.', 'hhhhhhhhhh', 'hccccccch.'],
  ['..h.hh.h..', '.hhhhhhhh.', '.hcccccch.'],
];
const FACE = [
  '.cccccccc.',
  '.ckkcckkc.',
  '.cccccccc.',
  '.cccddccc.',
  '.cckkkkcc.',
  '..cccccc..',
  '...cccc...',
  '.bbbbbbbb.',
  'bbbbbbbbbb',
];
const HAIR_COLORS = ['#0B0D10', '#3B2A1E', '#5E636C', '#A8742A'];
const BG = [PALETTE.a, PALETTE.m, PALETTE.s, '#E58F6B'];
const SKIN = '#D9A97A';

function hash(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

export default function TeamAvatar({ person, size = 96 }) {
  const photo = teamPhoto(person);
  if (photo) return <img src={photo} alt={person.name} width={size} height={size} loading="lazy" className="px-frame block bg-[#12151a]" style={{ imageRendering: 'auto' }} />;
  const h = hash(person.slug);
  const rows = [...HAIR[h % HAIR.length], ...FACE];
  const colors = { h: HAIR_COLORS[(h >> 3) % HAIR_COLORS.length], c: SKIN, k: PALETTE.k, d: '#B9825A', b: BG[(h >> 6) % BG.length] };
  const W = 10;
  const H = rows.length;
  return (
    <svg data-testid="team-avatar" viewBox={`-1 -1 ${W + 2} ${H + 1}`} width={size} height={size} shapeRendering="crispEdges" role="img" aria-label={`${person.name} (pixel avatar)`} className="px-frame block" style={{ background: '#2A2F38' }}>
      {rows.flatMap((r, y) => [...r].map((ch, x) => (colors[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colors[ch]} /> : null)))}
    </svg>
  );
}
