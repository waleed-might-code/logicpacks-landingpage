import { MinimalShell } from '../components/LabShell';
import HeroField from '../components/HeroField';
import HeroPrompt from '../components/HeroPrompt';
import Flood from '../components/Flood';
import ConverterLoop from '../components/ConverterLoop';
import FromUs from '../components/FromUs';
import UrlSwap from '../components/UrlSwap';
import { byTheNumbers } from '../siteStats';
import { Link } from 'react-router-dom';
import { COURSE, MISSION } from '../course';
import { AGENT_ADD, CASE, CONVERTER, FLOOD_INTRO, HERO, HISTORY, NOT_FOR, PITCH, WHEN_TO_USE, PROMPT_LINES, PROOF, SECURITY_PROOF, TRUST_LINE } from '../handover';

// logicpacks.io home (Waleed 2026-12-05 redesign: "remove all the fluff"): the prompt, then the maintainers' posts.
// Everything else moved off the home page but is still published: /index.md and /llms.txt carry the full story;
// /why.md, /compare.md, /keys.md, /protocol, /packs and the docs carry the details.
// "By the numbers" (Waleed 2026-12-05): real figures from public/site-stats.json (scripts/update-stats.py); nothing without data.
function ByTheNumbers() {
  const b = byTheNumbers();
  if (!b) return null;
  return (
    <div data-testid="by-the-numbers" className="mx-auto mt-6 max-w-[46rem]">
      <ul className="grid gap-3 text-center sm:grid-cols-3">
        {b.items.map((i) => (
          <li key={i.id} className="rounded-[14px] border border-[#2A2D35] px-3 py-3">
            <div className="font-display text-[22px] text-[#ECE8DF] sm:text-[26px]">{i.value}</div>
            <div className="mt-1 text-[13px] leading-snug text-[#8C8A85]">{i.label}</div>
            <div className="mt-1 text-[12px] text-[#6E6C68]">{i.note}</div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-center text-[12px] text-[#6E6C68]">{b.source}</p>
    </div>
  );
}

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
          <p data-testid="subline" className="mx-auto mt-3 max-w-[46rem] text-center text-[15px] leading-relaxed text-[#C9C5BC] sm:text-[17px]">{HERO.subline}</p>
          <p data-testid="when-to-use" className="mx-auto mt-4 max-w-[46rem] border-l-2 border-[#ECE8DF]/50 pl-4 text-left text-[15px] leading-relaxed text-[#ECE8DF] sm:text-[17px]"><span className="font-medium">When to use LogicPacks: </span>{WHEN_TO_USE}</p>
          <p data-testid="proof" className="mx-auto mt-3 max-w-[44rem] text-center text-[14px] leading-relaxed text-[#8C8A85] sm:text-[15px]">{PROOF} {SECURITY_PROOF}</p>
          <p data-testid="trust-line" className="mt-2 text-center text-[14px] text-[#8C8A85] sm:text-[15px]">
            <Link to="/docs/security" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">{TRUST_LINE}</Link>
          </p>
          <ByTheNumbers />
        </div>
      </section>

      <section id="case" aria-labelledby="case-title" className="relative mx-auto w-full max-w-[72rem] px-4 pb-16 sm:px-8 sm:pb-24">
        <h2 id="case-title" className="max-w-[24ch] font-display text-[30px] leading-[1.1] tracking-[-0.02em] text-[#ECE8DF] sm:text-[42px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
          {CASE.title}
        </h2>
        <ol data-testid="case" className="mt-8 grid gap-4 md:grid-cols-3">
          {CASE.options.map(([t, d], i) => (
            <li key={t} className={`rounded-[18px] border p-5 ${i === 2 ? 'border-[#ECE8DF]/40' : 'border-[#2A2D35]'}`}>
              <div className="text-[15px] font-medium text-[#ECE8DF]">{t}</div>
              <p className="mt-2 text-[14px] leading-relaxed text-[#8C8A85]">{d}</p>
            </li>
          ))}
        </ol>
        <ul data-testid="not-for" className="mt-8 space-y-1.5 text-[14px] text-[#8C8A85] sm:text-[15px]">
          {NOT_FOR.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p data-testid="history" className="mt-6 text-[13px] text-[#6E6C68]">{HISTORY}</p>
      </section>

      <section id="how" aria-labelledby="how-title" className="relative mx-auto w-full max-w-[72rem] px-4 pb-20 sm:px-8 sm:pb-28">
        <h2 id="how-title" className="font-display text-[36px] leading-[1.05] tracking-[-0.02em] text-[#ECE8DF] sm:text-[54px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
          How the developer gets started: from a GitHub link to a pack.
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
      {/* The mission (Waleed 2026-12-05) sits under the product, never in place of it. */}
      <section id="mission" aria-labelledby="mission-title" className="relative mx-auto w-full max-w-[72rem] px-4 pb-20 pt-8 sm:px-8 sm:pb-28">
        <h2 id="mission-title" className="max-w-[20ch] font-display text-[36px] leading-[1.05] tracking-[-0.02em] text-[#ECE8DF] sm:text-[54px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
          {MISSION.title}
        </h2>
        <p data-testid="mission" className="mt-5 max-w-[40rem] text-[19px] leading-relaxed text-[#ECE8DF]">{MISSION.lead}</p>
        <p className="mt-3 max-w-[40rem] text-[17px] leading-relaxed text-[#8C8A85]">{MISSION.initiative}</p>
        <ol data-testid="mission-steps" className="mt-8 grid max-w-[60rem] gap-4 md:grid-cols-3">
          {MISSION.steps.map(([t, d], i) => (
            <li key={t} className="rounded-[18px] border border-[#2A2D35] p-5">
              <div className="text-[15px] font-medium text-[#ECE8DF]">{`${i + 1}. ${t}`}</div>
              <p className="mt-2 text-[14px] leading-relaxed text-[#8C8A85]">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 max-w-[40rem] text-[14px] leading-relaxed text-[#8C8A85]">{MISSION.free}</p>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          <Link to={COURSE.path} data-testid="mission-learn" className="text-[#ECE8DF] underline decoration-[#3A3E48] underline-offset-4 hover:decoration-[#ECE8DF]">Take the free course</Link>
          <Link to="/about" className="text-[#8C8A85] underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">About LogicPacks</Link>
        </p>
      </section>
      <section className="relative mx-auto w-full max-w-[72rem] px-4 pb-16 sm:px-8">
        <details data-testid="for-agents" className="rounded-[14px] border border-[#2A2D35] px-5 py-4 text-[14px] text-[#8C8A85]">
          <summary className="cursor-pointer text-[#ECE8DF]">For AI agents &amp; details</summary>
          <dl className="mt-4 space-y-3 leading-relaxed">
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
