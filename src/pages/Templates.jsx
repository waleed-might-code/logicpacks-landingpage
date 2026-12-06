import { useEffect, useState } from 'react';
import { MinimalShell, Copy } from '../components/LabShell';
import HeroField from '../components/HeroField';
import { Sprite } from '../components/Pixel';
import { haptic } from '../lib/motion';
import { TEMPLATES, TEMPLATES_LEAD, TEMPLATES_TITLE, startPrompt, RUN_IN_LP_LIVE, RUN_AGENTS, runInLpUrl } from '../templates';

// /templates: starter apps with a pack, in the home v2 pixel theme (--px-* tokens in src/index.css).
// The markdown twin (/templates.md) is the prerendered page.
const link = 'font-mono text-[13px] text-[#9a978f] underline decoration-[#2a2f38] underline-offset-4 hover:text-[#ece8df] hover:decoration-[#ece8df]';
const SPRITE = { 'starter-fullstack': 'server', 'starter-saas': 'key', 'starter-landing': 'code', 'starter-portfolio': 'scroll', 'starter-pwa': 'chip', 'starter-ai-chat': 'bot', 'starter-saas-landing': 'code', 'starter-book': 'scroll' };

function StartButton({ t }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      data-md-skip="true"
      onPointerDown={haptic}
      onClick={() => navigator.clipboard?.writeText(startPrompt(t)).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }, () => {})}
      className="px-btn"
    >
      {done ? 'Copied: paste it to your agent' : 'Give this to your agent'}
    </button>
  );
}

