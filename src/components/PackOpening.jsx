import { useEffect, useRef, useState } from 'react';
import { PACK_CARDS, PackCard, Sprite } from './Pixel';

// The opening screen (Waleed 2026-12-05: "make the opening screen more immersive", the feel of a card-game pack
// opening, in a pixel/developer look). Built on the NovaMotion library: the Écrin full template's opening scene
// (a sticky stage, a spring lean toward the pointer, a rAF loop that stops off-screen, a static fallback),
// Annnimate "Torn Paper Transition" (the tear), "Card Fan" (the cards), "Dithering" (the foil texture).
//
// How it behaves
// - Shown once per tab session on a first load of "/" (an inline script in index.html sets <html data-open="1">
//   before first paint; crawlers and reduced motion never get the interactive version).
// - The visitor tears the pack: drag across the top (touch or mouse), press and hold, scroll down, or press
//   Enter/Space. A plain click tears it in one go. Nothing done for 4.5 s: it tears itself.
// - Six cards rise out with a light sweep, fan out, then fly into their places in the hero (FLIP), and the
//   overlay fades. Skip (or Esc) is always available.
// - Reduced motion (<html data-open="still">): a still frame of the pack, then a fade. No tear, no flight.
// - The hero (real <h1>) is painted underneath from the first frame, so the opening never delays LCP.
// - Only the dark backdrop is in the prerendered HTML; the pack and its cards are built right after the page's first
//   paint (a slow phone spent ~0.3 s laying them out before it could paint anything).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const AUTO_MS = 4500;

function PackFace({ top = false }) {
  return (
    <div className="px-pack__face">
      <div className="px-pack__crimp" />
      {top ? (
        <div className="px-pack__tearline">
          <span>tear here</span>
          <span className="px-pack__chev">&gt;&gt;&gt;</span>
        </div>
      ) : null}
      <div className="px-pack__emblem">
        <Sprite name="bot" scale={5} />
        <span className="px-pack__brand">LOGICPACKS</span>
        <span className="px-pack__meta">{PACK_CARDS.length} tools · free machines</span>
      </div>
      <div className="px-pack__stitch" />
      <div className="px-pack__crimp px-pack__crimp--b" />
    </div>
  );
}

