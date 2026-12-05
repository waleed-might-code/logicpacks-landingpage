import { useEffect, useRef, useState } from 'react';
import { FROM_US } from '../fromUs';
import { CONVERTER } from '../handover';

// "From us, with love" as a swipeable carousel (Waleed 2026-12-05 redesign): the real visuals, names only.
// What each project is, its stack and links stay in src/fromUs.js, /index.md and llms.txt.
// A real capture of each project: a muted loop that loads and plays only while it is on screen, or a still.
// Under prefers-reduced-motion only the poster shows. Sources: see src/fromUs.js.
function Visual({ r }) {
  const ref = useRef(null);
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    if (!r.video) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined;
    setMotion(true);
    return undefined;
  }, [r.video]);
  useEffect(() => {
    const v = ref.current;
    if (!motion || !v || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play?.().catch(() => {});
      else v.pause?.();
    }, { threshold: 0.5 });
    io.observe(v);
    return () => io.disconnect();
  }, [motion]);
  const poster = `/shots/from-us/${r.slug}.webp`;
  const cls = 'aspect-[16/10] w-full bg-[#0E0F13] object-cover';
  return motion ? (
    <video ref={ref} data-testid="from-us-video" className={cls} width="640" height="400" muted loop playsInline preload="none" poster={poster} aria-label={r.alt}>
      <source src={`/shots/from-us/${r.slug}.webm`} type="video/webm" />
      <source src={`/shots/from-us/${r.slug}.mp4`} type="video/mp4" />
    </video>
  ) : (
    <img src={poster} alt={r.alt} width="640" height="400" loading="lazy" decoding="async" className={cls} />
  );
}

const arrow = 'lp-press grid h-11 w-11 place-items-center rounded-full border border-[#3A3E48] text-[#ECE8DF] hover:border-[#ECE8DF] disabled:opacity-30';

export default function FromUs() {
  const rail = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = rail.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(Number(e.target.dataset.i)); }),
      { root: el, threshold: 0.6 },
    );
    [...el.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  const go = (k) => {
    const el = rail.current;
    const c = el?.children[Math.max(0, Math.min(FROM_US.length - 1, k))];
    if (!c) return;
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.clientWidth) / 2, behavior: 'smooth' });
  };
  if (!FROM_US.length) return null;
  return (
    <section id="from-us" aria-labelledby="from-us-title" className="lp-snap relative flex min-h-[100svh] flex-col justify-center py-24">
      <div className="mx-auto flex w-full max-w-[72rem] items-end justify-between gap-6 px-5 sm:px-8">
        <h2 id="from-us-title" className="font-display text-[40px] leading-[1.02] tracking-[-0.02em] text-[#ECE8DF] sm:text-[64px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
          From us, with love.
        </h2>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className={arrow} onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous project">&larr;</button>
          <button type="button" className={arrow} onClick={() => go(active + 1)} disabled={active === FROM_US.length - 1} aria-label="Next project">&rarr;</button>
        </div>
      </div>
      <ul ref={rail} data-testid="from-us-rail" className="lp-rail mt-10 flex gap-4 overflow-x-auto px-[9vw] pb-2 sm:gap-6 sm:px-[max(2rem,calc((100vw-72rem)/2+2rem))]" aria-label="Projects">
        {FROM_US.map((r, i) => (
          <li key={r.repo} data-i={i} data-active={i === active ? 'true' : 'false'} className="lp-card w-[82vw] shrink-0 sm:w-[min(46rem,62vw)]">
            <a href={CONVERTER.live ? `/${r.repo}` : `https://github.com/${r.repo}`} className="group block overflow-hidden rounded-[22px] border border-[#2A2D35] bg-[#16181E] transition-colors hover:border-[#ECE8DF]/40" aria-label={`${r.name}: open it as a pack`}>
              <Visual r={r} />
              <p className="flex items-center justify-between px-5 py-4 text-[17px] text-[#ECE8DF] sm:text-[19px]">
                {r.name}
                <span aria-hidden="true" className="text-[#8C8A85] transition-transform group-hover:translate-x-1">&rarr;</span>
              </p>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-center gap-2" role="group" aria-label="Choose a project">
        {FROM_US.map((r, i) => (
          <button
            key={r.repo}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show ${r.name}`}
            aria-pressed={i === active}
            className={`h-2.5 rounded-full transition-all duration-300 ${i === active ? 'w-7 bg-[#ECE8DF]' : 'w-2.5 bg-[#3A3E48] hover:bg-[#8C8A85]'}`}
          />
        ))}
      </div>
    </section>
  );
}
