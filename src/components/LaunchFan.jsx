import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../lib/motion';
import { Link, useNavigate } from 'react-router-dom';
import { FREE_LINE, LAUNCH_TOOLS } from '../machines';
import { FREE_TIER_NOTICE } from '../computeNotice';
import { haptic } from '../lib/motion';
import { PackCard } from './Pixel';
import HostInfo from './HostInfo';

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
// Phones (below 768 px, Waleed 2026-12-06: "make this mobile friendly so u can move the cards and cards are bigger"):
// the same list becomes a swipeable deck (CSS scroll-snap: native momentum, vertical page scroll untouched), one large
// card centred with its neighbours peeking, arrows and a "3 / 8" counter. A tap on a peeking card centres it; a tap on
// the centred card starts it. The rotating headline centres the matching card until the visitor touches the deck.
const DECK_MQ = '(max-width: 767px), (max-height: 500px) and (pointer: coarse)';
const WORD_CARD = { compute: 'terminal', environments: 'python', tools: 'opencode' };
const isDeck = () => typeof window !== 'undefined' && window.matchMedia?.(DECK_MQ).matches;
const NOTICE_LINE = `${FREE_TIER_NOTICE.split('. ')[0]}.`;

export default function LaunchFan() {
  const navigate = useNavigate();
  const [active, setActive] = useState(null);
  const [copied, setCopied] = useState(false);
  const [term, setTerm] = useState(null);
  const lastCard = useRef(null);
  const deck = useRef(null);
  const stage = useRef(null);
  const touched = useRef(false);
  const pending = useRef(null);
  const pendingAt = useRef(0); // the card a smooth scroll is heading to (so quick double taps on an arrow add up)
  const [idx, setIdx] = useState(0);
  const [deal, setDeal] = useState(null);   // {i, dir}: the card an arrow just brought in plays a short "deal" motion
  const reduced = useReducedMotion();
  const n = LAUNCH_TOOLS.length;

  const goTo = useCallback((i, smooth = true) => {
    const ul = deck.current;
    const li = ul?.children[i];
    if (!li) return;
    pending.current = i;
    pendingAt.current = Date.now();
    const st = stage.current;
    if (isDeck() && st) {   // phones: the deck follows the page scroll, so go to the card's place on the page
      const top = st.getBoundingClientRect().top + window.scrollY;
      const run = Math.max(1, st.offsetHeight - window.innerHeight);
      window.scrollTo({ top: top + (run * i) / Math.max(1, n - 1), behavior: smooth && !reduced ? 'smooth' : 'auto' });
      return;
    }
    ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: smooth && !reduced ? 'smooth' : 'auto' });
  }, [reduced, n]);

  // Phones (Waleed 2026-12-06: "make it 3d like this so these look like playing cards and when u scroll the cards move"):
  // a cover-flow deck pinned while the page scrolls past it; each card's place comes from the scroll progress.
  useEffect(() => {
    const st = stage.current;
    const ul = deck.current;
    if (!st || !ul) return undefined;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const lis = [...ul.children];
      if (!isDeck()) { lis.forEach((li) => { li.style.transform = ''; li.style.zIndex = ''; li.style.opacity = ''; }); return; }
      const r = st.getBoundingClientRect();
      const run = Math.max(1, st.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      // each card rests centred for a while, then the next one turns in (eased), so it never sits half-way like a book
      const raw = p * (n - 1);
      const base = Math.min(n - 1, Math.floor(raw));
      const t = Math.min(1, Math.max(0, (raw - base - 0.3) / 0.4));
      const f = base + t * t * (3 - 2 * t);
      lis.forEach((li, i) => {
        // a ring (Waleed 2026-12-06: "three cards in first view, one left one middle one right"): the last card sits
        // to the left of the first, so every view shows a card on each side
        let d = i - f;
        if (d > n / 2) d -= n;
        else if (d < -n / 2) d += n;
        const a = Math.abs(d);
        const rot = Math.max(-55, Math.min(55, -d * 38));
        const x = Math.sign(d) * (Math.min(a, 1) * 62 + Math.max(0, a - 1) * 20);
        li.style.transform = `translate3d(${x}%, 0, ${-Math.min(a, 3) * 170}px) rotateY(${rot}deg)`;
        li.style.zIndex = String(100 - Math.round(a * 10));
        li.style.opacity = String(Math.max(0, Math.min(1, 3.2 - a)));
      });
      const best = Math.round(f);
      setIdx(best);
      if (best === pending.current) pending.current = null;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, [n]);

  // Which card is centred (for the counter and for tap-to-centre).
  useEffect(() => {
    const ul = deck.current;
    if (!ul) return undefined;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mid = ul.scrollLeft + ul.clientWidth / 2;
        let best = 0;
        let bestD = Infinity;
        [...ul.children].forEach((li, i) => {
          const d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - mid);
          if (d < bestD) { bestD = d; best = i; }
        });
        setIdx(best);
        if (best === pending.current) pending.current = null;
      });
    };
    const touch = () => { touched.current = true; };
    ul.addEventListener('scroll', onScroll, { passive: true });
    const own = () => { touch(); pending.current = null; };
    ul.addEventListener('pointerdown', own, { passive: true });
    ul.addEventListener('wheel', touch, { passive: true });
    ul.addEventListener('keydown', touch);
    const onWord = (e) => {
      const id = WORD_CARD[e.detail];
      // phones now scroll the page to move the deck, so the rotating word must not move it (it would scroll the page)
      if (!id || touched.current || !isDeck() || stage.current) return;
      const r = ul.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      goTo(LAUNCH_TOOLS.findIndex((t) => t.id === id));
    };
    window.addEventListener('lp-hero-word', onWord);
    return () => {
      cancelAnimationFrame(raf);
      ul.removeEventListener('scroll', onScroll);
      ul.removeEventListener('pointerdown', own);
      ul.removeEventListener('wheel', touch);
      ul.removeEventListener('keydown', touch);
      window.removeEventListener('lp-hero-word', onWord);
    };
  }, [goTo]);
  const step = (d) => {
    touched.current = true;
    const from = pending.current != null && Date.now() - pendingAt.current < 900 ? pending.current : idx;   // quick double taps add up
    const to = Math.min(n - 1, Math.max(0, from + d));
    haptic();
    setDeal({ i: to, dir: d > 0 ? 'next' : 'prev', k: Date.now() });
    goTo(to);
  };
  const closeTerm = useCallback(() => {
    setTerm(null);
    lastCard.current?.focus();
  }, []);
  const tool = LAUNCH_TOOLS.find((t) => t.id === active);

  const pick = (id, btn) => {
    const at = LAUNCH_TOOLS.findIndex((x) => x.id === id);
    if (isDeck() && at !== idx) {
      // A peeking card: bring it to the centre first.
      touched.current = true;
      goTo(at);
      return;
    }
    haptic();
    setCopied(false);
    const t = LAUNCH_TOOLS.find((x) => x.id === id);
    // GPU is not a machine: its card goes straight to /gpu (grants or your own provider), no panel.
    if (t.href) {
      navigate(t.href);
      return;
    }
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
      <div ref={stage} className="px-deckstage" style={{ '--n': n }}>
      <div className="px-deckstick">
      <ul ref={deck} className="px-fan" aria-label="Start a tool on a free machine" data-active={active ? 'true' : 'false'}>
        {LAUNCH_TOOLS.map((c, i) => (
          <li key={c.id} className="px-fan__slot" data-slot={c.id} data-deal={deal && deal.i === i ? deal.dir : undefined} data-on={active === c.id ? 'true' : 'false'} style={{ '--o': i - (n - 1) / 2, '--i': i }}>
            <button
              type="button"
              className="px-fan__btn"
              aria-expanded={c.popupLive || c.href ? undefined : active === c.id}
                            aria-label={`${c.name}: ${c.sub}`}
              onClick={(e) => pick(c.id, e.currentTarget)}
              aria-haspopup={c.popupLive ? 'dialog' : undefined}
              onFocus={() => { if (isDeck() && i !== idx) goTo(i); }}
            >
              <PackCard card={c} i={i} />
              <span className="px-fan__go" aria-hidden="true">{c.href ? 'GPU options >' : popupOn(c) ? 'Start >' : 'Show command >'}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="px-deck__nav">
        <button type="button" className="px-deck__arrow" onClick={() => step(-1)} disabled={idx === 0} aria-label="Previous card">&lt;</button>
        <p className="px-deck__count" aria-live="polite" data-testid="deck-count">
          <span className="text-[#ECE8DF]">{idx + 1}</span> / {n}<span className="sr-only">: {LAUNCH_TOOLS[idx].name}</span>
        </p>
        <button type="button" className="px-deck__arrow" onClick={() => step(1)} disabled={idx === n - 1} aria-label="Next card">&gt;</button>
      </div>
      </div>
      </div>
      {/* Command panel (Waleed 2026-12-06: "dont need this extra box"): it exists only while a tool without a confirmed
          pop-up is picked, i.e. never today. Nothing is reserved for it; it appears only after a tap. */}
      {tool && !popupOn(tool) ? (
        <div id="launch-panel" className="px-launch__panel px-frame" role="region" aria-live="polite" aria-label="How to start it">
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
      ) : null}
      {term ? (
        <Suspense fallback={null}>
          <TerminalPopup tool={term} onClose={closeTerm} />
        </Suspense>
      ) : null}
      <p className="mt-2 font-mono text-[11px] leading-snug text-[#8C8A85]" data-testid="free-tier-line" title={FREE_TIER_NOTICE}>
        <span className="text-[#C9C5BC]">{FREE_LINE}</span> {NOTICE_LINE}<HostInfo />{' '}
        <Link to="/machines/terms" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">Expect outages</Link>
        {' · '}
        <Link to="/machines" className="underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">Details and more tools</Link>
      </p>
    </div>
  );
}