export default function PackOpening() {
  const ref = useRef(null);
  const [full, setFull] = useState(false);

  // Build the pack only after the first paint, and only when the opening will play.
  useEffect(() => {
    if (!document.documentElement.getAttribute('data-open')) return undefined;
    let t = 0;
    const raf = requestAnimationFrame(() => { t = setTimeout(() => setFull(true), 0); });
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mode = root.getAttribute('data-open');
    const el = ref.current;
    if (!full || !mode || !el) return undefined;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      // The hero was revealed under the fading overlay: don't replay its entrance.
      root.setAttribute('data-opened', '');
      root.removeAttribute('data-open');
      root.removeAttribute('data-open-stage');
    };
    if (mode === 'still') {
      const t = setTimeout(done, 1500);
      return () => clearTimeout(t);
    }

    const pack = el.querySelector('.px-pack');
    const peel = el.querySelector('.px-pack__top--peel');
    const cards = [...el.querySelectorAll('.px-ocard')];
    let p = 0;
    let stage = 'idle';
    let raf = 0;
    let last = 0;
    let auto = null; // { from, t0, dur }
    let hold = false;
    let drag = null;
    let lastTick = 0;
    let idleT = setTimeout(() => tearAll(1100), AUTO_MS);
    const lean = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    const buzz = (pat) => { try { navigator.vibrate?.(pat); } catch { /* none */ } };
    const setStage = (s) => { stage = s; root.setAttribute('data-open-stage', s); };
    const touch = () => { clearTimeout(idleT); el.dataset.touched = 'true'; };

    function tearAll(dur = 520) {
      if (stage !== 'idle') return;
      auto = { from: p, t0: performance.now(), dur };
    }

    function open() {
      if (stage !== 'idle') return;
      setStage('open');
      p = 1;
      buzz([14, 50, 24]);
      setTimeout(settle, 1650);
    }

    // Cards fly from the fan into their slots in the hero (FLIP), the overlay fades.
    function settle() {
      if (stage === 'done' || stage === 'settle') return;
      setStage('settle');
      // Cards rest (untransformed) at the centre of their container; the target transform is measured from there.
      const home = el.querySelector('.px-open__cards').getBoundingClientRect();
      const hx = home.left + home.width / 2;
      const hy = home.top + home.height / 2;
      const anims = cards.map((c, i) => {
        const slot = document.querySelector(`[data-slot="${c.dataset.card}"]`);
        if (!slot || !c.animate) return null;
        const b = slot.getBoundingClientRect();
        if (!b.width || b.top > window.innerHeight * 1.4) return null;
        const dx = b.left + b.width / 2 - hx;
        const dy = b.top + b.height / 2 - hy;
        const s = slot.offsetWidth / c.offsetWidth;
        const rot = getComputedStyle(slot).getPropertyValue('--fr').trim() || '0deg';
        const from = getComputedStyle(c).transform;
        return c.animate(
          [{ transform: from === 'none' ? 'none' : from }, { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(${rot})` }],
          { duration: 760, delay: i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' },
        ).finished;
      });
      Promise.all(anims.filter(Boolean)).then(() => { setTimeout(done, 60); }, done);
      setTimeout(done, 1500);
    }

    function skip() {
      clearTimeout(idleT);
      setStage('skip');
      setTimeout(done, 260);
    }

    const frame = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      if (auto && stage === 'idle') {
        const t = clamp((now - auto.t0) / auto.dur);
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        p = auto.from + (1 - auto.from) * e;
        if (t >= 1) auto = null;
      }
      if (hold && stage === 'idle') p = clamp(p + dt / 0.9);
      // A soft spring lean toward the pointer (Écrin "the box leans toward the cursor").
      lean.vx += ((lean.tx - lean.x) * 40 - lean.vx * 8) * dt;
      lean.vy += ((lean.ty - lean.y) * 40 - lean.vy * 8) * dt;
      lean.x += lean.vx * dt;
      lean.y += lean.vy * dt;
      pack.style.setProperty('--ry', `${(lean.x * 14).toFixed(2)}deg`);
      pack.style.setProperty('--rx', `${(-lean.y * 10 + p * 4).toFixed(2)}deg`);
      pack.style.setProperty('--lx', `${(50 + lean.x * 40).toFixed(1)}%`);
      pack.style.setProperty('--p', p.toFixed(4));
      peel.style.transformOrigin = `${(p * 100).toFixed(1)}% 100%`;
      peel.style.transform = `translate3d(${(-p * 6).toFixed(1)}px, ${(-p * 22).toFixed(1)}px, 0) rotate(${(-p * 11).toFixed(2)}deg)`;
      const tick = Math.floor(p * 10);
      if (tick > lastTick) { lastTick = tick; buzz(5); }
      if (stage === 'idle' && p >= 0.96) open();
      if (stage === 'idle' || stage === 'open') raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const packRect = () => pack.getBoundingClientRect();
    const onDown = (e) => {
      if (e.target.closest('.px-open__skip')) return;
      touch();
      if (stage !== 'idle') return;
      const r = packRect();
      const inside = e.clientX >= r.left - 24 && e.clientX <= r.right + 24 && e.clientY >= r.top - 40 && e.clientY <= r.bottom + 24;
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), p0: p, top: inside && e.clientY < r.top + r.height * 0.42, moved: false };
      if (inside && !drag.top) hold = true;
      el.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      const r = packRect();
      lean.tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 1.5), -1, 1);
      lean.ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 1.5), -1, 1);
      if (!drag || stage !== 'idle') return;
      const dx = Math.abs(e.clientX - drag.x);
      if (dx > 6) drag.moved = true;
      if (drag.top || dx > 24) { hold = false; p = Math.max(p, clamp(drag.p0 + dx / (r.width * 0.85))); }
    };
    const onUp = () => {
      if (drag && stage === 'idle') {
        const quick = performance.now() - drag.t < 260 && !drag.moved;
        if (quick) tearAll(480);
      }
      hold = false;
      drag = null;
    };
    const onWheel = (e) => {
      touch();
      if (stage !== 'idle') return;
      if (e.deltaY > 0) p = clamp(p + e.deltaY / 700);
    };
    const onKey = (e) => {
      touch();
      if (e.key === 'Escape' || e.key === 'Tab') skip();
      else if ((e.key === 'Enter' || e.key === ' ') && stage === 'idle') { e.preventDefault(); tearAll(520); }
    };
    const skipBtn = el.querySelector('.px-open__skip');
    const onSkip = (e) => { e.stopPropagation(); skip(); };
    skipBtn.addEventListener('click', onSkip);
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKey);
    el.dataset.ready = 'true';
    return () => {
      clearTimeout(idleT);
      cancelAnimationFrame(raf);
      skipBtn.removeEventListener('click', onSkip);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
    };
  }, [full]);

  return (
    <div ref={ref} className="px-open" aria-hidden="true" data-md-skip="true" data-testid="pack-opening">
      <div className="px-open__bg" />
      {full ? (
      <>
      <div className="px-open__stage">
        <div className="px-open__cards">
          {PACK_CARDS.map((c, i) => (
            <PackCard key={c.id} card={c} i={i} className="px-ocard" style={{ '--i': i, '--o': i - (PACK_CARDS.length - 1) / 2 }} />
          ))}
        </div>
        <div className="px-pack">
          <div className="px-pack__half px-pack__body"><PackFace /></div>
          <div className="px-pack__half px-pack__top px-pack__top--rest"><PackFace top /></div>
          <div className="px-pack__half px-pack__top px-pack__top--peel"><PackFace top /></div>
          <div className="px-pack__spark" />
          <div className="px-pack__sweep" />
          <div className="px-pack__burst">
            {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${i * 26 - 170}deg`, '--d': `${40 + (i % 4) * 18}px` }} />)}
          </div>
        </div>
      </div>
      <p className="px-open__hint"><span className="px-open__hint-touch">Swipe across the top to tear</span><span className="px-open__hint-mouse">Drag across the top, or hold, to tear</span></p>
      <button type="button" tabIndex={-1} className="px-open__skip">Skip &gt;</button>
      </>
      ) : null}
    </div>
  );
}
