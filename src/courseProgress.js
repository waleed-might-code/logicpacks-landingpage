// Course progress (/learn), per track: which lessons are marked completed. No account: it lives in localStorage on
// this browser (agents track: lp.course.v1, kept from the first release; other tracks: lp.course.<id>.v1).
// Another device: a short progress code that names each track, LP2-A<bits>.C<bits> (bit i = lesson i+1 done,
// base 36). Codes from the first release (LP1-<bits>) still restore the agents track. No server involved (the
// registry has no per-user key/value store, checked 2026-12-05).
import { useCallback, useEffect, useState } from 'react';
import { TRACKS, trackById } from './tracks';

const EVENT = 'lp-course-progress';
const keyOf = (id) => (id === 'agents' ? 'lp.course.v1' : `lp.course.${id}.v1`);
const valid = (track, slugs) => [...new Set(slugs)].filter((s) => track.lessons.some((l) => l.slug === s));

export function readProgress(id = 'agents') {
  const track = trackById(id);
  try {
    const raw = JSON.parse(window.localStorage.getItem(keyOf(id)) || '{}');
    return valid(track, Array.isArray(raw.done) ? raw.done : []);
  } catch {
    return [];
  }
}

export function writeProgress(id, done) {
  const clean = valid(trackById(id), done);
  try {
    window.localStorage.setItem(keyOf(id), JSON.stringify({ done: clean, updated: new Date().toISOString() }));
  } catch {}
  try {
    window.dispatchEvent(new Event(EVENT));
  } catch {}
  return clean;
}

// Bit order is fixed per track (track.codeOrder, else lesson order), so adding a lesson never changes old codes.
const orderOf = (track) => track.codeOrder ?? track.lessons.map((l) => l.slug);
const bitsOf = (track, done) => orderOf(track).reduce((b, slug, i) => (done.includes(slug) ? b | (1 << i) : b), 0);
const slugsOf = (track, bits) => orderOf(track).filter((_, i) => bits & (1 << i));

// One code for every track with progress: { agents: [...], cyber: [...] } -> "LP2-A7.C3".
export function encodeAll(byTrack) {
  const parts = TRACKS.map((t) => [t, bitsOf(t, byTrack[t.id] ?? [])]).filter(([, b]) => b > 0).map(([t, b]) => `${t.letter}${b.toString(36).toUpperCase()}`);
  return `LP2-${parts.join('.') || '0'}`;
}

// Returns { trackId: [slugs] } or null. Accepts LP1-<bits> (agents only) and LP2-.
export function decodeAll(code) {
  const c = String(code || '').trim().toUpperCase();
  const v1 = c.match(/^LP1-([0-9A-Z]{1,4})$/);
  if (v1) {
    const t = TRACKS[0];
    const bits = parseInt(v1[1], 36);
    return bits >= 0 && bits < 1 << t.lessons.length ? { agents: slugsOf(t, bits) } : null;
  }
  const v2 = c.match(/^LP2-(0|[A-Z][0-9A-Z]{1,4}(\.[A-Z][0-9A-Z]{1,4})*)$/);
  if (!v2) return null;
  const out = {};
  if (v2[1] === '0') return out;
  for (const part of v2[1].split('.')) {
    const t = TRACKS.find((x) => x.letter === part[0]);
    const bits = parseInt(part.slice(1), 36);
    if (!t || !(bits >= 0 && bits < 1 << t.lessons.length)) return null;
    out[t.id] = slugsOf(t, bits);
  }
  return out;
}

// First-release helpers (agents track), kept for older callers.
export const encodeProgress = (done) => `LP1-${bitsOf(TRACKS[0], done).toString(36).toUpperCase()}`;
export const decodeProgress = (code) => decodeAll(code)?.agents ?? null;

export const nextLesson = (track, done) => track.lessons.find((l) => !done.includes(l.slug)) ?? null;
export const readAll = () => Object.fromEntries(TRACKS.map((t) => [t.id, readProgress(t.id)]));

// React hook for one track. Empty on the server render, so prerendered HTML and markdown twins never depend on
// anyone's progress. `all` holds every track (for the catalog and the progress code).
export function useProgress(id = 'agents') {
  const [all, setAll] = useState({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setAll(readAll());
    sync();
    setReady(true);
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const done = all[id] ?? [];
  const set = useCallback((next, track = id) => writeProgress(track, next), [id]);
  const toggle = useCallback((slug) => {
    const cur = readProgress(id);
    const on = !cur.includes(slug);
    writeProgress(id, on ? [...cur, slug] : cur.filter((s) => s !== slug));
    return on;
  }, [id]);
  return { done, all, ready, toggle, set, isDone: (slug) => done.includes(slug) };
}
