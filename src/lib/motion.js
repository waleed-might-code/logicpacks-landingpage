import { useEffect, useRef, useState } from 'react';

// Small motion hooks for the landing. Everything respects prefers-reduced-motion.

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia?.(query);
    if (!mql) return undefined;
    const on = () => setReduced(mql.matches);
    mql.addEventListener?.('change', on);
    return () => mql.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

// True once (or while, with once=false) the element is on screen. Without
// IntersectionObserver (jsdom, old browsers) it is simply true.
export function useInView({ once = true, rootMargin = '0px 0px -80px 0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, rootMargin]);
  return [ref, inView];
}

// A number that counts up from 0 to `target` (ease-out cubic, ~1.5 s) the first time `inView` turns true.
// Server render and no-JS show the final value; under reduced motion it stays at the final value.
export function useCountUp(target, inView, { duration = 1500 } = {}) {
  const [v, setV] = useState(target);
  const armed = useRef(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || typeof IntersectionObserver === 'undefined' || typeof requestAnimationFrame === 'undefined') return;
    if (!inView) {
      armed.current = true;
      setV(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!inView || !armed.current || reduced) return undefined;
    armed.current = false;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - (1 - p) ** 3;
      setV(p < 1 ? target * e : target);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration, reduced]);
  return v;
}

// A tiny "tap" on phones that support it (Android Chrome); nothing elsewhere or under reduced motion.
export function haptic() {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    navigator.vibrate?.(8);
  } catch {
    /* not supported */
  }
}
