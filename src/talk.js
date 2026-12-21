// The conversation on a grant request (registry/granttalk.py). Two switches. TALK is on since 2026-12-20; MAIL is off until Waleed approves the mail texts, then MAIL_ON = true, together with LP_GRANT_MAIL=1 in the registry: TALK shows the conversation and the
// request pages; MAIL shows the email field and replaces "We do not email you" everywhere (src/hosted.js, src/gpu.js, landing/grants, the md files).
const MAIL_ON = false;
const env = (k, on) => { const v = import.meta.env?.[k] ?? globalThis.process?.env?.[k]; return v == null ? on : v === '1'; };
export const TALK = env('VITE_GRANT_TALK', true);
export const MAIL = TALK && env('VITE_GRANT_MAIL', MAIL_ON);
export const REG = 'https://api.logicpacks.io';
export const talkCall = async (path, body) => {
  const r = await fetch(`${REG}/v1/web/access/talk${path ? `/${path}` : ''}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || `HTTP ${r.status}`), { status: r.status });
  return d;
};
export const EMAIL_LINE = 'Leave an email and we can reply to you.';
// Optional on both request forms, whatever MAIL says. While mails are off an address is only in the admin list and no mail leaves by itself.
export const CHANCE = 'Requests with an email and a LinkedIn profile have a better chance.';
export const LINKEDIN_RE = 'https://([a-z]+\\.)?linkedin\\.com/.+';
export const withLinkedIn = (text, url, max = 2000) => { const l = String(url || '').trim(); return l ? `${text.slice(0, max - l.length - 11)}\nLinkedIn: ${l}` : text; };
export const NO_MAIL = MAIL ? 'With a confirmed email you get a mail when we reply or decide. Without one, look at your status link.' : TALK ? 'Our answer and messages are on the request\'s status page.' : 'We do not email you.';
// One random number per form: a double click or a retry after a lost answer is the same request; changing the form makes a new one.
export const once = () => globalThis.crypto.randomUUID();
