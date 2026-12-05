import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LabShell, { mono, serif } from '../components/LabShell';
import { LIVE, PIPX } from '../release';
import HeroField from '../components/HeroField';
import Flood from '../components/Flood';
import { BELIEF, CLOSING, CONVERTER, DIGEST, FLOOD_INTRO, HERO, HOW, PACK_DEF, PROBLEM, KEYS, OPEN, PROMPT_LINES, TODAY, WHY_NOT, WORKS_WITH } from '../handover';
import PromptBar from '../components/PromptBar';
import { BrandMark } from '../components/BrandIcons';
import { CONNECT_AGENT, MCP_CONNECTOR } from '../release';
import { PACKS } from '../packsData';

// logicpacks.io home (Waleed, 2026-12-05): packs are guardrails for agentic programming.
// Hero, problem, belief, the flood, what a pack is (vs a digest), how it works, packs, what works today, close.

// Plain requests that work today (lp 1.0.14): key shares are use-only, expire and can be revoked.
export const SAY = [
  ['Give @sara my Stripe key for 1 day', 'logicpacks share STRIPE_KEY @sara --ttl 1d'],
  ['Give my developers temporary keys for today', 'logicpacks share OPENAI_KEY @dev --ttl 1d'],
  ['Share the calling pack with @jack', 'logicpacks share calling @jack'],
  ['See who has access', 'logicpacks grants'],
];
export const SAY_TEAM = [
  ['Add @shivam to the repo', 'team-handover pack'],
  ['Catch me up on what the team pushed', 'team-handover pack'],
];

function SayIt({ items }) {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let t2;
    const id = setInterval(() => {
      setOn(false);
      t2 = setTimeout(() => { setI((n) => (n + 1) % items.length); setOn(true); }, 300);
    }, 2500);
    return () => { clearInterval(id); clearTimeout(t2); };
  }, [items.length]);
  const [say, cmd] = items[i];
  return (
    <div data-testid="just-say-it" className="rounded-2xl border border-line bg-[#141413] px-5 py-4">
      <p className={`${mono} text-[10px] text-faint`}>Just say it to your agent</p>
      <div aria-live="polite" className={`mt-3 min-h-[4.5rem] transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0'}`}>
        <p data-testid="say" className="text-[17px] leading-snug text-ink">&ldquo;{say}&rdquo;</p>
        <code data-testid="say-cmd" className="mt-2 block break-all font-mono text-[12px] text-faint">{cmd}</code>
      </div>
    </div>
  );
}

function CopyButton({ text, label }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() =>
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        }, () => {})
      }
      className="shrink-0 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-page hover:bg-white"
    >
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

function Install({ testid = 'install' }) {
  return (
    <div data-testid={testid} className="flex max-w-[30rem] items-center gap-3 rounded-2xl border border-line bg-[#141413]/90 py-2 pl-5 pr-2">
      <code className="min-w-0 flex-1 font-mono text-[15px] text-ink">{PIPX}</code>
      <CopyButton text={PIPX} label="Copy the install command" />
    </div>
  );
}

