import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FREE_LINE, LAUNCH_TOOLS } from '../machines';
import { FREE_TIER_NOTICE } from '../computeNotice';
import { haptic } from '../lib/motion';
import { PackCard } from './Pixel';

// Hero launch cards (Waleed 2026-12-05: "can u have machines provisioned here, so commands to provision and a link").
// The cards that come out of the pack are these: one tool each, started on a free machine in one step. Cards are
// buttons; the chosen one lifts and the panel below shows its command (real text, Copy). The panel keeps a fixed
// height, so picking a card never moves the page. A browser button appears only for a tool whose link works with no
// ssh step first (LAUNCH_TOOLS[].browserLive); none does yet, so each card says how to get the browser link.
// The pop-up is a separate chunk, fetched on the first card that opens one (nothing loads with the page).
const TerminalPopup = lazy(() => import('./TerminalPopup'));
// A tool opens the pop-up only when the Machines agent has confirmed it (popupLive). For testing against the real embed,
// localStorage lp-popup-preview=1 opens it for every tool on this browser only.
const popupOn = (t) => !!t?.run && (t.popupLive || (typeof localStorage !== 'undefined' && localStorage.getItem('lp-popup-preview') === '1'));
const NOTICE_LINE = `${FREE_TIER_NOTICE.split('. ')[0]}.`;

export default function LaunchFan() {
  const [active, setActive] = useState(null);
  const [copied, setCopied] = useState(false);
  const [term, setTerm] = useState(null);
  const lastCard = useRef(null);
  const n = LAUNCH_TOOLS.length;
  const closeTerm = useCallback(() => {
    setTerm(null);
    lastCard.current?.focus();
  }, []);
  const tool = LAUNCH_TOOLS.find((t) => t.id === active);

  const pick = (id, btn) => {
    haptic();
    setCopied(false);
    const t = LAUNCH_TOOLS.find((x) => x.id === id);
    if (popupOn(t)) {
      lastCard.current = btn;
      setActive(id);
      setTerm(t);
      return;
    }
    setActive((a) => (a === id ? null : id));
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tool.cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the command is plain text and can be selected */
    }
  };

  return (
    <div className="px-launch" data-testid="launch">
      <ul className="px-fan" aria-label="Start a tool on a free machine" data-active={active ? 'true' : 'false'}>
        {LAUNCH_TOOLS.map((c, i) => (
          <li key={c.id} className="px-fan__slot" data-slot={c.id} data-on={active === c.id ? 'true' : 'false'} style={{ '--o': i - (n - 1) / 2, '--i': i }}>
            <button
              type="button"
              className="px-fan__btn"
              aria-expanded={active === c.id}
              aria-controls="launch-panel"
              aria-label={`${c.name}: ${c.sub}`}
              onClick={(e) => pick(c.id, e.currentTarget)}
              aria-haspopup={c.popupLive ? 'dialog' : undefined}
            >
              <PackCard card={c} i={i} />
            </button>
          </li>
        ))}
      </ul>
      <div id="launch-panel" className="px-launch__panel px-frame" role="region" aria-live="polite" aria-label="How to start it">
        {!tool ? (
          <p className="px-launch__hint">
            <span className="px-font text-[#ECE8DF]">Pick a card:</span> a free machine opens right here.
          </p>
        ) : tool.href ? (
          <div>
            <p className="px-font text-[20px] text-[#ECE8DF]">{tool.name}</p>
            <p className="mt-1 font-mono text-[12px] text-[#9a978f]">GPUs are separate: apply for a grant, or bring your own provider account.</p>
            <p className="mt-3">
              <Link to={tool.href} className="px-btn" onPointerDown={haptic}>GPU prices and grants <span aria-hidden="true">&gt;</span></Link>
            </p>
          </div>
        ) : (
          <div>
            <p className="px-font text-[20px] text-[#ECE8DF]">{tool.name}</p>
            <div className="mt-2 flex items-stretch gap-2">
              <code data-testid="launch-cmd" className="px-launch__cmd"><span aria-hidden="true" className="text-[#efb548]">$ </span>{tool.cmd}</code>
              <button type="button" onClick={copy} className="px-btn px-btn--ghost !px-3 !py-2 !text-[13px]" aria-label={`Copy the ${tool.name} command`}>
                {copied ? 'Copied' : 'Copy'}
              </button>
              {tool.browserLive && tool.browserUrl ? (
                <a href={tool.browserUrl} data-testid="launch-open" className="px-btn !px-3 !py-2 !text-[13px]">Open in browser</a>
              ) : null}
            </div>
            <p className="mt-2 font-mono text-[12px] leading-snug text-[#9a978f]">{tool.next}</p>
          </div>
        )}
      </div>
      {term ? (
        <Suspense fallback={null}>
          <TerminalPopup tool={term} onClose={closeTerm} />
        </Suspense>
      ) : null}
      <p className="mt-2 font-mono text-[11px] leading-snug text-[#8C8A85]" data-testid="free-tier-line" title={FREE_TIER_NOTICE}>
        <span className="text-[#C9C5BC]">{FREE_LINE}</span> {NOTICE_LINE}{' '}
        <Link to="/machines/terms" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">Expect outages</Link>
        {' · '}
        <Link to="/machines" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">Details and more tools</Link>
      </p>
    </div>
  );
}
