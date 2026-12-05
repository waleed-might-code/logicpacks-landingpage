import { useEffect, useRef } from 'react';
import { FLOOD, FLOOD_CHECKED, FLOOD_DISCLAIMER } from '../flood';

const KIND = { x: 'on X', mastodon: 'on Mastodon', bluesky: 'on Bluesky', blog: null };
const fmt = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// X's official embed script, loaded once and only when the carousel comes near the viewport.
function useLazyWidgets(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (window.twttr?.widgets) window.twttr.widgets.load(el);
        else if (!document.getElementById('twitter-wjs')) {
          const s = document.createElement('script');
          s.id = 'twitter-wjs';
          s.async = true;
          s.src = 'https://platform.twitter.com/widgets.js';
          document.body.appendChild(s);
        }
      },
      { rootMargin: '150px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

function XPost({ f }) {
  // The official embed markup: widgets.js upgrades it to the real post; without JS it stays a readable quote with the link.
  return (
    <blockquote className="twitter-tweet" data-theme="dark" data-dnt="true" data-conversation="none">
      <p lang="en" dir="ltr">{f.quote}</p>
      {f.author} ({f.handle}) <a href={f.url}>{fmt(f.date)}</a>
    </blockquote>
  );
}

function Face({ f }) {
  // Their own public GitHub avatar, served from /flood (source in src/flood.js). Decorative: the name is next to it.
  return f.avatar ? (
    <img src={f.avatar} alt="" width="40" height="40" loading="lazy" decoding="async" className="h-10 w-10 shrink-0 rounded-full bg-[#2A2D35] object-cover ring-1 ring-[#2A2D35]" />
  ) : null;
}

function QuoteCard({ f }) {
  const where = f.title || KIND[f.kind];
  return (
    <figure className="flex flex-col rounded-[22px] border border-[#2A2D35] bg-[#16181E] p-6">
      <figcaption className="flex items-center gap-3">
        <Face f={f} />
        <span className="min-w-0 text-[14px] leading-tight">
          <span className="block truncate text-[#ECE8DF]">{f.author}</span>
          <span className="block truncate text-[#8C8A85]">{f.role || f.handle || where}</span>
        </span>
      </figcaption>
      <blockquote cite={f.url} className="mt-5 flex-1 font-display text-[19px] leading-[1.45] text-[#ECE8DF]" style={{ fontVariationSettings: '"opsz" 24' }}>
        &ldquo;{f.quote}&rdquo;
      </blockquote>
      <a href={f.url} className="mt-6 text-[13px] text-[#8C8A85] underline decoration-[#2A2D35] underline-offset-4 hover:text-[#ECE8DF]" rel="noopener">
        {where ? `${where}, ` : ''}{fmt(f.date)}
      </a>
    </figure>
  );
}

export default function Flood() {
  const ref = useRef(null);
  const track = useRef(null);
  useLazyWidgets(ref);
  const step = (dir) => track.current?.scrollBy({ left: dir * Math.min(track.current.clientWidth * 0.9, 380), behavior: 'smooth' });
  return (
    <div ref={ref} data-testid="flood">
      <div className="mb-5 flex justify-end gap-2">
        <button type="button" aria-label="Previous posts" onClick={() => step(-1)} className="h-10 w-10 rounded-full border border-[#2A2D35] text-[15px] text-[#8C8A85] hover:border-[#8C8A85] hover:text-[#ECE8DF]">&larr;</button>
        <button type="button" aria-label="Next posts" onClick={() => step(1)} className="h-10 w-10 rounded-full border border-[#2A2D35] text-[15px] text-[#8C8A85] hover:border-[#8C8A85] hover:text-[#ECE8DF]">&rarr;</button>
      </div>
      <ul ref={track} className="flex snap-x snap-mandatory items-start gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]" aria-label="Public posts from maintainers">
        {FLOOD.map((f) => (
          <li key={f.id} data-kind={f.kind} className="w-[min(84vw,360px)] shrink-0 snap-start">
            {f.kind === 'x' ? <div className="overflow-hidden rounded-[22px] [color-scheme:light] [&_.twitter-tweet]:!my-0"><XPost f={f} /></div> : <QuoteCard f={f} />}
          </li>
        ))}
      </ul>
      <p data-testid="flood-disclaimer" className="mt-4 max-w-[46rem] text-[13px] leading-relaxed text-[#8C8A85]">
        {FLOOD_DISCLAIMER} Quotes copied word for word from each linked post, checked {fmt(FLOOD_CHECKED)}; headshots are their own public GitHub avatars. Sources: <a href="/flood.md" className="underline decoration-[#2A2D35] underline-offset-4 hover:text-[#ECE8DF]">flood.md</a>.
      </p>
    </div>
  );
}
