import { useEffect, useRef } from 'react';

// Home hero background: a dot-matrix field with slow white wave lines running through it.
// References (NovaMotion originals): "AI Runtime" (dot-matrix area), "Agent Wave" (white lines on black),
// motion-background pack rules. Canvas 2D only, no video: ~30 fps, DPR capped at 1.5, paused off-screen
// and in hidden tabs; under prefers-reduced-motion one still frame is drawn and nothing animates.

const WAVES = [
  { amp: 0.11, k: 1.6, speed: 0.16, phase: 0.0, y: 0.34 },
  { amp: 0.08, k: 2.3, speed: -0.11, phase: 1.7, y: 0.58 },
  { amp: 0.14, k: 1.1, speed: 0.07, phase: 3.1, y: 0.8 },
];

export default function HeroField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || /jsdom/i.test(navigator.userAgent)) return undefined; // unit tests have no canvas
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let w = 0;
    let h = 0;
    let gap = 18;
    let raf = 0;
    let last = 0;
    let running = false;
    let onScreen = true;
    const t0 = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      gap = w < 640 ? 22 : 18;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h * 0.46;
      const rx = w * 0.42;
      const ry = h * 0.34;
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          const u = x / w;
          let glow = 0;
          for (const wv of WAVES) {
            const ly = (wv.y + wv.amp * Math.sin(u * Math.PI * 2 * wv.k + t * wv.speed * 6 + wv.phase)) * h;
            const d = Math.abs(y - ly) / (gap * 1.6);
            glow = Math.max(glow, Math.exp(-d * d));
          }
          // Quieter behind the copy, so the headline always reads.
          const ex = (x - cx) / rx;
          const ey = (y - cy) / ry;
          const calm = Math.min(1, 0.25 + 0.75 * Math.min(1, Math.sqrt(ex * ex + ey * ey)));
          const a = (0.06 + 0.5 * glow) * calm;
          ctx.fillStyle = `rgba(236,236,234,${a.toFixed(3)})`;
          const r = 0.7 + 0.9 * glow;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      canvas.dataset.frames = String((+canvas.dataset.frames || 0) + 1);
    };

    const loop = (now) => {
      if (!running) return;
      if (now - last > 33) {
        last = now;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };
    const update = () => {
      const on = onScreen && !document.hidden && !reduce?.matches;
      if (on && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      } else if (!on && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    resize();
    draw(t0);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { resize(); draw(performance.now()); }) : null;
    ro?.observe(canvas);
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); })
      : null;
    io?.observe(canvas);
    document.addEventListener('visibilitychange', update);
    reduce?.addEventListener?.('change', update);
    update();
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', update);
      reduce?.removeEventListener?.('change', update);
    };
  }, []);

  return <canvas ref={ref} data-testid="hero-field" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
