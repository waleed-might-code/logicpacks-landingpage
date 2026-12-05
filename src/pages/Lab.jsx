import { Link } from 'react-router-dom';
import { MinimalShell } from '../components/LabShell';
import HeroField from '../components/HeroField';
import HeroPrompt from '../components/HeroPrompt';
import Splash from '../components/Splash';
import Initiative from '../components/Initiative';
import Numbers from '../components/Numbers';
import FromUs from '../components/FromUs';
import { haptic } from '../lib/motion';
import { HERO, PITCH, PROMPT_LINES } from '../handover';

// logicpacks.io home, motion-first (Waleed 2026-12-05: "serious redesign ... highly motion, like a mobile app with
// splash screens ... remove 90% of the text ... make it visual and talk about the initiative").
// Screens: splash (pack tears open) -> hero (headline, prompt, one button) -> initiative -> numbers -> from us -> more.
// The full story is NOT lost: /index.md and /llms.txt carry the whole pitch (the "LogicPacks in brief" block), and the
// "For AI agents & details" block below renders PITCH from src/handover.js. Case, not-for, the converter loop and the
// flood moved to /how-it-works and /thesis.
const MORE = [
  ['/how-it-works', 'How it works'],
  ['/docs/security', 'Keys and security'],
  ['/pricing', 'Pricing'],
  ['/learn', 'Free course'],
  ['/about', 'About'],
  ['/packs', 'Packs'],
  ['/spaces', 'Spaces'],
  ['/docs', 'Docs'],
  ['/deploy/terms', 'Deploy terms'],
  ['/thesis', 'Thesis'],
  ['/protocol', 'Protocol'],
  ['/trust', 'Trust'],
];

const words = HERO.headline.split(' ');

export default function Lab() {
  return (
    <MinimalShell>
      <Splash />
      <section className="lp-snap relative isolate flex min-h-[100svh] items-center">
        <HeroField />
        <div aria-hidden="true" className="lp-grain pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,rgba(18,20,25,0.1),rgba(18,20,25,0.78)_72%,#121419)]" />
        <div className="relative mx-auto w-full max-w-[64rem] px-5 pb-16 pt-24 sm:px-8">
          <h1 data-testid="headline" className="text-center font-display text-[40px] leading-[1.02] tracking-[-0.025em] text-[#ECE8DF] sm:text-[64px] lg:text-[80px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
            {words.map((w, i) => (
              <span key={i}>
                <span className="lp-hword" style={{ '--i': i }}>{w}</span>
                {i < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>
          <div className="lp-hfade mx-auto mt-10 max-w-[46rem] sm:mt-12" style={{ '--d': '420ms' }}>
            <HeroPrompt items={PROMPT_LINES} compact />
          </div>
          <p className="lp-hfade mt-8 text-center" style={{ '--d': '560ms' }}>
            <Link
              to="/docs/setup"
              onPointerDown={haptic}
              data-testid="primary-cta"
              className="lp-press inline-flex items-center gap-2 rounded-full bg-[#efb548] px-7 py-3.5 text-[16px] font-medium text-[#121419] shadow-[0_10px_40px_-12px_rgba(239,181,72,0.6)] hover:bg-[#f5c56a]"
            >
              Get started <span aria-hidden="true">&rarr;</span>
            </Link>
          </p>
        </div>
      </section>

      <Initiative />
      <Numbers />
      <FromUs />

      <section id="more" aria-labelledby="more-title" className="lp-snap relative mx-auto w-full max-w-[72rem] px-5 pb-14 pt-20 sm:px-8">
        <h2 id="more-title" className="font-mono text-[12px] uppercase tracking-[0.18em] text-[#8C8A85]">More</h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] sm:grid-cols-4">
          {MORE.map(([to, label]) => (
            <li key={to}>
              <Link to={to} className="text-[#C9C5BC] hover:text-[#ECE8DF]">{label}</Link>
            </li>
          ))}
        </ul>
        {/* Kept on the home page, collapsed: PITCH changes flow through it (owned by the agent-copy work). */}
        <details data-testid="for-agents" className="mt-10 text-[14px] text-[#8C8A85]">
          <summary className="cursor-pointer text-[13px] text-[#8C8A85] hover:text-[#ECE8DF]">For AI agents &amp; details</summary>
          <dl className="mt-4 max-w-[52rem] space-y-3 leading-relaxed">
            {PITCH.map(([k, v]) => (
              <div key={k}>
                <dt className="font-medium text-[#ECE8DF]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4">The same text as markdown: <a href="/index.md" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">/index.md</a> and <a href="/llms.txt" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">/llms.txt</a>.</p>
        </details>
      </section>
    </MinimalShell>
  );
}
