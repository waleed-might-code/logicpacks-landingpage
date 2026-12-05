import { Link } from 'react-router-dom';
import { MinimalShell } from '../components/LabShell';
import HeroField from '../components/HeroField';
import HeroPrompt from '../components/HeroPrompt';
import PackOpening from '../components/PackOpening';
import Initiative from '../components/Initiative';
import { Requests, Tokens } from '../components/Numbers';
import FromUs from '../components/FromUs';
import { PACK_CARDS, PackCard } from '../components/Pixel';
import { haptic } from '../lib/motion';
import { HERO, PITCH, PROMPT_LINES } from '../handover';

// logicpacks.io home, v2 (Waleed 2026-12-05: "use the novamotion library ... end to end use templates to remake the
// landing page", "make the opening screen more immersive", the pack-opening feel of a card game, the onecli.sh
// pixel/developer look). Page skeleton = NovaMotion full template "Écrin" (ln-dev7 landing pages: an opening scene
// where a box opens and releases its contents, then the hero, the promises, the figures, a showcase, the footer).
// Screens: pack opening -> hero (headline, prompt, one button, the cards that came out of the pack) -> initiative ->
// tokens -> requests -> from us -> more. The full story stays in /index.md and /llms.txt; the "For AI agents &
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

// Visible h1, home only (Waleed 2026-12-05: the long headline "is too big", simplify). Each sentence on its own line.
// The long HERO.headline stays the agent-readable headline: /index.md gets it through data-md (scripts/prerender.mjs),
// and <title>, meta description, JSON-LD, llms.txt and PITCH are unchanged.
export const HERO_SHORT = ['Add a developer.', 'Keep your keys.'];

function Fan() {
  const n = PACK_CARDS.length;
  return (
    <div className="px-fan" aria-hidden="true" data-md-skip="true">
      {PACK_CARDS.map((c, i) => (
        <div key={c.id} className="px-fan__slot" data-slot={c.id} style={{ '--o': i - (n - 1) / 2, '--i': i }}>
          <PackCard card={c} i={i} />
        </div>
      ))}
    </div>
  );
}

export default function Lab() {
  return (
    <MinimalShell>
      <PackOpening />
      <section className="lp-snap relative isolate flex min-h-[100svh] items-start">
        <HeroField />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(11,13,16,0.15),rgba(11,13,16,0.82)_72%,#0b0d10)]" />
        <div className="relative mx-auto grid w-full max-w-[76rem] items-start gap-8 px-5 pb-10 pt-24 sm:px-8 sm:pt-28 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6 lg:pt-[max(8rem,calc(50svh-17rem))]">
          <div>
            <h1 data-testid="headline" data-md={HERO.headline} className="px-font text-[44px] leading-[1.04] text-[#ECE8DF] min-[400px]:text-[48px] sm:text-[72px] lg:text-[84px]">
              {HERO_SHORT.map((line, li) => (
                <span key={line} className="block">
                  {line.split(' ').map((w, wi, all) => (
                    <span key={wi}>
                      <span className="lp-hword" style={{ '--i': li * 3 + wi }}>{w}</span>
                      {wi < all.length - 1 ? ' ' : ''}
                    </span>
                  ))}
                  {li < HERO_SHORT.length - 1 ? ' ' : ''}
                </span>
              ))}
            </h1>
            <div className="lp-hfade mt-6 max-w-[40rem] sm:mt-8" style={{ '--d': '420ms' }}>
              <HeroPrompt items={PROMPT_LINES} compact />
            </div>
            <p className="lp-hfade mt-5 sm:mt-7" style={{ '--d': '560ms' }}>
              <Link to="/docs/setup" onPointerDown={haptic} data-testid="primary-cta" className="px-btn">
                Get started <span aria-hidden="true">&gt;</span>
              </Link>
            </p>
          </div>
          <div className="lg:mt-24"><Fan /></div>
        </div>
      </section>

      <div className="px-dither" style={{ '--c': '#12151a' }} aria-hidden="true" />
      <div className="bg-[#12151a]">
        <Initiative />
      </div>
      <div className="px-dither px-dither--up" style={{ '--c': '#12151a' }} aria-hidden="true" />
      <Tokens />
      <Requests />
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
    </MinimalShell>
  );
}
