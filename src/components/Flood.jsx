import { useEffect, useRef } from 'react';
import { FLOOD, FLOOD_CHECKED } from '../flood';
import { mono } from './LabShell';

const KIND = { x: 'X', mastodon: 'Mastodon', bluesky: 'Bluesky', blog: 'Blog' };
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
      { rootMargin: '400px 0px' },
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

function QuoteCard({ f }) {
  return (
    <figure className="flex flex-col rounded-2xl border border-line bg-[#141413] p-5">
      <p className={`${mono} text-[10px] text-faint`}>{KIND[f.kind]}{f.role ? ` · ${f.role}` : ''}</p>
      <blockquote cite={f.url} className="mt-4 flex-1 text-[16px] leading-relaxed text-ink">&ldquo;{f.quote}&rdquo;</blockquote>
      <figcaption className="mt-5 text-[13px] text-muted">
        {f.author}
        {f.handle ? <span className="text-faint"> {f.handle}</span> : null}
        <br />
        <a href={f.url} className="text-faint underline decoration-line underline-offset-2 hover:text-muted" rel="noopener">
          {f.title ? `${f.title} · ` : ''}{fmt(f.date)}
        </a>
      </figcaption>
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
      <div className="mb-4 flex justify-end gap-2">
        <button type="button" aria-label="Previous posts" onClick={() => step(-1)} className="rounded-full border border-line px-3 py-1 text-[14px] text-muted hover:text-ink">&larr;</button>
        <button type="button" aria-label="Next posts" onClick={() => step(1)} className="rounded-full border border-line px-3 py-1 text-[14px] text-muted hover:text-ink">&rarr;</button>
      </div>
      <ul ref={track} className="flex snap-x snap-mandatory items-start gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]" aria-label="Public posts from maintainers">
        {FLOOD.map((f) => (
          <li key={f.id} data-kind={f.kind} className="w-[min(85vw,340px)] shrink-0 snap-start">
            {f.kind === 'x' ? <XPost f={f} /> : <QuoteCard f={f} />}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12px] text-faint">
        Quotes copied word for word from each linked post, checked {fmt(FLOOD_CHECKED)}. Sources: <a href="/flood.md" className="underline decoration-line underline-offset-2">flood.md</a>.
      </p>
    </div>
  );
}
