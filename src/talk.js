// The conversation on a grant request (registry/granttalk.py). Two switches, off until the servers have them: TALK shows the conversation and the
// request pages; MAIL shows the email field and replaces "We do not email you" everywhere (src/hosted.js, src/gpu.js, landing/grants, the md files).
const env = (k) => (import.meta.env?.[k] ?? globalThis.process?.env?.[k] ?? '0') === '1';
export const TALK = env('VITE_GRANT_TALK');
export const MAIL = TALK && env('VITE_GRANT_MAIL');
export const REG = 'https://api.logicpacks.io';
export const talkCall = async (path, body) => {
  const r = await fetch(`${REG}/v1/web/access/talk${path ? `/${path}` : ''}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || `HTTP ${r.status}`), { status: r.status });
  return d;
};
export const EMAIL_LINE = 'Leave an email and we can reply to you.';
export const NO_MAIL = MAIL ? 'With a confirmed email you get a mail when we reply or decide. Without one, look at your status link.' : 'We do not email you.';
// One random number per form: a double click or a retry after a lost answer is the same request; changing the form makes a new one.
export const once = () => globalThis.crypto.randomUUID();
