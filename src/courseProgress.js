// Course progress (/learn): which lessons are marked completed. No account: it lives in localStorage on this
// browser. To move it to another device, a short "progress code" (LP1- + the completed lessons as a bitmask in
// base 36) restores it there; no server involved (the registry has no per-user key/value store, checked 2026-12-05).
import { useCallback, useEffect, useState } from 'react';
import { LESSONS } from './course';

const KEY = 'lp.course.v1';
const EVENT = 'lp-course-progress';

const valid = (slugs) => [...new Set(slugs)].filter((s) => LESSONS.some((l) => l.slug === s));

export function readProgress() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    return valid(Array.isArray(raw.done) ? raw.done : []);
  } catch {
    return [];
  }
}

export function writeProgress(done) {
  const clean = valid(done);
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ done: clean, updated: new Date().toISOString() }));
  } catch {}
  try {
    window.dispatchEvent(new Event(EVENT));
  } catch {}
  return clean;
}

// Progress code: bit i set = lesson i+1 done.
export function encodeProgress(done) {
  let bits = 0;
  LESSONS.forEach((l, i) => {
    if (done.includes(l.slug)) bits |= 1 << i;
  });
  return `LP1-${bits.toString(36).toUpperCase()}`;
}

export function decodeProgress(code) {
  const m = String(code || '').trim().toUpperCase().match(/^LP1-([0-9A-Z]{1,4})$/);
  if (!m) return null;
  const bits = parseInt(m[1], 36);
  if (!Number.isFinite(bits) || bits < 0 || bits >= 1 << LESSONS.length) return null;
  return LESSONS.filter((_, i) => bits & (1 << i)).map((l) => l.slug);
}

// The first lesson not done yet (or the first lesson), for "Continue where you left off".
export const nextLesson = (done) => LESSONS.find((l) => !done.includes(l.slug)) ?? null;

// React hook: progress that survives reloads, stays in step across tabs. Empty on the server render, so the
// prerendered HTML and the markdown twins never depend on anyone's progress.
export function useProgress() {
  const [done, setDone] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setDone(readProgress());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const set = useCallback((next) => setDone(writeProgress(next)), []);
  const toggle = useCallback((slug) => {
    const cur = readProgress();
    const on = !cur.includes(slug);
    set(on ? [...cur, slug] : cur.filter((s) => s !== slug));
    return on;
  }, [set]);
  return { done, ready, toggle, set, isDone: (slug) => done.includes(slug) };
}