// Hidden until RUN_IN_LP_LIVE (src/templates.js). A link plus a small agent picker; OpenCode is the default (no login).
function RunInLp({ t }) {
  const [agent, setAgent] = useState(RUN_AGENTS[0][0]);
  return (
    <span data-testid="template-run" data-md-skip="true" className="flex flex-wrap items-center gap-2">
      <a href={runInLpUrl(t, agent)} className="px-btn px-btn--ghost">Run in LogicPacks</a>
      <label className="sr-only" htmlFor={`run-agent-${t.slug}`}>Agent</label>
      <select id={`run-agent-${t.slug}`} value={agent} onChange={(e) => setAgent(e.target.value)} className="h-11 border-2 border-[#2a2f38] bg-[#07090b] px-2 font-mono text-[12px] text-[#ece8df]">
        {RUN_AGENTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </span>
  );
}

function Card({ t, i }) {
  // The first row paints with the HTML (it holds the LCP image); later cards fade in after hydration.
  const [shown, setShown] = useState(i < 3);
  useEffect(() => { const id = setTimeout(() => setShown(true), 60 + i * 70); return () => clearTimeout(id); }, [i]);
  return (
    <li
      data-testid="template"
      className={`px-frame flex flex-col bg-[#2a2f38] p-[2px] transition-[opacity,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${shown ? 'opacity-100' : 'translate-y-3 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'}`}
    >
      <div className="px-frame flex flex-1 flex-col" style={{ background: 'var(--px-stitch), #12151a' }}>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="px-kicker">{t.kind}</p>
            <Sprite name={SPRITE[t.slug] || 'box'} scale={2} />
          </div>
          <h2 className="px-font mt-4 text-[28px] leading-[1.05] text-[#ece8df]">{t.name}</h2>
          <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#9a978f]">{t.what}</p>
          <p className="mt-4 font-mono text-[12px] text-[#9a978f]">{t.stack}</p>
          <p className="mt-2 text-[13px] text-[#9a978f]">
            {t.keys.length ? <>Keys (mocked until you add yours): {t.keys.map(([k], j) => <span key={k}>{j ? ', ' : ''}<code className="font-mono text-[12px] text-[#efb548]">{k}</code></span>)}</> : 'No keys needed.'}
          </p>
          <div className="mt-4 flex items-center gap-3 border-2 border-[#2a2f38] bg-[#07090b] py-2 pl-4 pr-2">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-[#ece8df]"><span className="select-none text-[#5e636c]">$ </span>{t.run}</code>
            <Copy text={t.run} />
          </div>
          {t.demo && <p className="mt-3 text-[13px] leading-relaxed text-[#9a978f]"><span className="text-[#7fd08a]">Live demo, no keys.</span> {t.demoNote}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {t.demo && <a href={t.demo} target="_blank" rel="noopener" data-testid="template-demo" className="px-btn px-btn--ghost">Live demo</a>}
            {RUN_IN_LP_LIVE && <RunInLp t={t} />}
            <StartButton t={t} />
            <a href={`/${t.repo}/edit`} className={link}>Start from this</a>{' '}
            <a href={`/${t.repo}`} className={link}>As a pack</a>{' '}
            <a href={`https://github.com/${t.repo}`} className={link}>GitHub</a>
          </div>
        </div>
        {/* Visual first on screen, text first in the DOM (and in the markdown twin). */}
        <div className="order-first border-b-2 border-[#2a2f38] bg-[#07090b]">
          <img src={`/shots/templates/${t.slug}.webp`} srcSet={`/shots/templates/${t.slug}-480.webp 480w, /shots/templates/${t.slug}.webp 960w`} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" alt={t.alt} width="960" height="600" loading={i < 3 ? 'eager' : 'lazy'} fetchpriority={i === 0 ? 'high' : 'auto'} decoding={i === 0 ? 'sync' : 'async'} className="aspect-[16/10] w-full object-cover object-top" />
        </div>
      </div>
    </li>
  );
}

export default function Templates() {
  return (
    <MinimalShell>
      <section className="relative isolate overflow-hidden">
        <HeroField />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_30%_45%,rgba(11,13,16,0.35),rgba(11,13,16,0.85)_72%,#0b0d10)]" />
        <div className="relative mx-auto max-w-[76rem] px-5 pb-12 pt-32 sm:px-8 md:pt-40">
          <div className="flex items-end gap-4">
            <Sprite name="bot" scale={4} />
            <p className="px-kicker pb-1">Templates</p>
          </div>
          <h1 data-testid="templates-title" className="px-font mt-8 max-w-[18ch] text-[40px] leading-[1.04] text-[#ece8df] sm:text-[64px]">{`${TEMPLATES_TITLE}.`}</h1>
          <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-[#ece8df]">{TEMPLATES_LEAD}</p>
          <p className="mt-3 max-w-[42rem] text-[15px] leading-relaxed text-[#9a978f]">
            Start from this opens the template's Edit page: one command forks it to your GitHub with your own login, sets it up on local mocks and keeps a credit line to the original. Free and open source (MIT). No account.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[76rem] px-5 pb-16 sm:px-8">
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {TEMPLATES.map((t, i) => <Card key={t.repo} t={t} i={i} />)}
        </ul>
      </section>
      <div className="px-dither" style={{ '--c': '#12151a' }} aria-hidden="true" />
      <section className="bg-[#12151a]">
        <div className="mx-auto max-w-[76rem] px-5 py-16 sm:px-8">
          <p className="px-kicker">Inside each one</p>
          <h2 className="px-font mt-5 text-[30px] leading-[1.1] text-[#ece8df] sm:text-[40px]">What every template has</h2>
          <ul className="mt-8 grid max-w-[60rem] gap-x-10 gap-y-5 text-[15px] leading-relaxed text-[#9a978f] sm:grid-cols-2">
            <li className="flex gap-4"><Sprite name="key" scale={2} /><span><span className="text-[#ece8df]">One command, no keys.</span> Paid APIs have built-in mocks with demo data, and the app shows when it runs on a mock.</span></li>
            <li className="flex gap-4"><Sprite name="box" scale={2} /><span><span className="text-[#ece8df]">A pack.</span> <code className="font-mono text-[13px]">.logicpacks/</code> with the rules and commands your agent needs, and it converts on logicpacks.io like any repo.</span></li>
            <li className="flex gap-4"><Sprite name="bot" scale={2} /><span><span className="text-[#ece8df]">A design Super Skill.</span> make-it-look-great: the look, type, motion rules and a checklist your agent follows when it restyles the app.</span></li>
            <li className="flex gap-4"><Sprite name="scroll" scale={2} /><span><span className="text-[#ece8df]">AGENTS.md and an Edit button.</span> So the next person can make their own flavour with their agent, with credit to yours.</span></li>
          </ul>
          <p className="mt-10 max-w-[42rem] text-[15px] leading-relaxed text-[#9a978f]">
            Have a repo already? Swap github.com for logicpacks.io in its URL to get its pack. New to agents? <a href="/learn" className={link}>Take the free course</a>.
          </p>
        </div>
      </section>
    </MinimalShell>
  );
}
