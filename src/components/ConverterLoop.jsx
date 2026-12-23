import { useEffect, useRef, useState } from 'react';

// "From a GitHub link to a pack": a muted, looping, gif-like clip (scene source: scripts/scene/converter-demo.html,
// rendered on our global compute server by scripts/scene/render.mjs). Under prefers-reduced-motion only the poster frame shows.
export default function ConverterLoop() {
  const ref = useRef(null);
  const [still, setStill] = useState(false);
  const [paused, setPaused] = useState(false);
  // a looping clip that starts by itself can be stopped (WCAG 2.2.2)
  const toggle = () => { const el = ref.current; if (!el) return; if (el.paused) el.play()?.catch?.(() => {}); else el.pause(); };
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) { setStill(true); ref.current?.pause(); }
  }, []);
  const alt = 'A browser shows the repository github.com/Tech-Realm/pack-protocol. The address is changed to logicpacks.io/Tech-Realm/pack-protocol, and the LogicPacks page for it opens, ready to run locally with your agent.';
  return still ? (
    <img src="/shots/converter-demo.webp" alt={alt} width="1920" height="1080" className="w-full rounded-[22px]" />
  ) : (
    <div className="relative">
    <video
      ref={ref}
      data-testid="converter-loop"
      className="w-full rounded-[22px]"
      width="1920"
      height="1080"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster="/shots/converter-demo.webp"
      aria-label={alt}
      onPlay={() => setPaused(false)}
      onPause={() => setPaused(true)}
    >
      <source src="/shots/converter-demo.webm" type="video/webm" />
      <source src="/shots/converter-demo.mp4" type="video/mp4" />
    </video>
    <button type="button" data-testid="converter-pause" onClick={toggle} aria-label={paused ? 'Play the video' : 'Pause the video'} className="absolute bottom-3 left-3 min-h-[32px] rounded-full border border-[#3a3a3a] bg-page/85 px-3 py-1.5 text-[12px] text-ink backdrop-blur hover:bg-raised">
      {paused ? 'Play' : 'Pause'}
    </button>
    </div>
  );
}
