import { useState } from 'react';
import { Link } from 'react-router-dom';
import Outcomes from '../components/Outcomes';
import LabShell, { mono, serif } from '../components/LabShell';
import { LIVE, PIPX } from '../release';
import HeroField from '../components/HeroField';

// logicpacks.io home (Waleed, 2026-12-04): problem, fix, 3 steps, real outcomes, badge. Short and plain.

export const STEPS = [
  ['Pack it', 'Put your working project in a pack: the scripts, the steps and the checks.', 'logicpacks push'],
  ['Share it', 'Add your friend or co-founder by their @handle. Share a key too if they need it.', 'logicpacks share my-project @friend'],
  ['Their agent runs it', 'They accept, and their agent (Claude Code, Codex, Cursor and others) can use it. Your keys stay on your machine.', 'logicpacks run --pack my-project'],
];

// Plain requests that work today (lp 1.0.14): key shares are use-only, expire and can be revoked.
export const SAY = [
  ['Give @sara my Stripe key for 1 day', 'logicpacks share STRIPE_KEY @sara --ttl 1d'],
  ['Give my developers temporary keys for today', 'logicpacks share OPENAI_KEY @dev --ttl 1d'],
  ['Share the calling pack with @jack', 'logicpacks share calling @jack'],
  ['See who has access', 'logicpacks grants'],
];
// With the team-handover pack (lp + gh). Shown once that pack is live; the row stays at 6.
export const SAY_TEAM = [
  ['Add @shivam to the repo', 'team-handover pack'],
  ['Catch me up on what the team pushed', 'team-handover pack'],
];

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

export default function Lab() {
  return (
    <LabShell bare>
      <section className="relative">
        <HeroField />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0f0f0e]" />
        <div className="relative mx-auto w-full max-w-[52rem] px-4 pb-16 pt-28 sm:px-8">
          <h1 style={serif} className="text-center text-[44px] leading-[1.0] text-ink sm:text-[72px]">
            The shareable domain knowledge layer for AI&nbsp;agents.
          </h1>
          <p data-testid="subline" style={serif} className="mt-6 text-center text-[20px] italic text-muted sm:text-[26px]">
            The easiest way to hand over your AI project to a friend or co-founder.
          </p>

          <div className="mx-auto mt-12 max-w-[38rem] space-y-3 text-center text-[17px] leading-relaxed">
            <p data-testid="problem" className="text-muted">Handing over an AI setup means sending keys, docs, scripts and long explanations. It still breaks.</p>
            <p data-testid="fix" className="text-ink">Pack it once, and they (or their agent) can use it right away. Your keys stay yours.</p>
          </div>

          <ol data-testid="steps" className="mt-12 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([title, text, cmd], i) => (
              <li key={title} className="flex flex-col rounded-2xl border border-line bg-[#141413]/90 p-5">
                <span className={`${mono} text-[10px] text-faint`}>{i + 1}</span>
                <span className="mt-2 text-[17px] text-ink">{title}</span>
                <span className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{text}</span>
                <code className="mt-4 block break-all font-mono text-[12px] text-faint">{cmd}</code>
              </li>
            ))}
          </ol>

          <div data-testid="just-say-it" className="mt-10">
            <p className={`${mono} text-center text-[10px] text-faint`}>Just say it to your agent</p>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">
              {[...SAY, ...(LIVE.teamHandover ? SAY_TEAM : [])].map(([say, cmd]) => (
                <li key={say} title={cmd} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted">
                  &ldquo;{say}&rdquo; <code className="ml-1 font-mono text-[11px] text-faint">{cmd}</code>
                </li>
              ))}
            </ul>
          </div>

          <div data-testid="install" className="mx-auto mt-10 flex max-w-[30rem] items-center gap-3 rounded-2xl border border-line bg-[#141413]/90 py-2 pl-5 pr-2">
            <code className="min-w-0 flex-1 font-mono text-[15px] text-ink">{PIPX}</code>
            <CopyButton text={PIPX} label="Copy the install command" />
          </div>
          <p data-testid="free-line" className="mt-4 text-center text-[13px] text-faint">
            Free. macOS and Linux.{' '}
            <Link to="/docs/setup" className="underline decoration-line underline-offset-2 hover:text-muted">Setup guide</Link>
            {' · '}
            <Link to="/trust" className="underline decoration-line underline-offset-2 hover:text-muted">Why trust it</Link>
          </p>
        </div>
      </section>
      <Outcomes />
    </LabShell>
  );
}
