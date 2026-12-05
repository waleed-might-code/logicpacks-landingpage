import { useEffect, useRef, useState } from 'react';
import { lessonMedia, trackMedia, mediaKey, mediaUrl, durationText, sizeText } from '../courseMedia';

// Course media slots (rendered from src/courseMedia.js; every export returns null without a manifest entry).
// Rules: the poster is a plain image with fixed dimensions (no layout shift, it is the LCP candidate), the video
// file is only requested after a tap, nothing autoplays with sound, loops stop for reduced motion, and the
// transcript plus a plain link to the file stay in the page text so the .md twin is complete without the video.

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function PlayBadge({ seconds }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <span className="flex items-center gap-3 bg-[#efb548] px-4 py-2.5 font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-[#0b0d10] shadow-[inset_0_-4px_0_#a8742a,inset_0_3px_0_rgba(255,255,255,0.35)] transition-transform group-hover:scale-105 sm:px-5 sm:py-3 sm:text-[13px]">
        <span className="inline-block h-0 w-0 border-y-[7px] border-l-[11px] border-y-transparent border-l-[#0b0d10]" />
        Play · {durationText(seconds)}
      </span>
    </span>
  );
}

function Player({ k, v, label, eager }) {
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  useEffect(() => { if (on) ref.current?.focus(); }, [on]);
  const poster = mediaUrl(k, v.poster);
  return (
    <div data-md-skip="true" data-testid="course-video" className="relative aspect-video w-full overflow-hidden border border-line bg-[#0b0d10]">
      {on ? (
        <video ref={ref} controls autoPlay playsInline preload="metadata" poster={poster} width={v.width} height={v.height} className="absolute inset-0 h-full w-full" aria-label={label}>
          <source src={mediaUrl(k, v.webm)} type="video/webm" />
          <source src={mediaUrl(k, v.mp4)} type="video/mp4" />
          <track kind="captions" src={mediaUrl(k, v.vtt)} srcLang="en" label="English" />
        </video>
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Play video: ${label} (${durationText(v.duration)}, captions included)`} className="group absolute inset-0 block h-full w-full cursor-pointer">
          <img src={poster} alt="" width={v.width} height={v.height} decoding="async" loading={eager ? 'eager' : 'lazy'} fetchpriority={eager ? 'high' : undefined} className="h-full w-full object-cover transition-opacity group-hover:opacity-90" />
          <PlayBadge seconds={v.duration} />
        </button>
      )}
    </div>
  );
}

function Transcript({ k, v, title }) {
  return (
    <details data-testid="course-transcript" className="mt-3 border-l border-line pl-4">
      <summary className="cursor-pointer text-[13px] text-muted hover:text-ink"><h2 className="inline text-[13px] font-normal">{title}</h2></summary>
      {v.transcript.map((p, i) => <p key={i} className="mt-3 text-[14px] leading-relaxed text-muted">{p}</p>)}
      <p className="mt-3 text-[13px] text-faint">
        <a href={mediaUrl(k, v.mp4)} className="underline decoration-line underline-offset-4 hover:text-ink">Video file (MP4, {durationText(v.duration)}, {sizeText(v.bytes)})</a>
        {' · '}
        <a href={mediaUrl(k, v.vtt)} className="underline decoration-line underline-offset-4 hover:text-ink">Captions (WebVTT)</a>
      </p>
    </details>
  );
}

// 1. The lesson video: under the lead / Roman Urdu line, above the first section.
export function LessonVideo({ slug, track }) {
  const m = lessonMedia(slug, track);
  if (!m?.video) return null;
  const k = mediaKey(slug, track);
  return (
    <section data-testid="lesson-video" aria-label="Lesson video" className="mt-8">
      <Player k={k} v={m.video} label={m.video.title} eager />
      <Transcript k={k} v={m.video} title="Video transcript" />
    </section>
  );
}

// A silent looping clip: plays only while in view, never with sound, and stays a still image for reduced motion.
function LoopClip({ k, f }) {
  const ref = useRef(null);
  const [still, setStill] = useState(true);
  useEffect(() => {
    if (reduced()) return undefined;
    setStill(false);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play?.().catch(() => {}); else el.pause?.(); }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (still) return <img src={mediaUrl(k, f.poster)} alt={f.alt} width={f.width} height={f.height} loading="lazy" decoding="async" className="block h-auto w-full" />;
  return (
    <video ref={ref} muted loop playsInline preload="none" poster={mediaUrl(k, f.poster)} width={f.width} height={f.height} aria-label={f.alt} className="block h-auto w-full">
      {f.webm && <source src={mediaUrl(k, f.webm)} type="video/webm" />}
      <source src={mediaUrl(k, f.mp4)} type="video/mp4" />
    </video>
  );
}

// 2. Inline figures: after section index `after` (0-based) or after="try".
export function LessonFigures({ slug, track, after }) {
  const m = lessonMedia(slug, track);
  const figs = (m?.figures ?? []).filter((f) => String(f.after) === String(after));
  if (!figs.length) return null;
  const k = mediaKey(slug, track);
  return figs.map((f) => (
    <figure key={f.src ?? f.mp4} data-testid="lesson-figure" className="mt-8">
      <div className="overflow-hidden border border-line bg-[#0b0d10]" style={{ aspectRatio: `${f.width} / ${f.height}` }}>
        {f.kind === 'clip'
          ? <LoopClip k={k} f={f} />
          : <img src={mediaUrl(k, f.src)} alt={f.alt} width={f.width} height={f.height} loading="lazy" decoding="async" className="block h-auto w-full" />}
      </div>
      <figcaption className="mt-2 text-[13px] leading-relaxed text-faint">{f.caption}</figcaption>
    </figure>
  ));
}

// 3. The poster thumb for a lesson row/card on /learn (decorative: the title is next to it).
export function LessonPoster({ slug, track, className = '' }) {
  const m = lessonMedia(slug, track);
  if (!m?.video?.card) return null;
  return (
    <span data-md-skip="true" data-testid="lesson-poster" aria-hidden="true" className={`relative block aspect-video self-start overflow-hidden border border-line bg-[#0b0d10] ${className}`}>
      <img src={mediaUrl(mediaKey(slug, track), m.video.card)} alt="" width="640" height="360" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      <span className="absolute bottom-1 right-1 bg-[#0b0d10]/90 px-1.5 py-0.5 font-mono text-[10px] text-[#ece8df]">{durationText(m.video.duration)}</span>
    </span>
  );
}

// 4. The track trailer at the top of a track on /learn.
export function TrackTrailer({ track }) {
  const m = trackMedia(track);
  if (!m?.trailer) return null;
  const k = `_tracks/${track}`;
  return (
    <section data-testid="track-trailer" aria-label="Course trailer" className="mt-8 max-w-[46rem]">
      <Player k={k} v={m.trailer} label={m.trailer.title} eager />
      <Transcript k={k} v={m.trailer} title="Trailer transcript" />
    </section>
  );
}
