import { useEffect, useState } from 'react';
import LabShell, { Copy, Label, mono, serif } from '../components/LabShell';
import HeroField from '../components/HeroField';
import { TEMPLATES, TEMPLATES_LEAD, TEMPLATES_TITLE, startPrompt } from '../templates';

// /templates: starter apps with a pack. The markdown twin (/templates.md) is the prerendered page.
const link = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

function StartButton({ t }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      data-md-skip="true"
      onClick={() => navigator.clipboard?.writeText(startPrompt(t)).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }, () => {})}
      className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-[#0f0f0e] transition-[transform,background] duration-300 hover:-translate-y-px hover:bg-white"
    >
      {done ? 'Copied: paste it to your agent' : 'Give this to your agent'}
    </button>
  );
}

function Card({ t, i }) {
  const [shown, setShown] = useState(false);
  useEffect(() => { const id = setTimeout(() => setShown(true), 60 + i * 70); return () => clearTimeout(id); }, [i]);
  return (
    <li
      data-testid="template"
      className={`flex flex-col overflow-hidden rounded-[22px] border border-line bg-[#161616] transition-[opacity,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${shown ? 'opacity-100' : 'translate-y-3 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'}`}
    >
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className={`${mono} text-faint`}>{t.kind}</p>
        <h2 style={serif} className="mt-3 text-[30px] leading-[1.05] text-ink">{t.name}</h2>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{t.what}</p>
        <p className="mt-4 text-[13px] text-muted">{t.stack}</p>
        <p className="mt-2 text-[13px] text-muted">
          {t.keys.length ? <>Keys (mocked until you add yours): {t.keys.map(([k], j) => <span key={k}>{j ? ', ' : ''}<code className="font-mono text-[12px] text-ink">{k}</code></span>)}</> : 'No keys needed.'}
        </p>
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-[#111] py-2.5 pl-4 pr-2">
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-ink"><span className="select-none text-faint">$ </span>{t.run}</code>
          <Copy text={t.run} />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px]">
          <StartButton t={t} />
          <a href={`/${t.repo}/edit`} className={link}>Start from this</a>{' '}
          <a href={`/${t.repo}`} className={link}>As a pack</a>{' '}
          <a href={`https://github.com/${t.repo}`} className={link}>GitHub</a>
        </div>
      </div>
      {/* Visual first on screen, text first in the DOM (and in the markdown twin). */}
      <div className="order-first border-b border-line bg-[#0e0e0e]">
        <img src={`/shots/templates/${t.slug}.webp`} alt={t.alt} width="960" height="600" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
      </div>
    </li>
  );
}

export default function Templates() {
  return (
    <LabShell>
      <section className="relative overflow-hidden">
        <HeroField />
        <div className="relative mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
          <Label>Templates</Label>
          <h1 data-testid="templates-title" style={serif} className="mt-8 max-w-[16ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{`${TEMPLATES_TITLE}.`}</h1>
          <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-ink">{TEMPLATES_LEAD}</p>
          <p className="mt-3 max-w-[42rem] text-[15px] leading-relaxed text-muted">
            Start from this opens the template's Edit page: one command forks it to your GitHub with your own login, sets it up on local mocks and keeps a credit line to the original. Free and open source (MIT). No account.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-site px-4 pb-16 sm:px-8">
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {TEMPLATES.map((t, i) => <Card key={t.repo} t={t} i={i} />)}
        </ul>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <h2 style={serif} className="text-[30px] leading-[1.1] text-ink sm:text-[40px]">What every template has</h2>
        <ul className="mt-6 grid max-w-[60rem] gap-x-10 gap-y-3 text-[15px] leading-relaxed text-muted sm:grid-cols-2">
          <li className="border-l border-line pl-4"><span className="text-ink">One command, no keys.</span> Paid APIs have built-in mocks with demo data, and the app shows when it runs on a mock.</li>
          <li className="border-l border-line pl-4"><span className="text-ink">A pack.</span> <code className="font-mono text-[13px]">.logicpacks/</code> with the rules and commands your agent needs, and it converts on logicpacks.io like any repo.</li>
          <li className="border-l border-line pl-4"><span className="text-ink">A design Super Skill.</span> make-it-look-great: the look, type, motion rules and a checklist your agent follows when it restyles the app.</li>
          <li className="border-l border-line pl-4"><span className="text-ink">AGENTS.md and an Edit button.</span> So the next person can make their own flavour with their agent, with credit to yours.</li>
        </ul>
        <p className="mt-8 max-w-[42rem] text-[15px] leading-relaxed text-muted">
          Have a repo already? Swap github.com for logicpacks.io in its URL to get its pack. New to agents? <a href="/learn" className={link}>Take the free course</a>.
        </p>
      </section>
    </LabShell>
  );
}
