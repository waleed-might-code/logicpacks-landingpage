import { HOSTING_QUESTION, HOSTING_URL } from '../computeNotice';

// The small (i) next to the line about our servers (Waleed 2026-12-06). A real link, so it works with a tap, a
// click, the keyboard and a screen reader; the question shows as a bubble on hover and focus where there is room.
// In the markdown twins it reads as a plain link with the question as its text.
export default function HostInfo({ className = '', newTab = false }) {
  return (
    <a href={HOSTING_URL} {...(newTab ? { target: '_blank', rel: 'noopener' } : {})} className={`px-info ${className}`} aria-label={HOSTING_QUESTION} title={HOSTING_QUESTION} data-testid="host-info">
      <span aria-hidden="true" className="px-info__i">i</span>
      <span className="px-info__tip">{HOSTING_QUESTION}</span>
    </a>
  );
}

// A sentence about where your work runs, with the (i) right after that phrase. Text without one is returned as is.
// No hosting claims we can't back (coordinator 2026-12-28): the hooks are the plain lines, not a server grade.
export const HOST_INFO_HOOK = /your work is kept and you can come back\.|hosted by LogicPacks\./;
export function WithHostInfo({ text }) {
  const m = HOST_INFO_HOOK.exec(text);
  if (!m) return text;
  const cut = m.index + m[0].length;
  return <>{text.slice(0, cut)}<HostInfo />{text.slice(cut)}</>;
}
