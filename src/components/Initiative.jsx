import { Link } from 'react-router-dom';
import { MISSION } from '../course';
import { useInView } from '../lib/motion';
import { Sprite } from './Pixel';

// The initiative (Waleed 2026-12-05): his line, the one-line initiative, and Pack -> Share -> Build together as three
// small pixel scenes with our robot character at work (the "developer friendly characters" he liked on onecli.sh,
// drawn from scratch). Layout from Écrin's three promises; scenes pause off-screen and hold still under reduced motion.
function Walker({ x, flip = false }) {
  return (
    <div className="absolute bottom-0 px-bob" style={{ left: x, transform: flip ? 'scaleX(-1)' : undefined }}>
      <Sprite name="bot" scale={4} />
    </div>
  );
}

function PackScene() {
  return (
    <div className="px-scene">
      <Walker x={18} />
      <div className="absolute bottom-0" style={{ left: 104 }}><Sprite name="box" scale={5} /></div>
      {['key', 'chip', 'code'].map((s, i) => (
        <div key={s} className="absolute px-drop" style={{ left: 118 + (i - 1) * 6, bottom: 52, '--d': `${i * 0.8}s` }}>
          <Sprite name={s} scale={2} />
        </div>
      ))}
    </div>
  );
}

function ShareScene() {
  return (
    <div className="px-scene">
      <Walker x={6} />
      <Walker x={166} flip />
      <div className="absolute px-pass" style={{ left: 56, bottom: 26 }}><Sprite name="box" scale={3} /></div>
    </div>
  );
}

function BuildScene() {
  const blocks = [[64, 0], [100, 0], [136, 0], [82, 24], [118, 24], [100, 48]];
  return (
    <div className="px-scene">
      <Walker x={0} />
      <Walker x={176} flip />
      {blocks.map(([x, y], i) => (
        <div key={i} className="absolute px-stack" style={{ left: x, bottom: y, '--d': `${i * 0.25}s` }}>
          <Sprite name="block" scale={4.5} />
        </div>
      ))}
    </div>
  );
}

export const HOME_MISSION = 'Logic, tools, skills and compute, packed for AI. Free for communities.';

const STEPS = [
  { t: 'Pack', d: 'Logic, skills, tools, compute', Scene: PackScene },
  { t: 'Share', d: 'Any agent can run it', Scene: ShareScene },
  { t: 'Build together', d: 'Free, for every community', Scene: BuildScene },
];

function Step({ s, i }) {
  const [ref, inView] = useInView({ once: false, rootMargin: '0px' });
  return (
    <li ref={ref} className="lp-in flex flex-col items-center text-center" data-in={inView ? 'true' : 'false'} style={{ '--d': `${i * 120}ms` }}>
      <div className="px-ico px-frame w-full max-w-[300px] bg-[#12151a] px-4 pb-4 pt-6" data-in={inView ? 'true' : 'false'} aria-hidden="true" style={{ background: 'var(--px-stitch), #12151a' }}>
        <s.Scene />
        <div className="mt-2 h-1 w-full bg-[#2a2f38]" />
      </div>
      <p className="px-font mt-5 text-[30px] leading-none text-[#ECE8DF] sm:text-[34px]">{s.t}</p>
      <p className="mt-2 font-mono text-[13px] text-[#8C8A85]">{s.d}</p>
    </li>
  );
}

export default function Initiative() {
  const [ref, inView] = useInView();
  return (
    <section id="mission" aria-labelledby="mission-title" className="lp-snap relative flex min-h-[100svh] items-center">
      <div ref={ref} className="mx-auto w-full max-w-[72rem] px-5 py-24 sm:px-8">
        {/* Home punch lines (Waleed 2026-12-05: the long mission sentence "is too big"). The full sentence stays in
            MISSION.lead for /about, /index.md and llms.txt. */}
        <h2 id="mission-title" className="sr-only">{MISSION.title}</h2>
        <p className="px-kicker">{MISSION.initiative}</p>
        <p data-testid="mission" data-md={MISSION.lead} className="lp-in px-font mt-6 max-w-[24ch] text-[30px] leading-[1.12] text-[#ECE8DF] sm:text-[48px]" data-in={inView ? 'true' : 'false'}>
          {HOME_MISSION}
        </p>
        <ol data-testid="mission-steps" className="mt-14 grid gap-12 sm:grid-cols-3 sm:gap-6">
          {STEPS.map((s, i) => <Step key={s.t} s={s} i={i} />)}
        </ol>
        <p className="mt-14 text-center">
          <Link to="/learn" data-testid="mission-learn" className="px-btn px-btn--ghost">Take the free course</Link>
        </p>
      </div>
    </section>
  );
}
