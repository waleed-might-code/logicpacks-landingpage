import { useEffect, useRef, useState } from 'react';
import { PROMPT_LEAD, promptFor } from '../handover';
import { haptic } from '../lib/motion';

// The home hero (Waleed 2026-12-05): one very large prompt, "Use logicpacks.io to ▍…", that types a line, holds it,
// deletes it and types the next. It reads like an agent's input: the lead is plain, the typed ending is set in the
// serif, the caret is a solid amber block. Pauses while hovered or focused. Under prefers-reduced-motion the whole
// line shows at once and nothing moves; the dots below still switch lines.
// SSR and no-JS read the first full line (n starts at its length).
const TYPE_MIN = 34;
const TYPE_JITTER = 52;
const HOLD = 2300;
const ERASE = 15;
const GAP = 380;

export default function HeroPrompt({ items, children, compact = false }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(items[0]?.length ?? 0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const [copied, setCopied] = useState(false);
  const phase = useRef('hold');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    setStill(!!mq?.matches);
    const on = (e) => setStill(e.matches);
    mq?.addEventListener?.('change', on);
    return () => mq?.removeEventListener?.('change', on);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || items.length < 2 || still || paused) return undefined;
    const full = items[i].length;
    let t;
    if (phase.current === 'hold') t = setTimeout(() => { phase.current = 'erase'; setN((x) => x - 1); }, HOLD);
    else if (phase.current === 'erase') {
      if (n > 0) t = setTimeout(() => setN((x) => x - 1), ERASE);
      else t = setTimeout(() => { phase.current = 'type'; setI((x) => (x + 1) % items.length); }, GAP);
    } else if (n < full) t = setTimeout(() => setN((x) => x + 1), TYPE_MIN + Math.random() * TYPE_JITTER);
    else { phase.current = 'hold'; t = setTimeout(() => setN(full), 0); }
    return () => clearTimeout(t);
  }, [i, n, paused, still, items]);

  const pick = (k) => { phase.current = 'hold'; setI(k); setN(items[k].length); };
  const text = items[i] ?? '';
  const shown = still ? text : text.slice(0, n);
  const longest = items.reduce((a, b) => (b.length > a.length ? b : a), '');
  const copy = () =>
    navigator.clipboard?.writeText(promptFor(text)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }, () => {});

  // Glyphs come from data-t via CSS (::before), so they are not in the page text; see the example list below.
  // The caret is the typed span's own ::after (lp-tcaret), so no element jumps when a line wraps or empties (CLS ~0).
  const line = (body, caret, blink = false) => (
    <>
      <span className={`lp-attr ${compact ? 'font-mono text-[0.8em]' : 'font-sans font-[350]'} text-[#8C8A85]`} data-t={`${compact ? '$ ' : ''}${PROMPT_LEAD}\u00a0`} />
      <span className={`lp-attr ${compact ? 'px-font' : 'font-display'} text-[#ECE8DF] ${caret ? 'lp-tcaret' : ''}`} data-blink={blink ? 'true' : 'false'} style={compact ? undefined : { fontVariationSettings: '"opsz" 144', fontWeight: 360 }} data-t={body} />
    </>
  );

  return (
    <figure
      aria-labelledby="example-caption"
      data-testid="prompt-bar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={compact ? 'px-frame group relative w-full bg-[#2a2f38] p-[2px]' : 'group relative w-full rounded-[30px] border border-[#2A2D35] bg-[#16181E]/80 shadow-[0_40px_140px_-60px_rgba(0,0,0,0.9)] backdrop-blur-md transition-[border-color,box-shadow] duration-500 hover:border-[#F0B44C]/35 hover:shadow-[0_0_0_6px_rgba(240,180,76,0.06),0_40px_160px_-50px_rgba(240,180,76,0.22)] focus-within:border-[#F0B44C]/45 focus-within:shadow-[0_0_0_6px_rgba(240,180,76,0.08),0_40px_160px_-50px_rgba(240,180,76,0.26)]'}
    >
      <div className={compact ? 'px-frame bg-[#12151a] px-5 pb-4 pt-5 sm:px-7 sm:pb-5 sm:pt-6' : 'px-6 pb-5 pt-6 sm:px-11 sm:pb-7 sm:pt-8'}>
        <figcaption id="example-caption" className={`text-[#8C8A85] ${compact ? 'mb-3 font-mono text-[11px] uppercase tracking-[0.16em]' : 'mb-4 text-[13px] sm:mb-6 sm:text-[14px]'}`}>{compact ? 'Ask your agent' : 'Example request, typed to your own agent'}</figcaption>
        {/* One grid cell holds an invisible copy of the longest line, so the box never changes height while typing. */}
        <p className={`grid text-left leading-[1.12] tracking-[-0.015em] ${compact ? 'text-[24px] sm:text-[32px] lg:text-[38px]' : 'text-[34px] sm:text-[52px] lg:text-[64px]'}`} aria-hidden="true">
          <span className="invisible col-start-1 row-start-1">{line(longest, true)}</span>
          <span data-testid="prompt-text-row" data-shown={shown} className="col-start-1 row-start-1">
            {line(shown, true, !(still || paused))}
          </span>
        </p>
        {/* The only text copy of the examples: each once, quoted and labelled as an example. */}
        <ol data-testid="prompt-examples" className="sr-only" aria-label="Example requests">
          {items.map((it) => <li key={it}>{`Example: \u201c${PROMPT_LEAD} ${it}.\u201d`}</li>)}
        </ol>

        <div className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-[#2A2D35] ${compact ? 'mt-5 pt-4' : 'mt-8 pt-5 sm:mt-10'}`}>
          <div className="flex items-center gap-2" role="group" aria-label="Choose an example">
            {items.map((it, k) => (
              <button
                key={it}
                type="button"
                onClick={() => pick(k)}
                aria-label={`Show example ${k + 1} of ${items.length}`}
                aria-pressed={k === i}
                className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0B44C] ${k === i ? 'w-7 bg-[#ECE8DF]' : 'w-2.5 bg-[#3A3E48] hover:bg-[#8C8A85]'}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-4">
            {compact ? null : <span className="hidden text-[14px] text-[#8C8A85] sm:inline">Paste it into Claude Code, Codex, Cursor or any agent</span>}
            <button
              type="button"
              onClick={copy}
              onPointerDown={haptic}
              aria-label="Copy this example as a prompt for your agent"
              className={compact ? 'px-btn px-btn--ghost !py-2.5 !text-[14px]' : 'lp-press rounded-full bg-[#ECE8DF] px-5 py-2.5 text-[15px] font-medium text-[#121419] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0B44C]'}
            >
              {copied ? 'Copied. Paste it into your agent' : 'Copy prompt'}
            </button>
          </div>
        </div>
        {children}
      </div>
    </figure>
  );
}
