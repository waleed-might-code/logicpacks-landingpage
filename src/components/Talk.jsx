import { useCallback, useEffect, useState } from 'react';
import { MAIL, TALK, talkCall } from '../talk';

const field = 'mt-2 w-full rounded-xl border border-line bg-[#141413] px-4 py-3 text-[15px] text-ink placeholder:text-faint focus:border-muted focus:outline-none';
const button = 'inline-flex h-11 items-center rounded-full border border-line px-5 text-[14px] text-ink hover:border-muted disabled:opacity-60';
const day = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

// What we and the applicant wrote on one request, and the email for it. Everyone with the link sees this, so it never shows an address.
export default function Talk({ id, onView }) {
  const [v, setV] = useState(null);
  const [text, setText] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState(null);
  const take = useCallback((d) => { setV(d); onView?.(d); }, [onView]);
  useEffect(() => {
    if (!TALK || !id || navigator.userAgent.includes('jsdom')) return undefined;
    let alive = true;
    const load = () => document.hidden || talkCall('', { id, action: 'read' }).then((d) => { if (alive) { take(d); setErr(null); } }).catch((e) => alive && setErr(e.message));
    load();
    const t = setInterval(load, 60000);
    return () => { alive = false; clearInterval(t); };
  }, [id, take]);
  const act = (what, body, after) => async (e) => {
    e?.preventDefault(); setBusy(what); setErr(null);
    try { take(await talkCall('', { id, ...body })); after?.(); } catch (x) { setErr(x.message); }
    setBusy('');
  };
  if (!TALK || !id) return null;
  return (
    <section data-testid="talk" aria-label="Messages" className="mt-12 max-w-[44rem] border-t border-line pt-8">
      <h2 className="text-[18px] text-ink">Messages</h2>
      <p className="mt-2 text-[14px] text-muted">Write to us about this request. Anyone with this link can read what is here.</p>
      {v?.messages.length ? (
        <ol className="mt-6 space-y-5">
          {v.messages.map((m, i) => (
            <li key={i} className={m.from === 'you' ? 'pl-6 sm:pl-16' : 'pr-6 sm:pr-16'}>
              <p className="text-[12px] text-faint">{m.from === 'you' ? 'You' : 'LogicPacks'} · {day(m.ts)}</p>
              <p className={`mt-1 whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-[15px] leading-relaxed text-ink ${m.from === 'you' ? 'border border-line' : 'bg-[#1c1c1a]'}`}>{m.body}</p>
            </li>
          ))}
        </ol>
      ) : null}
      {v?.can_write && (
        <form onSubmit={act('write', { action: 'write', body: text }, () => setText(''))} className="mt-6">
          <label className="block text-[14px] text-muted">Your message
            <textarea data-testid="talk-text" required minLength={2} maxLength={v.max_chars} rows={4} value={text} onChange={(e) => setText(e.target.value)} className={field} />
          </label>
          <button type="submit" disabled={!!busy} className={`${button} mt-3`}>{busy === 'write' ? 'Sending' : 'Send'}</button>
        </form>
      )}
      {MAIL && v?.mails && (v.email === 'none' || v.email === 'unsent') && (
        <form onSubmit={act('email', { action: 'email', email })} className="mt-8">
          {v.email === 'unsent' && <p data-testid="talk-unsent" role="status" className="mb-4 text-[14px] text-ink">No mail went to that address, so we can&rsquo;t mail you there yet. Try again later or use another one. Our reply is on this page either way.</p>}
          <label className="block text-[14px] text-muted">Email (optional). We mail you when we reply or decide.
            <input data-testid="talk-email" type="email" required maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@example.com" />
          </label>
          <button type="submit" disabled={!!busy} className={`${button} mt-3`}>{busy === 'email' ? 'Saving' : 'Save email'}</button>
        </form>
      )}
      {MAIL && v?.mails && ['waiting', 'on', 'stopped'].includes(v.email) && (
        <p data-testid="talk-mail" className="mt-8 text-[14px] text-muted">
          {v.email === 'on' ? 'We mail you when we reply or decide.' : v.email === 'stopped' ? 'You stopped our mails to this address. Our reply is on this page.' : 'Open the mail we sent you and confirm your email. Until then we send nothing else. An address gets one such mail in 30 days.'}{' '}
          <button type="button" disabled={!!busy} onClick={act('remove', { action: 'email-remove' })} className="underline decoration-line underline-offset-4 hover:text-ink">Remove my email</button>
        </p>
      )}
      {err && <p role="alert" className="mt-4 text-[14px] text-ink">{err}</p>}
    </section>
  );
}
