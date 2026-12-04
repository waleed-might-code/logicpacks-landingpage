import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Outcomes from '../components/Outcomes';
import LabShell, { mono, serif } from '../components/LabShell';
import { CONNECT_AGENT, LIVE, PIPX, TELL_AGENT, TELL_EXAMPLES } from '../release';
import { formatVerified, verifiedCount, humanVerifiedCount } from '../stats';
import useStats from '../components/useStats';
import HeroField from '../components/HeroField';

const HEADLINE = ['The', 'shareable', 'domain', 'knowledge', 'layer', 'for', 'AI\u00a0agents.'];

// logicpacks.io home: one line and one copy box. "use logicpacks.io to {task}" types
// through real tasks from our spaces (~2.5 s each); reduced motion shows the first one.
// Everything else lives on /learn.

const HOLD_MS = 1300;
const TYPE_MS = 45;
const ERASE_MS = 22;

function useRollingTask() {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(TELL_EXAMPLES[0]);
  const [still, setStill] = useState(true);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    setStill(false);
    let idx = 0;
    let len = TELL_EXAMPLES[0].length;
    let phase = 'hold';
    let t;
    const tick = () => {
      const task = TELL_EXAMPLES[idx];
      if (phase === 'hold') {
        phase = 'erase';
        t = setTimeout(tick, HOLD_MS);
        return;
      }
      if (phase === 'erase') {
        len -= 1;
        setShown(task.slice(0, len));
        if (len <= 0) {
          idx = (idx + 1) % TELL_EXAMPLES.length;
          setI(idx);
          phase = 'type';
        }
        t = setTimeout(tick, ERASE_MS);
        return;
      }
      const next = TELL_EXAMPLES[idx];
      len += 1;
      setShown(next.slice(0, len));
      if (len >= next.length) phase = 'hold';
      t = setTimeout(tick, TYPE_MS);
    };
    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, []);
  return { task: TELL_EXAMPLES[i], shown, still };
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

