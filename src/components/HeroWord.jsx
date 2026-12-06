import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../lib/motion';

// Home h1 (Waleed 2026-12-05: "skills for AI agents, and skills keeps getting changed with stuff like tools, compute and
// the other list we made"). Visible: "[Skills] for AI agents." with the first word rotating; every word is free and live
// today and links to its page. Left out: "References" (no page honestly offers free references yet), GPUs (not free) and
// courses (for people, not agents).
// The real text of the h1 (crawlers, agents, screen readers) is HERO_SENTENCE; the visible line is aria-hidden and drawn
// with CSS generated content, so it never doubles the h1's text. The longest word's width is reserved (no reflow).
export const HERO_SENTENCE = 'Skills, tools and compute for AI agents.';
export const HERO_WORDS = [
  { id: 'skills', word: 'Skills', to: '/packs' },
  { id: 'tools', word: 'Tools', to: '/install' },
  { id: 'compute', word: 'Compute', to: '/machines' },
  { id: 'environments', word: 'Environments', to: '/machines#images' },
  { id: 'keys', word: 'Keys', to: '/docs/keys' },
  { id: 'templates', word: 'Templates', to: '/templates' },
];
const LONGEST = HERO_WORDS.reduce((a, w) => (w.word.length > a.length ? w.word : a), '');
const HOLD_MS = 2500;
const SCRAMBLE_MS = 420;
const GLYPHS = 'ABCDEFGHKMNPRSTUVWXZ#%&*+=<>';

export default function HeroWord() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [text, setText] = useState(HERO_WORDS[0].word);
  const paused = useRef(false);
  const el = useRef(null);
  useEffect(() => {
    if (reduced || typeof window === 'undefined') return undefined;
    let raf = 0;
    let timer = 0;
    let idx = 0;
    const hero = el.current?.closest('.px-hero');
    const scramble = (from, to, done) => {
      const t0 = performance.now();
      const len = to.length;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / SCRAMBLE_MS);
        const settled = Math.floor(p * len);
        let s = '';
        for (let k = 0; k < len; k++) s += k < settled ? to[k] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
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
      // Ties the word to the cards below (CSS only, transforms only: compute/environments lift the machine cards).
      hero?.setAttribute('data-word', HERO_WORDS[idx].id);
      window.dispatchEvent(new CustomEvent('lp-hero-word', { detail: HERO_WORDS[idx].id }));
      scramble(from, HERO_WORDS[idx].word, () => {
        timer = setTimeout(next, HOLD_MS);
      });
    };
    // First swap only after the hero has painted and settled.
    timer = setTimeout(next, HOLD_MS + 900);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);
  const cur = HERO_WORDS[reduced ? 0 : i];
  return (
    <Link
      ref={el}
      to={cur.to}
      tabIndex={-1}
      data-testid="hero-word"
      data-w={reduced ? HERO_WORDS[0].word : text}
      data-longest={LONGEST}
      className="px-rot"
      onMouseEnter={() => { paused.current = true; }}
      onMouseLeave={() => { paused.current = false; }}
    />
  );
}