function Block({ id, n, label, title, children, wide = false }) {
  return (
    <section id={id} data-testid={`sec-${id}`} className={`mx-auto w-full ${wide ? 'max-w-[72rem]' : 'max-w-[60rem]'} scroll-mt-24 px-4 py-16 sm:px-8 sm:py-20`}>
      <p className={`${mono} text-[10px] text-faint`}>{n} · {label}</p>
      <h2 style={serif} className="mt-4 max-w-[22ch] text-[34px] leading-[1.05] text-ink sm:text-[48px]">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Headline({ below = false }) {
  return (
    <>
      <h1 style={serif} className={`${below ? 'mt-10' : 'mt-6'} text-[44px] leading-[1.0] text-ink sm:text-[72px]`}>{HERO.headline}</h1>
      <p data-testid="subline" className="mx-auto mt-5 max-w-[38rem] text-[17px] leading-relaxed text-muted sm:text-[20px]">{HERO.subline}</p>
    </>
  );
}

function WorksWith() {
  return (
    <section data-testid="works-with" className="mx-auto w-full max-w-[64rem] px-4 pb-6 sm:px-8">
      <p className={`${mono} text-center text-[10px] text-faint`}>Works with your agent, through MCP or the logicpacks CLI</p>
      <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-4">
        {WORKS_WITH.map((t) => (
          <li key={t.name} className="flex items-center gap-2 text-[14px] text-muted" title={t.tested ? 'Tested end to end' : t.supported ? 'Config verified' : t.beta ? 'Beta' : 'Through MCP or the CLI'}>
            {t.mark ? <BrandMark slug={t.mark} title={t.name} className="h-4 w-4" /> : null}
            <span>{t.name}</span>
            {t.beta ? <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Beta</span> : null}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-[12px] text-faint">Tested end to end: Claude Code, Codex and OpenCode. Cursor and Gemini CLI: config verified. Names and marks belong to their owners; no partnership implied.</p>
    </section>
  );
}

export default function Lab() {
  // Hero order (Waleed 2026-12-05): headline above or below the prompt bar. ?hero=below previews the other order.
  const [layout, setLayout] = useState(HERO.layout);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('hero');
    if (q === 'above' || q === 'below') setLayout(q);
  }, []);
  return (
    <LabShell bare>
      <section className="relative">
        <HeroField />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0f0f0e]" />
        <div className="relative mx-auto w-full max-w-[52rem] px-4 pb-20 pt-28 text-center sm:px-8">
          <p data-testid="kicker" className={`${mono} text-[11px] text-muted`}>{HERO.kicker}</p>
          {layout === 'above' ? <Headline /> : null}
          <div className={layout === 'above' ? 'mt-10' : 'mt-8'}><PromptBar items={PROMPT_LINES} /></div>
          {layout === 'below' ? <Headline below /> : null}
          <p data-testid="category" className="mx-auto mt-6 max-w-[40rem] text-[15px] leading-relaxed text-muted"><span className="text-ink">{HERO.category}</span> {HERO.categoryLine}</p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <Install />
            <div data-testid="connect" className="flex max-w-[34rem] flex-col items-center gap-1 text-[13px] text-faint">
              <span>Connect your agent: <code className="font-mono text-[12px] text-muted">{CONNECT_AGENT}</code></span>
              <span>or add <code className="font-mono text-[12px] text-muted">{MCP_CONNECTOR}</code> as a connector in Claude.ai or ChatGPT (Beta)</span>
            </div>
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-[14px]">
              <Link to="/packs" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">Browse {PACKS.packs.length} public packs</Link>
              <a href="#how" className="text-muted underline decoration-line underline-offset-4 hover:text-ink">How it works</a>
              <Link to="/trust" className="text-muted underline decoration-line underline-offset-4 hover:text-ink">Why trust it</Link>
            </div>
            <p data-testid="free-line" className="text-[13px] text-faint">Free. macOS and Linux. No sign-up.</p>
          </div>
        </div>
      </section>

      <section id="why-not" data-testid="why-not" className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-4 sm:px-8">
        <h2 style={serif} className="text-center text-[30px] leading-[1.1] text-ink sm:text-[40px]">{WHY_NOT.title}</h2>
        <ol className="mt-8 divide-y divide-line border-y border-line">
          {WHY_NOT.rows.map((r) => (
            <li key={r.k} data-status={r.status} className="py-4 text-[15px] leading-relaxed text-muted sm:text-[16px]">
              <strong className="font-medium text-ink">{r.k}.</strong> {r.text}
              {r.note ? <span className="ml-2 whitespace-nowrap rounded-full border border-line px-2 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{r.note}</span> : null}
              {r.status !== 'live' ? <span className="ml-2 whitespace-nowrap rounded-full border border-line px-2 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{r.status === 'beta' ? 'Beta' : 'Coming'}</span> : null}
            </li>
          ))}
        </ol>
        <p data-testid="why-not-honest" className="mt-6 text-center text-[15px] text-faint">{WHY_NOT.honest}</p>
      </section>

      <WorksWith />

      <Block id="keys" n="01" label="Keys" title={KEYS.title}>
        <p className="max-w-[42rem] text-[17px] leading-relaxed text-muted">
          {KEYS.sub}
          <span className="ml-2 whitespace-nowrap rounded-full border border-line px-2 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{KEYS.subNote}</span>
        </p>
        <p data-testid="keys-owner" className="mt-4 max-w-[42rem] text-[16px] font-medium text-ink">{KEYS.owner}</p>
        <div data-testid="keys-flow" className="mt-8 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {KEYS.flow.map((step, i) => (
            <div key={step} className="flex flex-col items-center gap-2 sm:flex-row sm:flex-1">
              <div className={`w-full rounded-xl border px-4 py-3 text-center text-[14px] ${i === 2 ? 'border-muted bg-[#1a1a18] text-ink' : 'border-line bg-[#141413] text-muted'}`}>
                {step}
                {i === 2 ? (
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                    {KEYS.chips.map(([a, b]) => <span key={a} className="rounded-full bg-[#262624] px-2 py-0.5 font-mono text-[11px] text-ink">{a}: {b}</span>)}
                  </div>
                ) : null}
              </div>
              {i < KEYS.flow.length - 1 ? <span aria-hidden="true" className="text-faint sm:px-1">&rarr;</span> : null}
            </div>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-faint">Illustration: endpoint rules like these are coming; host rules work today.</p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-3">
          {KEYS.asks.map((a) => (
            <li key={a.text} className="rounded-xl border border-line bg-[#141413] px-4 py-3 text-[14px] text-ink">
              <span className="text-muted">Use logicpacks.io to </span>{a.text}
              {a.status !== 'live' ? <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{a.status === 'beta' ? 'Beta' : 'Coming'}</span> : null}
            </li>
          ))}
        </ul>
        <p data-testid="keys-live" className="mt-6 max-w-[44rem] text-[15px] leading-relaxed text-muted">{KEYS.live}</p>
        <p className="mt-2 max-w-[44rem] text-[13px] leading-relaxed text-faint">{KEYS.coming}</p>
      </Block>

      <Block id="problem" n="02" label="The problem" title={PROBLEM.title}>
        <ol className="grid gap-4 sm:grid-cols-2">
          {PROBLEM.points.map(([t, d], i) => (
            <li key={t} className={`rounded-2xl border border-line bg-[#141413]/90 p-5 ${i === PROBLEM.points.length - 1 ? 'sm:col-span-2' : ''}`}>
              <p className="text-[17px] text-ink">{t}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </Block>

      <Block id="belief" n="03" label="What we believe" title={BELIEF.title}>
        <p className="max-w-[40rem] text-[18px] leading-relaxed text-muted">{BELIEF.text}</p>
      </Block>

      <Block id="flood" n="04" label="The flood" title={FLOOD_INTRO.title} wide>
        <p className="mb-8 max-w-[40rem] text-[17px] leading-relaxed text-muted">{FLOOD_INTRO.text}</p>
        <Flood />
      </Block>

      <Block id="pack" n="05" label="What a pack is" title={HERO.tagline}>
        <p data-testid="pack-def" className="max-w-[44rem] text-[19px] leading-relaxed text-ink">{PACK_DEF}</p>
        <p data-testid="digest-line" className="mt-8 max-w-[44rem] text-[17px] leading-relaxed text-muted">{DIGEST.line}</p>
        <div className="mt-6 overflow-x-auto">
          <table data-testid="digest-table" className="w-full min-w-[34rem] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line text-faint">
                <th className="py-2 pr-4 font-normal">Tool</th>
                <th className="py-2 pr-4 font-normal">URL swap</th>
                <th className="py-2 font-normal">What the agent gets</th>
              </tr>
            </thead>
            <tbody>
              {DIGEST.rows.map((r) => (
                <tr key={r.name} className="border-b border-line align-top">
                  <td className="py-3 pr-4 text-ink">{r.url ? <a href={r.url} className="underline decoration-line underline-offset-2">{r.name}</a> : r.name}</td>
                  <td className="py-3 pr-4 font-mono text-[12px] text-muted">{r.swap}</td>
                  <td className="py-3 text-muted">{r.own ? <>{r.gives}. Its site: &ldquo;{r.own}&rdquo;</> : r.gives}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12px] text-faint">GitIngest and GitReverse checked on {DIGEST.checked}; quotes are from their home pages. Both are useful; a pack builds on the same idea.</p>
      </Block>

      <Block id="how" n="06" label="How it works" title="From a GitHub link to a pack.">
        <ol data-testid="how-steps" className="grid gap-4 sm:grid-cols-5">
          {HOW.map(([t, d, code], i) => (
            <li key={t} className="flex flex-col rounded-2xl border border-line bg-[#141413]/90 p-5">
              <span className={`${mono} text-[10px] text-faint`}>{i + 1}</span>
              <span className="mt-2 text-[16px] text-ink">{t}</span>
              <span className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{d}</span>
              {code ? <code className="mt-4 block break-all font-mono text-[11px] text-faint">{code}</code> : null}
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <span className="rounded-full border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{CONVERTER.label}</span>
          {CONVERTER.live ? (
            <a data-testid="converter-cta" href="/github.com" className="rounded-full bg-ink px-5 py-2 text-[14px] font-medium text-page hover:bg-white">Convert a repository</a>
          ) : (
            <span data-testid="converter-cta" aria-disabled="true" className="rounded-full border border-line px-5 py-2 text-[14px] text-muted">{CONVERTER.soon}</span>
          )}
          <Link to={CONVERTER.docs} className="text-[14px] text-muted underline decoration-line underline-offset-4 hover:text-ink">Read the pack format</Link>
        </div>
      </Block>

      <Block id="packs" n="07" label="Packs" title="Public packs, with their usage.">
        <p className="max-w-[40rem] text-[17px] leading-relaxed text-muted">
          {PACKS.packs.length} public packs in {PACKS.spaces} spaces. Each shows its level (as the registry reports it), the keys it needs (names only), how many people use it and a one-line install.
        </p>
        <Link to="/packs" className="mt-6 inline-block rounded-full bg-ink px-5 py-2 text-[14px] font-medium text-page hover:bg-white">Browse packs</Link>
      </Block>

      <Block id="today" n="08" label="Works today" title="What you can use now.">
        <div className="grid gap-6 sm:grid-cols-2">
          <ul className="grid gap-4">
            {TODAY.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line bg-[#141413]/90 p-5">
                <p className="text-[16px] text-ink">{t}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-4">
            <SayIt items={[...SAY, ...(LIVE.teamHandover ? SAY_TEAM : [])]} />
            <p className="text-[13px] leading-relaxed text-faint">
              <Link to="/docs/setup" className="underline decoration-line underline-offset-2 hover:text-muted">Setup guide</Link>
              {' · '}
              <Link to="/learn" className="underline decoration-line underline-offset-2 hover:text-muted">Learn more</Link>
            </p>
          </div>
        </div>
      </Block>

      <Block id="open" n="09" label="Open protocol" title={OPEN.title}>
        <p data-testid="open-text" className="max-w-[44rem] text-[17px] leading-relaxed text-muted">{OPEN.text}</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {OPEN.cards.map((c) => (
            <li key={c.title} className="flex flex-col rounded-2xl border border-line bg-[#141413]/90 p-5">
              <p className="text-[17px] text-ink">{c.title}</p>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{c.text}</p>
              <a href={c.href} className="mt-4 text-[14px] text-ink underline decoration-line underline-offset-4 hover:decoration-ink">{c.cta}</a>
            </li>
          ))}
        </ul>
      </Block>

      <section data-testid="closing" className="mx-auto w-full max-w-[52rem] px-4 pb-24 pt-10 text-center sm:px-8">
        <h2 style={serif} className="text-[38px] leading-[1.05] text-ink sm:text-[56px]">{CLOSING}</h2>
        <div className="mt-8 flex justify-center"><Install testid="install-closing" /></div>
        <div className="mt-10 flex justify-center">
          <a href="https://logicpacks.io" aria-label="Built with LogicPacks"><img src="/badge/built-with-logicpacks-dark.svg" alt="Built with LogicPacks" width="176" height="28" /></a>
        </div>
        <p data-testid="built-with-home" className="mt-3 text-[12px] text-faint">
          Used by <a href="https://bringit.now" className="underline decoration-line underline-offset-2">bringit</a> and <a href="https://doless.work" className="underline decoration-line underline-offset-2">DoLess</a>.
        </p>
      </section>
    </LabShell>
  );
}