export default function Lab() {
  const { task, shown, still } = useRollingTask();
  const stats = useStats();
  const verified = verifiedCount(stats);
  const reviewed = humanVerifiedCount(stats);
  const sentence = `${TELL_AGENT} ${task}`;

  return (
    <LabShell bare>
      <section className="relative flex flex-1 items-center">
        <HeroField />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0f0f0e]" />
        <div className="relative mx-auto w-full max-w-[60rem] px-4 py-28 sm:px-8">
          <p data-testid="kicker" className="mx-auto mb-8 max-w-[34rem] text-center text-[14px] leading-relaxed text-muted sm:text-[15px]">
            <strong className="font-medium text-ink">LogicPacks is the shareable domain knowledge layer for AI agents:</strong> share working skills, notes and packs with your team and their agents, free, with no sign-up.
          </p>
          <h1 style={serif} className="text-center text-[46px] leading-[0.98] text-ink sm:text-[80px] md:text-[96px]">
            <span className="sr-only">The shareable domain knowledge layer for AI&nbsp;agents.</span>
            <span aria-hidden="true">
              {HEADLINE.map((w, i) => (
                <span key={w}>
                  <span className="lp-word" style={{ '--i': i }}>{w}</span>
                  {i < HEADLINE.length - 1 && ' '}
                </span>
              ))}
            </span>
          </h1>
          <p style={{ ...serif, '--d': '520ms' }} className="lp-rise mt-6 text-center text-[22px] italic text-muted sm:text-[28px]">See what AI can do, and how. Share it with a friend, inside Claude.</p>

          <div data-testid="use-cases" className="lp-rise mx-auto mt-12 grid max-w-[52rem] gap-4 sm:grid-cols-2" style={{ '--d': '600ms' }}>
            <div className="rounded-2xl border border-line bg-[#141413]/90 p-5">
              <p className={`${mono} text-[10px] text-faint`}>Share a working project</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink">You have an AI project working, keys and all. Add your friend, and their agent can use it too.</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">Your keys stay in your vault: their agent uses them through your machine and never sees the values. Revoke any time.</p>
            </div>
            <div className="rounded-2xl border border-line bg-[#141413]/90 p-5">
              <p className={`${mono} text-[10px] text-faint`}>Share what works for you</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink">You found an approach that makes life simpler. Share it with your friend straight from Claude Code.</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">Notes and skills go into a shared ledger; their agent reads them. Works in any agent with MCP, from opposite sides of the earth.</p>
            </div>
          </div>

          <div className="lp-rise mx-auto mt-14 max-w-[44rem]" style={{ '--d': '650ms' }}>
            <p className={`${mono} mb-3 text-center text-[10px] text-faint`}>1 · You install it once</p>
            <div data-testid="install" className="mb-3 flex flex-col gap-3 rounded-2xl border border-line bg-[#141413]/90 p-4 sm:flex-row sm:items-center sm:py-3 sm:pl-5 sm:pr-3">
              <code className="min-w-0 flex-1 break-all font-mono text-[14px] text-ink sm:text-[16px]">{PIPX}</code>
              <div className="flex justify-end"><CopyButton text={PIPX} label="Copy the install command" /></div>
            </div>
            <p data-testid="install-ways" className="mb-10 text-center text-[12px] leading-relaxed text-faint">
              Then <code className="font-mono">{CONNECT_AGENT}</code> (or codex, cursor…).{' '}
              {LIVE.macApp && <>Or the <a href="/docs/setup" className="underline decoration-line underline-offset-2 hover:text-muted">Mac app</a>, or </>}
              {!LIVE.macApp && 'Or '}add the <a href="/docs/setup" className="underline decoration-line underline-offset-2 hover:text-muted">Claude.ai / ChatGPT connector</a>, no terminal.
            </p>
            <p className={`${mono} mb-3 text-center text-[10px] text-faint`}>2 · Then ask your agent</p>
            <div data-testid="tell-agent" className="flex flex-col gap-3 rounded-2xl border border-line bg-[#141413]/90 p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] sm:flex-row sm:items-center sm:py-3 sm:pl-5 sm:pr-3">
              <p data-testid="sentence" className="min-h-[4.8em] min-w-0 flex-1 font-mono text-[14px] leading-[1.6] text-muted sm:min-h-[3.2em] sm:text-[17px]">
                <span className="sr-only">Example request a user might type: “{sentence}”</span>
                <span aria-hidden="true">
                  <span className="block sm:inline">{TELL_AGENT} </span>
                  <span data-testid="task" className="text-ink">{still ? task : shown}</span>
                  {!still && <span className="lp-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.2em] bg-ink" />}
                </span>
              </p>
              <div className="flex justify-end"><CopyButton text={sentence} label="Copy the example request" /></div>
            </div>
            <p data-testid="examples-note" className="mt-3 text-center text-[11px] text-faint">Examples of what you can ask once it is installed. A skill on your machine, which you can read or delete, tells your agent to check LogicPacks first.</p>


            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px]">
              <span data-testid="free-line" className={`${mono} text-center text-[10px] tracking-[0.1em] text-faint sm:tracking-[0.18em]`}>No sign-up · no credits · your own machines</span>
              <Link to="/learn" className="text-muted hover:text-ink">Learn more →</Link>
            </div>
            <p data-testid="agent-line" className="mt-10 text-center font-mono text-[11px] text-faint">
              Setup guide: <a href="/setup.md" className="underline decoration-line underline-offset-2 hover:text-muted">https://logicpacks.io/setup.md</a>
            </p>
            <p data-testid="home-trust" className="mx-auto mt-6 max-w-[34rem] text-center text-[13px] leading-relaxed text-faint">
              Why trust it: TechRealm takes responsibility for what is listed.{" "}
              <Link to="/trust" className="text-muted underline decoration-line underline-offset-2 hover:text-ink">How we check what is listed →</Link>
            </p>
            <p data-testid="home-ledger" className="mx-auto mt-3 max-w-[34rem] text-center text-[13px] leading-relaxed text-faint">
              After setup your agent runs the commands; a pack someone else wrote runs only after your yes, and key values never reach the agent.{' '}
              {LIVE.preferences ? 'It remembers how you work: your preferences live in a private ledger every agent reads first.' : <>It remembers your notes in a private ledger (<code className="font-mono">logicpacks note add</code>).</>} Not a developer?{' '}
              <Link to="/for-everyone" className="text-muted underline decoration-line underline-offset-2 hover:text-ink">What happens, step by step →</Link>
            </p>
          </div>
        </div>
      </section>
      <Outcomes />
    </LabShell>
  );
}
