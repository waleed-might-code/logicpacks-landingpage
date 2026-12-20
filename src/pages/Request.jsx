import { useCallback, useEffect, useState } from 'react';
import LabShell, { Label, serif } from '../components/LabShell';
import Talk from '../components/Talk';
import { ClaimButton } from './Gpu';
import { talkCall } from '../talk';

// /request: a credit request (?id=ar_...) or one from the Grants page (?id=gr_...), and the two links in our mails (#confirm=, #stop=).
const HEAD = { pending: 'Under review.', approved: 'Approved.', denied: 'Not this time.', rejected: 'Not this time.' };
const credits = (r) => (r.unit === 'creative' ? Math.round(r.amount * 100) : r.amount);

function MailLink({ act, token }) {
  const [s, setS] = useState({});
  const go = async () => {
    setS({ busy: true });
    try { setS({ done: await talkCall('email', { action: act, token }) }); } catch (e) { setS({ err: e.message }); }
  };
  if (s.done) {
    return act === 'stop' ? <p data-testid="mail-done">Done. You get no more mails about LogicPacks grants.</p>
      : (
        <p data-testid="mail-done">Your email is confirmed. We mail you when we reply or decide.{' '}
          {(s.done.requests || []).map((x, i, all) => <a key={x.url} href={x.url} className="mr-3 text-ink underline decoration-line underline-offset-4">{all.length > 1 ? `Open the request of ${new Date(x.sent * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC` : 'Open your request'}</a>)}
        </p>
      );
  }
  return (
    <>
      <p>{act === 'stop' ? 'Stop all mails about LogicPacks grants?' : 'Confirm that we may mail you when we reply to your grant request or decide on it.'}</p>
      <button type="button" disabled={s.busy} onClick={go} className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-page hover:bg-white disabled:opacity-60">{act === 'stop' ? 'Stop the mails' : 'Confirm my email'}</button>
      {s.err && <p role="alert" className="text-ink">{s.err}</p>}
    </>
  );
}

export default function Request() {
  const [at, setAt] = useState({});
  const [v, setV] = useState(null);
  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1));
    const act = h.get('confirm') ? 'confirm' : h.get('stop') ? 'stop' : null;
    setAt((was) => (was.act ? was : { id: new URLSearchParams(window.location.search).get('id'), act, token: act && h.get(act) }));   // the hash is gone after the first read
    if (act) window.history.replaceState(null, '', window.location.pathname);
  }, []);
  const onView = useCallback((d) => setV((was) => ({ ...d, mine: d.mine || was?.mine })), []);
  const r = v?.request;
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label>{r ? `${r.what} grant` : 'Grant request'}</Label>
        <h1 style={serif} className="mt-8 text-[44px] leading-none text-ink sm:text-[64px]">{at.act ? (at.act === 'stop' ? 'Stop mails.' : 'Confirm your email.') : r ? HEAD[r.status] || r.status : 'Your request.'}</h1>
        <div data-testid="request-status" className="mt-8 max-w-[44rem] space-y-4 text-[15px] leading-relaxed text-muted">
          {at.act && <MailLink act={at.act} token={at.token} />}
          {!at.act && !at.id && <p>Open the status link you got when you sent your request.</p>}
          {r && (
            <>
              {r.status === 'pending' && <p>A person reads every request. This page checks again every minute.</p>}
              {r.amount ? <p>{credits(r)} credits.</p> : null}
              {r.note && <p>Note from the reviewer: {r.note}</p>}
              {r.claim && <ClaimButton id={at.id} claim={(token) => talkCall('claim', { token, id: at.id })} onClaimed={onView} />}
              {r.claimed && <p data-testid="grant-claimed" className="text-ink">{v.mine ? 'The credits are in your account.' : 'These credits were claimed.'}</p>}
              <p className="text-[13px] text-faint">Sent {new Date(r.created * 1000).toISOString().slice(0, 10)}</p>
            </>
          )}
        </div>
        {!at.act && at.id && <Talk id={at.id} onView={onView} />}
      </section>
    </LabShell>
  );
}
