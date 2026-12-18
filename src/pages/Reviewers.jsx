import { lazy, Suspense, useEffect, useState } from 'react';
import Email from '../components/Email';
import LabShell, { Label, serif } from '../components/LabShell';
import { REVIEWERS as R, REVIEWERS_MD } from '../reviewers';

// /reviewers (/review redirects here): review packs or machine security, all in the browser. Copy lives in
// src/reviewers.js; the live flow (sign-up, machine, form) is a lazy chunk that loads after the first paint.
const ReviewApp = lazy(() => import('../components/ReviewApp'));

export default function Reviewers() {
  const [tab, setTab] = useState('packs');
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (window.location.hash === '#security') setTab('security');
    setLive(true);
  }, []);
  const pick = (t) => {
    setTab(t);
    window.history.replaceState(null, '', t === 'security' ? '#security' : window.location.pathname);
  };
  const h2 = 'text-[24px] leading-tight text-ink sm:text-[30px]';
  const li = 'border-l border-line pl-4';
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-8 pt-32 sm:px-8 md:pt-40">
        <Label>Reviewers</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{R.title}</h1>
        <p data-testid="reviewers-lead" className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">{R.lead}</p>
        <div role="tablist" data-md-skip="true" className="mt-8 flex flex-wrap gap-2">
          {R.tabs.map(([k, t]) => (
            <button key={k} role="tab" aria-selected={tab === k} data-testid={`reviewers-tab-${k}`} type="button" onClick={() => pick(k)}
              className={`rounded-full px-4 py-2 text-[15px] ${tab === k ? 'bg-ink text-[#0f0f0e]' : 'border border-line text-muted hover:text-ink'}`}>{t}</button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <div hidden={tab !== 'packs'}>
          <h2 style={serif} className={h2}>Review packs: six steps</h2>
          <ul data-testid="reviewers-steps" className="mt-5 grid max-w-[52rem] gap-3 text-[15px] leading-relaxed text-muted">
            {R.steps.map(([t, d], i) => <li key={t} className={li}><span className="text-ink">{i + 1}. {t}.</span> {d}</li>)}
          </ul>
          <p className="mt-4 max-w-[44rem] text-[15px] text-ink">{R.time}</p>
        </div>
        <div hidden={tab !== 'security'}>
          <h2 style={serif} className={h2}>Review workspace security</h2>
          <p className="mt-4 max-w-[44rem] text-[15px] leading-relaxed text-muted">{R.security.lead} Same sign-up and reviewer ID as for packs.</p>
          <h3 className="mt-6 text-[17px] text-ink">What to test</h3>
          <ul data-testid="security-areas" className="mt-3 grid max-w-[52rem] gap-3 text-[15px] leading-relaxed text-muted">
            {R.security.areas.map(([k, t, d]) => <li key={k} className={li}><span className="text-ink">{t}.</span> {d}</li>)}
          </ul>
          <h3 className="mt-6 text-[17px] text-ink">Rules of engagement (every area)</h3>
          <ul data-testid="security-rules" className="mt-3 grid max-w-[52rem] gap-3 text-[15px] leading-relaxed text-muted">
            {R.security.rules.map((t) => <li key={t} className={li}>{t}</li>)}
          </ul>
          <p className="mt-4 max-w-[44rem] text-[15px] text-ink">{R.security.safeHarbour} <a className="underline decoration-line underline-offset-4" href={R.security.disclosure}>security disclosure</a> ({R.security.disclosureContact}).</p>
        </div>

        <div data-md-skip="true" className="mt-10 rounded-2xl border border-line bg-[#121211] p-4 sm:p-6">
          {live ? <Suspense fallback={<p className="text-[14px] text-muted">Loading…</p>}><ReviewApp tab={tab} /></Suspense>
            : <p className="text-[14px] text-muted">Loading the review form…</p>}
        </div>
        <p hidden data-md={REVIEWERS_MD}>{REVIEWERS_MD}</p>

        <h2 style={serif} className={`${h2} mt-14`}>Rules for pack reviews</h2>
        <ul data-testid="reviewers-rules" className="mt-5 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {R.rules.map((t) => <li key={t} className={li}>{t}</li>)}
        </ul>
        <p className="mt-6 max-w-[44rem] text-[14px] leading-relaxed text-faint">{R.cli}</p>
        <p data-testid="reviewers-send" className="mt-10 max-w-[44rem] text-[18px] leading-snug text-ink">
          Questions? <Email address={R.contact} className="underline decoration-line underline-offset-4" />
        </p>
      </section>
    </LabShell>
  );
}
