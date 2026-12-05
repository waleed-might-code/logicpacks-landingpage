import { useEffect, useRef, useState } from 'react';
import { FROM_US, TEAM_LINE } from '../fromUs';
import { CONVERTER } from '../handover';
import { appStat } from '../siteStats';

// A real capture of the project: a muted loop that loads and plays only while it is on screen, or a still.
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
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [motion]);
  const poster = `/shots/from-us/${r.slug}.webp`;
  const cls = 'aspect-[16/10] w-full rounded-[14px] border border-[#2A2D35] bg-[#0E0F13] object-cover';
  return motion ? (
    <video ref={ref} data-testid="from-us-video" className={cls} width="640" height="400" muted loop playsInline preload="none" poster={poster} aria-label={r.alt}>
      <source src={`/shots/from-us/${r.slug}.webm`} type="video/webm" />
      <source src={`/shots/from-us/${r.slug}.mp4`} type="video/mp4" />
    </video>
  ) : (
    <img src={poster} alt={r.alt} width="640" height="400" loading="lazy" decoding="async" className={cls} />
  );
}

const link = 'text-[#ECE8DF] underline decoration-[#3A3E48] underline-offset-4 hover:decoration-[#ECE8DF]';

export default function FromUs() {
  if (!FROM_US.length) return null;
  return (
    <section id="from-us" aria-labelledby="from-us-title" className="relative mx-auto w-full max-w-[72rem] px-4 pb-24 sm:px-8 sm:pb-32">
      <h2 id="from-us-title" className="font-display text-[36px] leading-[1.05] tracking-[-0.02em] text-[#ECE8DF] sm:text-[54px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
        From us, with love.
      </h2>
      <p className="mt-5 max-w-[40rem] text-[17px] leading-relaxed text-[#ECE8DF]">{TEAM_LINE}</p>
      <p className="mt-2 max-w-[40rem] text-[17px] leading-relaxed text-[#8C8A85]">Open source codebases we build and run with packs. Take one over with your agent.</p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {FROM_US.map((r) => (
          <li key={r.repo} className="flex flex-col rounded-[22px] border border-[#2A2D35] bg-[#16181E] p-4 sm:p-5">
            <div className="flex flex-1 flex-col px-1 pt-4">
              <p className="text-[17px] text-[#ECE8DF]">{r.name} <span className="font-mono text-[13px] text-[#8C8A85]">{r.repo}</span></p>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[#8C8A85]">{r.what}</p>
              <p className="mt-4 text-[13px] text-[#8C8A85]">{r.stack}</p>
              {appStat(r.repo) ? <p data-testid="from-us-stat" className="mt-1 text-[13px] text-[#8C8A85]">{appStat(r.repo)} <span className="text-[#6E6C68]">(Cloudflare)</span></p> : null}
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
                <a href={`https://github.com/${r.repo}`} className={link}>GitHub</a>{' '}
                {CONVERTER.live ? <><a href={`/${r.repo}`} className={link}>As a pack</a>{' '}</> : null}
                {r.demo ? <a href={r.demo} className={link}>Live demo</a> : null}
              </p>
            </div>
            {/* Visual first on screen, text first in the DOM (and in the markdown twin). */}
            <div className="order-first"><Visual r={r} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
