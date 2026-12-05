import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../lib/motion';

// "Free [compute] for ambitious people." with the bracketed word rotating (Waleed 2026-12-05: "keep changing that compute
// into stuff like ai skills, references, environments, tools"). Every word is free and live today and links to its page.
// "references" is left out: no page on the site honestly answers "free references" yet. No GPUs (they are not free).
// The h1's text and accessible name stay "Free compute for ambitious people." (SSR text and the link's aria-label are
// "compute"; the swaps are presentational). The longest word's width is reserved, so nothing reflows.
export const HERO_WORDS = [
  { word: 'compute', to: '/machines' },
  { word: 'AI skills', to: '/packs' },
  { word: 'environments', to: '/machines#images' },
  { word: 'tools', to: '/install' },
  { word: 'templates', to: '/templates' },
  { word: 'courses', to: '/learn' },
];
const LONGEST = HERO_WORDS.reduce((a, w) => (w.word.length > a.length ? w.word : a), '');
const HOLD_MS = 2500;
const SCRAMBLE_MS = 420;
const GLYPHS = 'abcdefghkmnoprstuvwxz#%&*+=<>';

export default function HeroWord() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [text, setText] = useState(HERO_WORDS[0].word);
  const paused = useRef(false);
  useEffect(() => {
    if (reduced || typeof window === 'undefined') return undefined;
    let raf = 0;
    let timer = 0;
    let idx = 0;
    const scramble = (from, to, done) => {
      const t0 = performance.now();
      const len = Math.max(from.length, to.length);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / SCRAMBLE_MS);
        const settled = Math.floor(p * len);
        let s = '';
        for (let k = 0; k < len; k++) {
          if (k < settled) s += to[k] ?? '';
          else if (k < to.length) s += to[k] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        setText(p < 1 ? s : to);
        if (p < 1) raf = requestAnimationFrame(step);
        else done();
      };
      raf = requestAnimationFrame(step);
    };
    const next = () => {
      if (paused.current || document.hidden) {
        timer = setTimeout(next, 400);
        return;
      }
      const from = HERO_WORDS[idx].word;
      idx = (idx + 1) % HERO_WORDS.length;
      setI(idx);
      scramble(from, HERO_WORDS[idx].word, () => {
        timer = setTimeout(next, HOLD_MS);
      });
    };
    // First swap only after the hero has painted and settled (keeps the h1 the LCP, untouched).
    timer = setTimeout(next, HOLD_MS + 900);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);
  const cur = HERO_WORDS[reduced ? 0 : i];
  const pause = () => { paused.current = true; };
  const resume = () => { paused.current = false; };
  return (
    <Link
      to={cur.to}
      aria-label="compute"
      title={`Free ${cur.word}`}
      data-testid="hero-word"
      data-to={cur.to}
      className="px-rot"
      data-longest={LONGEST}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
    >
      <span className="px-rot__w">{reduced ? HERO_WORDS[0].word : text}</span>
    </Link>
  );
}
