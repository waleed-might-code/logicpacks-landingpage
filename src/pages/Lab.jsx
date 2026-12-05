import { MinimalShell } from '../components/LabShell';
import HeroField from '../components/HeroField';
import HeroPrompt from '../components/HeroPrompt';
import Flood from '../components/Flood';
import ConverterLoop from '../components/ConverterLoop';
import FromUs from '../components/FromUs';
import UrlSwap from '../components/UrlSwap';
import { Link } from 'react-router-dom';
import { AGENT_ADD, CONVERTER, FLOOD_INTRO, HERO, PROMPT_LINES, PROOF, SECURITY_PROOF, EARLY_USERS, TRUST_LINE } from '../handover';

// logicpacks.io home (Waleed 2026-12-05 redesign: "remove all the fluff"): the prompt, then the maintainers' posts.
// Everything else moved off the home page but is still published: /index.md and /llms.txt carry the full story;
// /why.md, /compare.md, /keys.md, /protocol, /packs and the docs carry the details.
export default function Lab() {
  return (
    <MinimalShell>
      <section className="relative isolate flex min-h-[100svh] items-center">
        <HeroField />
        <div aria-hidden="true" className="lp-grain pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,rgba(18,20,25,0.1),rgba(18,20,25,0.78)_72%,#121419)]" />
        <div className="relative mx-auto w-full max-w-[72rem] px-4 pb-20 pt-28 sm:px-8">
          <h1 className="sr-only">{`LogicPacks: ${HERO.category.charAt(0).toLowerCase()}${HERO.category.slice(1)}`}</h1>
          <HeroPrompt items={PROMPT_LINES} />
          <UrlSwap />
          {/* The agent wedge (Waleed 2026-12-05): the category line is the one small line under the bar. */}
          <p data-testid="category" className="mt-7 text-center font-display text-[18px] italic text-[#ECE8DF] sm:text-[21px]" style={{ fontVariationSettings: '"opsz" 24' }}>
            {HERO.category}
          </p>
          <p data-testid="proof" className="mx-auto mt-3 max-w-[44rem] text-center text-[14px] leading-relaxed text-[#8C8A85] sm:text-[15px]">{PROOF} {EARLY_USERS} {SECURITY_PROOF}</p>
          <p data-testid="trust-line" className="mt-2 text-center text-[14px] text-[#8C8A85] sm:text-[15px]">
            <Link to="/docs/security" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">{TRUST_LINE}</Link>
          </p>
        </div>
      </section>

      <section id="how" aria-labelledby="how-title" className="relative mx-auto w-full max-w-[72rem] px-4 pb-20 sm:px-8 sm:pb-28">
        <h2 id="how-title" className="font-display text-[36px] leading-[1.05] tracking-[-0.02em] text-[#ECE8DF] sm:text-[54px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
          From a GitHub link to a pack.
        </h2>
        <div className="mt-10 overflow-hidden rounded-[22px] border border-[#2A2D35]"><ConverterLoop /></div>
        <p className="mt-4 text-[14px] text-[#8C8A85]">
          {CONVERTER.live ? <>Try it: <a href="/Tech-Realm/pack-protocol" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">logicpacks.io/Tech-Realm/pack-protocol</a>. With your agent: <code className="font-mono text-[13px] text-[#ECE8DF]">{AGENT_ADD}</code>. </> : 'The converter is being tested; this shows how it will work. '}
          <a href="/docs/packs" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">Read the pack format</a>
        </p>
      </section>

      <section id="flood" aria-labelledby="flood-title" className="relative mx-auto w-full max-w-[72rem] px-4 pb-24 pt-8 sm:px-8 sm:pb-32">
        <h2 id="flood-title" className="max-w-[18ch] font-display text-[36px] leading-[1.05] tracking-[-0.02em] text-[#ECE8DF] sm:text-[54px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
          {FLOOD_INTRO.title}
        </h2>
        <p className="mt-5 max-w-[40rem] text-[17px] leading-relaxed text-[#8C8A85]">{FLOOD_INTRO.text}</p>
        <div className="mt-10"><Flood /></div>
      </section>
      <FromUs />
    </MinimalShell>
  );
}
