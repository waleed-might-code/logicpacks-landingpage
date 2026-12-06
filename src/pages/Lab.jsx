import { Link } from 'react-router-dom';
import { MinimalShell } from '../components/LabShell';
import HeroField from '../components/HeroField';
import HeroPrompt from '../components/HeroPrompt';
import PackOpening from '../components/PackOpening';
import Initiative from '../components/Initiative';
import Traction from '../components/Traction';
import FromUs from '../components/FromUs';
import HeroWord, { HERO_SENTENCE } from '../components/HeroWord';
import { HOME_MISSION } from '../components/Initiative';
import LaunchFan from '../components/LaunchFan';
import { SpriteSymbols } from '../components/Pixel';
import { haptic } from '../lib/motion';
import { PITCH, PROMPT_LINES } from '../handover';
import { MISSION } from '../course';

// logicpacks.io home, v2 (Waleed 2026-12-05: "use the novamotion library ... end to end use templates to remake the
// landing page", "make the opening screen more immersive", the pack-opening feel of a card game, the onecli.sh
// pixel/developer look). Page skeleton = NovaMotion full template "Écrin" (ln-dev7 landing pages: an opening scene
// where a box opens and releases its contents, then the hero, the promises, the figures, a showcase, the footer).
// Screens: pack opening -> hero (headline, prompt, one button, the cards that came out of the pack) -> initiative ->
// used by us (one honest line + the command; the token counter and requests chart were removed 2026-12-06) -> from us -> more. The full story stays in /index.md and /llms.txt; the "For AI agents &
// details" block below renders PITCH from src/handover.js.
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

// Home h1 (Waleed 2026-12-05): visible "[Skills] for AI agents." (rotating word, src/components/HeroWord.jsx); real text
// "Skills, tools and compute for AI agents.". "Free compute for ambitious people." is now the title of the launch cards.
export const CARDS_TITLE = 'Free compute for ambitious people.';

export default function Lab() {
  return (
    <MinimalShell>
      <SpriteSymbols>
      <PackOpening />
      <section className="lp-snap relative isolate flex min-h-[100svh] items-start">
        <HeroField />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(11,13,16,0.15),rgba(11,13,16,0.82)_72%,#0b0d10)]" />
        <div className="px-hero relative mx-auto grid w-full max-w-[76rem] gap-x-10 gap-y-6 px-5 pb-12 pt-24 sm:px-8 sm:pt-28 lg:pt-32">
          <h1 data-testid="headline" data-md={HERO_SENTENCE} className="px-hero__h1 px-font text-[42px] leading-[1.02] min-[375px]:text-[48px] text-[#ECE8DF] min-[400px]:text-[52px] sm:text-[84px] lg:text-[104px]">
            <span className="sr-only">{HERO_SENTENCE}</span>
            <span aria-hidden="true" className="block">
              <span className="lp-hword" style={{ '--i': 0 }}><HeroWord /></span>
              <span className="lp-hword px-gen block" style={{ '--i': 1 }} data-t="for AI agents." />
            </span>
          </h1>
          <div className="px-hero__lead">
            <p data-testid="mission" data-md={MISSION.lead} className="max-w-[30ch] text-[19px] leading-[1.45] text-[#C9C5BC] sm:text-[22px]">
              {HOME_MISSION}
            </p>
            <p className="mt-6">
              <Link to="/docs/setup" onPointerDown={haptic} data-testid="primary-cta" className="px-btn">
                Get started <span aria-hidden="true">&gt;</span>
              </Link>
            </p>
          </div>
          <div className="px-hero__fan lp-hfade" style={{ '--d': '300ms' }}>
            <h2 data-testid="cards-title" className="px-font text-center text-[22px] leading-tight text-[#ECE8DF] sm:text-[28px]">{CARDS_TITLE}</h2>
            <LaunchFan />
          </div>
          <div className="px-hero__rest lp-hfade max-w-[40rem]" style={{ '--d': '420ms' }}>
            <HeroPrompt items={PROMPT_LINES} compact />
          </div>
        </div>
      </section>

      <div className="px-dither" style={{ '--c': '#12151a' }} aria-hidden="true" />
      <div className="bg-[#12151a]">
        <Initiative />
      </div>
      <div className="px-dither px-dither--up" style={{ '--c': '#12151a' }} aria-hidden="true" />
      <Traction />
      <FromUs />

      <section id="more" aria-labelledby="more-title" className="lp-snap relative mx-auto w-full max-w-[72rem] px-5 pb-16 pt-20 sm:px-8">
        <div className="px-frame bg-[#efb548] p-1">
          <div className="px-frame grid gap-8 bg-[#12151a] p-6 sm:grid-cols-[1fr_2fr] sm:p-10" style={{ background: 'var(--px-stitch), #12151a' }}>
            <div>
              <h2 id="more-title" className="px-font text-[34px] leading-none text-[#ECE8DF] sm:text-[44px]">More</h2>
              <p className="mt-6"><Link to="/docs/setup" onPointerDown={haptic} className="px-btn">Get started <span aria-hidden="true">&gt;</span></Link></p>
            </div>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-[14px] sm:grid-cols-3">
              {MORE.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-[#C9C5BC] hover:text-[#efb548]"><span aria-hidden="true" className="text-[#5e636c]">&gt; </span>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {/* Kept on the home page, collapsed: PITCH changes flow through it (owned by the agent-copy work). */}
        <details data-testid="for-agents" className="mt-8 font-mono text-[13px] text-[#8C8A85]">
          <summary className="cursor-pointer hover:text-[#ECE8DF]">For AI agents &amp; details</summary>
          <dl className="mt-4 max-w-[52rem] space-y-3 font-sans text-[14px] leading-relaxed">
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
      </SpriteSymbols>
    </MinimalShell>
  );
}
