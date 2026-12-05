import { Link } from 'react-router-dom';
import { MISSION } from '../course';
import { useInView } from '../lib/motion';

// The initiative (Waleed 2026-12-05): his line, the one-line initiative, and three big animated steps,
// Pack -> Share -> Build together, a few words each. The long step descriptions stay in /about and the twins.
const STEPS = [
  { t: 'Pack', d: 'Logic, skills, tools, compute', Icon: PackIcon },
  { t: 'Share', d: 'Any agent can run it', Icon: ShareIcon },
  { t: 'Build together', d: 'Free, for every community', Icon: BuildIcon },
];

const stroke = { fill: 'none', stroke: '#ECE8DF', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };

function PackIcon() {
  return (
    <svg viewBox="0 0 96 96" className="lp-ico-pack h-full w-full">
      <g className="item" style={{ '--d': '0ms' }}><text x="30" y="40" fill="#efb548" fontFamily="Geist Mono, monospace" fontSize="13">{'{}'}</text></g>
      <g className="item" style={{ '--d': '160ms' }}><text x="46" y="36" fill="#ECE8DF" fontFamily="Geist Mono, monospace" fontSize="12">{'</>'}</text></g>
      <path {...stroke} d="M18 40h60v38a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V40Z" />
      <path {...stroke} d="M40 54h16" />
      <g className="lid"><path {...stroke} fill="#121419" d="M14 32h68v10H14z" /></g>
    </svg>
  );
}

function ShareIcon() {
  const nodes = [[48, 14], [82, 66], [14, 66]];
  return (
    <svg viewBox="0 0 96 96" className="lp-ico-share h-full w-full">
      {nodes.map(([x, y], i) => (
        <line key={i} className="ray" pathLength="1" x1="48" y1="48" x2={x} y2={y} {...stroke} style={{ '--d': `${i * 180}ms` }} />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={i} className="node" cx={x} cy={y} r="7" fill="#121419" stroke="#ECE8DF" strokeWidth="2.2" style={{ '--d': `${i * 180}ms` }} />
      ))}
      <circle className="core" cx="48" cy="48" r="10" fill="#efb548" />
    </svg>
  );
}

function BuildIcon() {
  const blocks = [[18, 62, 28], [50, 62, 28], [34, 40, 28], [34, 18, 28]];
  return (
    <svg viewBox="0 0 96 96" className="lp-ico-build h-full w-full">
      <path {...stroke} d="M10 86h76" />
      {blocks.map(([x, y, w], i) => (
        <rect key={i} className="blk" x={x} y={y} width={w} height="20" rx="3" fill={i === 3 ? '#efb548' : '#121419'} stroke={i === 3 ? '#efb548' : '#ECE8DF'} strokeWidth="2.2" style={{ '--d': `${i * 220}ms` }} />
      ))}
    </svg>
  );
}

function Step({ s, i }) {
  const [ref, inView] = useInView({ once: false, rootMargin: '0px' });
  return (
    <li ref={ref} className="lp-in flex flex-col items-center text-center" data-in={inView ? 'true' : 'false'} style={{ '--d': `${i * 120}ms` }}>
      <div className="lp-ico h-[112px] w-[112px] sm:h-[148px] sm:w-[148px]" data-in={inView ? 'true' : 'false'} aria-hidden="true">
        <s.Icon />
      </div>
      <p className="mt-5 font-display text-[30px] leading-none text-[#ECE8DF] sm:text-[38px]" style={{ fontVariationSettings: '"opsz" 144' }}>{s.t}</p>
      <p className="mt-2 text-[15px] text-[#8C8A85]">{s.d}</p>
    </li>
  );
}

export default function Initiative() {
  const [ref, inView] = useInView();
  return (
    <section id="mission" aria-labelledby="mission-title" className="lp-snap relative flex min-h-[100svh] items-center">
      <div ref={ref} className="mx-auto w-full max-w-[72rem] px-5 py-24 sm:px-8">
        <h2 id="mission-title" className="font-mono text-[12px] uppercase tracking-[0.18em] text-[#8C8A85]">{MISSION.title}</h2>
        <p data-testid="mission" className="lp-in mt-6 max-w-[22ch] font-display text-[34px] leading-[1.08] tracking-[-0.02em] text-[#ECE8DF] sm:text-[56px]" data-in={inView ? 'true' : 'false'} style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
          {MISSION.lead}
        </p>
        <p className="lp-in mt-5 text-[18px] text-[#efb548] sm:text-[20px]" data-in={inView ? 'true' : 'false'} style={{ '--d': '150ms' }}>{MISSION.initiative}</p>
        <ol data-testid="mission-steps" className="mt-16 grid gap-14 sm:grid-cols-3 sm:gap-6">
          {STEPS.map((s, i) => <Step key={s.t} s={s} i={i} />)}
        </ol>
        <p className="mt-14 text-center">
          <Link to="/learn" data-testid="mission-learn" className="lp-press inline-block rounded-full border border-[#3A3E48] px-5 py-2.5 text-[15px] text-[#ECE8DF] hover:border-[#ECE8DF]">Take the free course</Link>
        </p>
      </div>
    </section>
  );
}
