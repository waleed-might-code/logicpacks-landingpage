import { useEffect, useRef, useState } from 'react';
import { PROMPT_LEAD, promptFor } from '../handover';

// "Use logicpacks.io to …": the ending is typed in, held, then erased, one example at a time.
// Pauses while hovered or focused; prefers-reduced-motion shows the first example, still.
// Copy copies the current line as a prompt for the reader's own agent.
export default function PromptBar({ items }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(items[0]?.length ?? 0); // characters shown; starts full so SSR/no-JS reads a whole line
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const phase = useRef('hold');
  useEffect(() => {
    if (typeof window === 'undefined' || items.length < 2) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (paused) return undefined;
    const full = items[i].length;
    let t;
    if (phase.current === 'hold') t = setTimeout(() => { phase.current = 'erase'; setN((x) => x - 1); }, 2200);
    else if (phase.current === 'erase') {
      if (n > 0) t = setTimeout(() => setN((x) => x - 1), 18);
      else { phase.current = 'type'; t = setTimeout(() => setI((x) => (x + 1) % items.length), 200); }
    } else if (n < full) t = setTimeout(() => setN((x) => x + 1), 45);
    else { phase.current = 'hold'; t = setTimeout(() => setN(full), 0); }
    return () => clearTimeout(t);
  }, [i, n, paused, items]);
  const text = items[i] ?? '';
  const shown = text.slice(0, n);
  return (
    <div
      data-testid="prompt-bar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="mx-auto flex w-full max-w-[44rem] items-center gap-3 rounded-2xl border border-line bg-[#141413] py-2.5 pl-5 pr-2.5 text-left shadow-[0_0_0_1px_rgba(255,255,255,0.02)]"
    >
      <p className="min-h-[3.2em] min-w-0 flex-1 text-[17px] leading-snug text-ink sm:min-h-0 sm:text-[18px]" aria-live="off">
        <span className="text-muted">{PROMPT_LEAD} </span>
        <span data-testid="prompt-text">{shown}</span>
        <span aria-hidden="true" className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-pulse bg-muted" />
        <span className="sr-only">{`${PROMPT_LEAD} ${text}`}</span>
      </p>
      <button
        type="button"
        aria-label="Copy this as a prompt for your agent"
        onClick={() =>
          navigator.clipboard?.writeText(promptFor(text)).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); }, () => {})
        }
        className="shrink-0 rounded-xl bg-ink px-4 py-2 text-[13px] font-medium text-page hover:bg-white"
      >
        {done ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
