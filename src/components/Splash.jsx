import { useEffect } from 'react';

// The home splash (Waleed 2026-12-05: "like a mobile app with splash screens ... a pack-tearing effect as it loads").
// A sealed foil pack tears open along its crimp line, the top flap peels off, code, skill and key glyphs spill out,
// and the hero (already rendered underneath) shows through. About 1.6 s, pure CSS animation: no canvas, no library.
// - Shown once per browser session, only on a first load of "/", never under prefers-reduced-motion: a tiny inline
//   script in index.html sets <html data-splash> before first paint (and the sessionStorage flag). Without that
//   attribute the overlay is display:none, so SPA navigation, no-JS crawlers and reduced motion never see it.
// - The hero is real HTML underneath from the first paint (good LCP); the overlay is decorative (aria-hidden).
// - Click, tap, scroll or any key skips it (a fast 200 ms fade). It removes itself when its last animation ends.
const GLYPHS = [
  ['{ }', -150, -210, -24], ['</>', 120, -240, 18], ['key', -40, -280, -8], ['SKILL.md', 170, -150, 10], ['$_', -200, -120, -30],
  ['MCP', 60, -300, 6], ['key', 200, -260, 26], ['fn()', -110, -310, -14], ['.env', 240, -70, 22], ['{ }', -250, -40, -18],
  ['=>', 20, -200, 12], ['key', -190, -230, 20], ['git', 130, -330, -10], ['npm', -60, -170, 8],
];

function KeyGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7.5" cy="15.5" r="4.5" />
      <path d="M10.7 12.3 20 3m-3 3 3 3m-6 0 2 2" />
    </svg>
  );
}

// The crimp line both halves are cut along (percent of the pack width), so the edges match exactly.
const TEETH = 14;
const zig = (top) =>
  Array.from({ length: TEETH + 1 }, (_, i) => `${((i / TEETH) * 100).toFixed(2)}% ${top + (i % 2 ? 3.2 : 0)}%`).join(', ');
const SEAM = 24; // % from the top of the pack

export default function Splash() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute('data-splash')) return undefined;
    const done = () => root.removeAttribute('data-splash');
    const skip = () => {
      if (root.getAttribute('data-splash') === '') root.setAttribute('data-splash', 'skip');
      setTimeout(done, 240);
    };
    const opts = { passive: true, once: true };
    const evs = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
    evs.forEach((e) => window.addEventListener(e, skip, opts));
    const t = setTimeout(done, 2200); // the CSS timeline is 1.6 s; this only cleans up the attribute
    return () => {
      clearTimeout(t);
      evs.forEach((e) => window.removeEventListener(e, skip, opts));
    };
  }, []);

  const pts = zig(SEAM);
  return (
    <div className="lp-splash" aria-hidden="true" data-testid="splash">
      <div className="lp-splash-stage">
        <div className="lp-pack">
          {/* Top flap: everything above the crimp line. */}
          <div className="lp-pack-half lp-pack-top" style={{ clipPath: `polygon(0 0, 100% 0, ${pts.split(', ').reverse().join(', ')})` }}>
            <PackFace />
          </div>
          {/* Body: everything below it. */}
          <div className="lp-pack-half lp-pack-body" style={{ clipPath: `polygon(${pts}, 100% 100%, 0 100%)` }}>
            <PackFace />
          </div>
          <svg className="lp-pack-tear" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline pathLength="1" points={Array.from({ length: TEETH + 1 }, (_, i) => `${(i / TEETH) * 100},${SEAM + (i % 2 ? 3.2 : 0)}`).join(' ')} />
          </svg>
          <div className="lp-pack-spill">
            {GLYPHS.map(([g, dx, dy, r], i) => (
              <span key={i} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--r': `${r}deg`, '--d': `${i * 22}ms` }}>
                {g === 'key' ? <KeyGlyph /> : g}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PackFace() {
  return (
    <div className="lp-pack-face">
      <div className="lp-pack-crimp" />
      <div className="lp-pack-label">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7L12 2.5Z" />
          <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
        </svg>
        <span className="lp-pack-name">LogicPacks</span>
        <span className="lp-pack-meta">logic · tools · skills · compute</span>
      </div>
      <div className="lp-pack-crimp lp-pack-crimp-b" />
    </div>
  );
}
