import { sent } from '../lib/sent';
import Talk from '../components/Talk';
import { CHANCE, LINKEDIN_RE, MAIL, NO_MAIL, REG, once, withLinkedIn } from '../talk';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, More, mono, serif } from '../components/LabShell';
import {
  ASK_GPUS, askedGpu, CREDIT_UNIT, DEFAULT_CREDITS, GRANT_RUN_LIMIT, FAQ, GPU_API, GPU_LIVE, GPU_PAGE, GPU_TERMS, GRANT_GPUS, IMAGES, PRICES_SNAPSHOT, PRICES_URL,
  SAFETY, WAYS, fmtCredits, minutesFor, GPU_FREE_NOTICE, PAID_TIER_WAITLIST,
} from '../gpu';

const browser = () => typeof window !== 'undefined' && typeof fetch !== 'undefined' && !navigator.userAgent.includes('jsdom');
const fmtTime = (iso) => (iso ? iso.replace('T', ' ').replace(/:\d\dZ$/, ' UTC') : '-');

export function usePrices() {
  const [data, setData] = useState(PRICES_SNAPSHOT);
  useEffect(() => {
    if (!browser()) return undefined;
    let alive = true;
    fetch(PRICES_URL).then((r) => r.json()).then((d) => alive && d?.models?.some((m) => m.available) && setData(d)).catch(() => {});
    return () => { alive = false; };
  }, []);
  return data;
}

export function PriceTable({ data }) {
  const rows = data?.models ?? [];
  return (
    <div>
      <p data-testid="gpu-source" className="text-[14px] text-muted">
        {GPU_PAGE.sourceLine}, updated <time dateTime={data?.updated_iso}>{fmtTime(data?.updated_iso)}</time>.
      </p>
      <div className="mt-6 overflow-x-auto">
        <table data-testid="gpu-prices" data-md-table="" className="lp-gpu-table w-full sm:min-w-[560px] border-collapse text-left text-[14px]">
          <thead>
            <tr className={`${mono} text-[10px] text-faint`}>
              <th className="border-b border-line py-3 pr-4 font-normal">GPU</th>
              <th className="lp-gpu-x border-b border-line py-3 pr-4 font-normal">VRAM</th>
              <th className="border-b border-line py-3 pr-4 text-right font-normal">From, credits / hour</th>
              <th className="lp-gpu-x border-b border-line py-3 pr-4 text-right font-normal">Typical, credits / hour</th>
              <th className="lp-gpu-x border-b border-line py-3 pr-4 text-right font-normal">Available</th>
              <th className="border-b border-line py-3 font-normal">Grant</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.gpu} className="text-ink">
                <td className="border-b border-line py-3 pr-4">{r.gpu}<span className="block text-[12px] text-faint sm:hidden">{r.vram_gb ? `${r.vram_gb} GB` : ''}</span></td>
                <td className="lp-gpu-x border-b border-line py-3 pr-4 text-muted">{r.vram_gb ? `${r.vram_gb} GB` : '-'}</td>
                <td className="border-b border-line py-3 pr-4 text-right tabular-nums">{r.available ? fmtCredits(r.lowest_credits_h) : '-'}</td>
                <td className="lp-gpu-x border-b border-line py-3 pr-4 text-right tabular-nums">{r.available ? fmtCredits(r.median_credits_h) : '-'}</td>
                <td className="lp-gpu-x border-b border-line py-3 pr-4 text-right tabular-nums text-muted">{r.available || 'none now'}</td>
                <td className="border-b border-line py-3 text-muted">{r.grant_ok ? 'Yes' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] text-faint">{data?.filter}. The table shows the prices of the time above; the page loads the live prices when it opens. Live copies, refreshed about every {Math.round((data?.refresh_seconds || 1200) / 60)} minutes: <a href="/gpu.json" className="underline decoration-line underline-offset-4 hover:text-muted">/gpu.json</a> and <a href="/gpu.md" className="underline decoration-line underline-offset-4 hover:text-muted">/gpu.md</a>.</p>
    </div>
  );
}

function GrantForm() {
  const [state, setState] = useState({ busy: false, err: null, done: null });
  const key = useRef(null);
  const [gpu, setGpu] = useState('any');
  useEffect(() => setGpu(askedGpu(window.location.search)), []); // after the first paint: the page is prerendered without it
  if (!GPU_LIVE.grants) {
    return <p data-testid="grant-form-soon" className="text-[14px] text-muted">The web form opens here once grant reviews start. The same application works from the CLI and MCP in the next logicpacks release.</p>;
  }
  const submit = async (e) => {
    e.preventDefault();
    key.current ||= once();
    const f = new FormData(e.currentTarget);
    setState({ busy: true, err: null, done: null });
    try {
      const r = await fetch(`${GPU_API}/grants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: withLinkedIn(f.get('idea'), f.get('linkedin')), github: f.get('github'), sdg: f.get('sdg') || null, gpu: f.get('gpu'), minutes: Number(f.get('minutes')), email: f.get('email') || undefined, once: key.current }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(d.error || `The grant service did not answer (error ${r.status}). Your text is kept: try again in a minute.`), { ours: true });
      setState({ busy: false, err: null, done: d });
      sent('gpu_grant');
    } catch (err) {
      // a network failure is the browser's own TypeError ('Failed to fetch'): plain words instead (r2-site-gpu-form-raw-fetch-error)
      setState({ busy: false, err: err && err.ours ? String(err.message) : 'We could not reach LogicPacks. Check your connection; your text is kept, so try again.', done: null });
    }
  };
  if (state.done) {
    const url = `/gpu/status?id=${state.done.id}`;
    return (
      <div data-testid="grant-done" className="rounded-2xl border border-line p-6">
        <p className="text-[16px] text-ink">Application received. We aim to review within 24 hours.</p>
        <p className="mt-3 text-[14px] text-muted">Keep this link: it is how you check your status and claim the grant. {NO_MAIL}</p>
        <p className="mt-3 break-all"><Link to={url} className="text-ink underline decoration-line underline-offset-4">{`logicpacks.io${url}`}</Link></p>
      </div>
    );
  }
  const field = 'mt-2 w-full rounded-xl border border-line bg-[#141413] px-4 py-3 text-[15px] text-ink placeholder:text-faint focus:border-muted focus:outline-none';
  return (
    <form data-testid="grant-form" onSubmit={submit} onChange={() => { key.current = null; }} className="space-y-5">
      <label className="block text-[14px] text-muted">Your project idea (what you will build, and why a GPU)
        <textarea name="idea" required minLength={30} maxLength={2000} rows={5} className={field} placeholder="A speech model for crop advice in Urdu, fine-tuned on open data..." />
      </label>
      <label className="block text-[14px] text-muted">GitHub link (your profile or the repo)
        <input name="github" required type="url" pattern="https://github\.com/.+" className={field} placeholder="https://github.com/you/project" />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-[14px] text-muted">Email (optional)
          <input name="email" type="email" maxLength={200} autoComplete="email" className={field} placeholder="you@example.com" />
        </label>
        <label className="block text-[14px] text-muted">LinkedIn (optional)
          <input name="linkedin" type="url" pattern={LINKEDIN_RE} maxLength={200} className={field} placeholder="https://www.linkedin.com/in/you" />
        </label>
      </div>
      <p data-testid="grant-chance" className="text-[14px] text-muted">{CHANCE}</p>
      <div className="grid gap-5 sm:grid-cols-3">
        <label className="block text-[14px] text-muted">GPU
          <select name="gpu" className={field} value={gpu} onChange={(e) => setGpu(e.target.value)}>
            <option value="any">Any</option>
            {GRANT_GPUS.map((g) => <option key={g} value={g}>{g}</option>)}
            <optgroup label="Assigned per account">{ASK_GPUS.map((g) => <option key={g} value={g}>{g}</option>)}</optgroup>
          </select>
        </label>
        <label className="block text-[14px] text-muted">How long
          <select name="minutes" className={field} defaultValue="60">
            {[15, 30, 60, 120].map((m) => <option key={m} value={m}>{m === 60 ? '1 hour' : m === 120 ? '2 hours' : `${m} minutes`}</option>)}
          </select>
        </label>
        <label className="block text-[14px] text-muted">UN SDG (optional)
          <select name="sdg" className={field} defaultValue="">
            <option value="">None</option>
            {Array.from({ length: 17 }, (_, i) => <option key={i + 1} value={String(i + 1)}>{`Goal ${i + 1}`}</option>)}
          </select>
        </label>
      </div>
      {ASK_GPUS.includes(gpu) && <p data-testid="gpu-ask" className="text-[14px] text-muted">We assign the {gpu} per account. Say in your idea why you need it.</p>}
      <p className="text-[13px] text-faint">By applying you accept the <Link to="/gpu/terms" className="underline decoration-line underline-offset-4 hover:text-muted">GPU terms</Link>. We store your idea, links, email and a hash of your IP address. How long, and how to remove it: <Link to="/privacy#grants" className="underline decoration-line underline-offset-4 hover:text-muted">Privacy</Link>.</p>
      {state.err && <p role="alert" className="text-[14px] text-ink">Could not apply: {state.err}</p>}
      <button type="submit" disabled={state.busy} className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-page hover:bg-white disabled:opacity-60">
        {state.busy ? 'Sending' : 'Apply for a GPU grant'}
      </button>
    </form>
  );
}

export default function Gpu() {
  const data = usePrices();
  const mid = (data?.models ?? []).find((m) => m.gpu === 'RTX 4090' && m.median_credits_h);
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-12 pt-32 sm:px-8 md:pt-40">
        <Label>GPU</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[42px] leading-[0.98] text-ink sm:text-[80px]">{GPU_PAGE.title}</h1>
        <p className="mt-6 max-w-[42rem] text-[17px] leading-relaxed text-muted">{GPU_PAGE.lead}</p>
        <p data-testid="gpu-pay-line" className="mt-4 max-w-[42rem] border-l border-muted pl-4 text-[16px] text-ink">{GPU_PAGE.payLine}</p>
        <p data-testid="gpu-free-notice" className="mt-4 max-w-[42rem] text-[14px] leading-relaxed text-muted">{GPU_FREE_NOTICE}{GPU_LIVE.deploy ? <> {PAID_TIER_WAITLIST.replace(/: join the waitlist\.$/, ':')} <a href="/deploy#paid" className="underline decoration-line underline-offset-4 hover:text-ink">join the waitlist</a>.</> : null}</p>
      </section>

      <section id="prices" data-sublabel="Prices" className="scroll-mt-28 border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="01">Hourly prices</Label>
          <h2 style={serif} className="mt-6 text-[36px] leading-[1.05] text-ink sm:text-[48px]">What a GPU costs right now</h2>
          <div className="mt-8"><PriceTable data={data} /></div>
        </div>
      </section>

      <section id="ways" data-sublabel="Three ways" className="scroll-mt-28 border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="02">Three ways</Label>
          <h2 style={serif} className="mt-6 text-[36px] leading-[1.05] text-ink sm:text-[48px]">Three ways to get a GPU</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WAYS.map((w) => (
              <div key={w.id} data-testid={`way-${w.id}`} className="flex min-w-0 flex-col rounded-2xl border border-line p-5 sm:p-6">
                <div className={`${mono} text-faint`}>{w.n}</div>
                <h3 className="mt-3 text-[20px] text-ink">{w.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{w.body}</p>
                {w.id === 'grant' && mid && <p className="mt-3 text-[13px] text-faint">{`Today: ${DEFAULT_CREDITS} credits = about ${minutesFor(DEFAULT_CREDITS, mid.median_credits_h)} minutes on an RTX 4090 at the typical price.`}</p>}
                {w.id === 'cpu' && <p className="mt-3 text-[13px] text-faint">{GPU_LIVE.deploy ? <Link to="/deploy" className="underline decoration-line underline-offset-4 hover:text-muted">LogicPacks Deploy</Link> : 'LogicPacks Deploy arrives in the next logicpacks release.'}</p>}
                {w.cmds.length > 0 && (
                  <div className="mt-5 space-y-2">
                    {w.cmds.map((c) => <Cmd key={c} text={c} />)}
                    {!GPU_LIVE.cli && <p className="text-[12px] text-faint">The gpu commands ship in the next logicpacks release.</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="apply" data-sublabel="Grant" className="scroll-mt-28 border-t border-line">
        <div className="mx-auto grid max-w-site gap-10 px-4 py-16 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <Label n="03">Grant</Label>
            <h2 style={serif} className="mt-6 text-[36px] leading-[1.05] text-ink sm:text-[48px]">Apply for a GPU grant</h2>
            <p className="mt-6 text-[15px] leading-relaxed text-muted">{DEFAULT_CREDITS} GPU credits by default. {GRANT_RUN_LIMIT}. We aim to review within 24 hours. {CREDIT_UNIT}.</p>
          </div>
          <div className="md:col-span-8 md:pt-10"><GrantForm /></div>
        </div>
      </section>

      <section id="safety" data-sublabel="Safety" className="scroll-mt-28 border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="04">Safety</Label>
          <h2 style={serif} className="mt-6 text-[36px] leading-[1.05] text-ink sm:text-[48px]">How boxes stay safe and stop on time</h2>
          <More className="mt-8">
            <ul data-testid="gpu-safety" className="grid max-w-[60rem] gap-3 text-[15px] leading-relaxed text-muted md:grid-cols-2">
              {SAFETY.map((t) => <li key={t} className="border-l border-line pl-4">{t}</li>)}
            </ul>
          </More>
          <p className="mt-6 text-[14px] text-muted">Images: {IMAGES.map(([k, v]) => `${k} (${v})`).join('; ')}. Terms: <Link to="/gpu/terms" className="underline decoration-line underline-offset-4 hover:text-ink">GPU terms</Link>.</p>
        </div>
      </section>

      <section id="questions" data-sublabel="Questions" className="scroll-mt-28 border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="05">Questions</Label>
          <More className="mt-8"><dl className="max-w-[48rem] divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <div key={q} className="py-5">
                <dt className="text-[16px] text-ink">{q}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-muted">{a}</dd>
              </div>
            ))}
          </dl></More>
        </div>
      </section>
    </LabShell>
  );
}

export function GpuTerms() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <Label>GPU</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[64px]">Terms for GPUs</h1>
        <ul data-testid="gpu-terms" className="mt-8 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {GPU_TERMS.map((t) => <li key={t} className="border-l border-line pl-4">{t}</li>)}
        </ul>
        <p className="mt-6 text-[13px] text-faint">These add to the general <a href="/terms" className="underline decoration-line underline-offset-4 hover:text-muted">terms</a>. Prices and the grant form: <Link to="/gpu" className="underline decoration-line underline-offset-4 hover:text-muted">/gpu</Link>.</p>
      </section>
    </LabShell>
  );
}

const session = () => { try { return JSON.parse(localStorage.getItem('lp-review-session') || 'null')?.token || null; } catch { return null; } };

// An approved grant goes to the account signed in here; without a sign-in, /access and back to this page.
export function ClaimButton({ id, onClaimed, claim: own }) {
  const [tok, setTok] = useState(null);
  const [who, setWho] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const signIn = () => {
    try { localStorage.removeItem('lp-review-session'); sessionStorage.setItem('lp-access-next', 'gpu'); sessionStorage.setItem('lp-gpu-grant', id); } catch { /* the link still works by hand */ }
    window.location.href = '/access?next=gpu';
  };
  const post = async (url, body) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || `HTTP ${r.status}`), { status: r.status });
    return d;
  };
  useEffect(() => { // whose account it is, before the button is there; an ended sign-in counts as none
    const t = session();
    if (t && browser()) post(`${REG}/v1/web/me`, { token: t }).then((d) => { setWho(d.handle); setTok(t); }).catch((e) => (e.status === 401 ? null : setErr(String(e.message || e))));
  }, []);
  const claim = async () => {
    setBusy(true); setErr(null);
    try {
      if (own) { onClaimed(await own(tok).catch((e) => { if (e.status === 401) signIn(); throw e; })); return; }
      let code;
      try { ({ code } = await post(`${REG}/v1/web/link-code`, { token: tok, aud: 'gpu' })); } catch (e) { if (e.status === 401) { signIn(); return; } throw e; }
      onClaimed(await post(`${GPU_API}/grants/${encodeURIComponent(id)}/claim`, { code }));
    } catch (e) { setErr(String(e.message || e)); setBusy(false); }
  };
  return (
    <div data-testid="grant-claim" className="py-2">
      {tok && <p className="mb-4">The credits go to <span className="text-ink">@{who}</span>. <button type="button" onClick={signIn} className="underline decoration-line underline-offset-4 hover:text-ink">Use another account</button></p>}
      {!tok && <p className="mb-4">Claiming needs a LogicPacks account: sign in or create one, and you come back to this page.</p>}
      <button type="button" disabled={busy} onClick={tok ? claim : signIn} className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[14px] font-medium text-page hover:bg-white disabled:opacity-60">
        {busy ? 'Claiming' : tok ? 'Claim your credits' : 'Sign in to claim'}
      </button>
      {err && <p role="alert" className="mt-3 text-[14px] text-ink">Could not claim: {err}</p>}
    </div>
  );
}

export function GpuStatus() {
  const [s, setS] = useState({ loading: true });
  const [id, setId] = useState(null);       // read after the first render: the prerendered page has no id
  useEffect(() => setId(new URLSearchParams(window.location.search).get('id')), []);
  useEffect(() => {
    if (!browser() || !id) { setS({ loading: false }); return undefined; }
    setS({ loading: true });
    let alive = true;
    const load = () => fetch(`${GPU_API}/grants/${encodeURIComponent(id)}`).then(async (r) => {
      const d = await r.json();
      if (alive) setS((was) => (r.ok ? { loading: false, g: d, mine: was.mine } : { loading: false, err: d.error || `HTTP ${r.status}` }));
    }).catch((e) => alive && setS({ loading: false, err: String(e) }));
    load();
    const t = setInterval(load, 60000);
    return () => { alive = false; clearInterval(t); };
  }, [id]);
  const g = s.g;
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label>GPU grant</Label>
        <h1 style={serif} className="mt-8 text-[44px] leading-none text-ink sm:text-[64px]">
          {g ? { pending: 'Under review.', approved: 'Approved.', rejected: 'Not this time.' }[g.status] || g.status : 'Grant status.'}
        </h1>
        <div data-testid="grant-status" className="mt-8 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {!id && <p>Open the status link you got when you applied (it ends in ?id=gg_...), or run <code className="text-ink">logicpacks gpu grant status</code>.</p>}
          {s.loading && id && <p>Checking.</p>}
          {s.err && <p>{s.err}</p>}
          {g && (
            <>
              {g.status === 'pending' && <p>We aim to review within 24 hours. This page checks again every minute. {NO_MAIL}</p>}
              {g.status === 'approved' && <p>{`${g.credits} GPU credits (${CREDIT_UNIT}).`}{g.balance != null ? ` Balance now: ${g.balance} credits.` : ''}</p>}
              {g.claimed_note && !s.mine && <p data-testid="grant-claimed-note">{g.claimed_note}</p>}
              {g.note && <p>Note from the reviewer: {g.note}</p>}
              {g.web_claim && <ClaimButton id={g.id} onClaimed={(d) => setS({ loading: false, g: d, mine: true })} />}
              {s.mine && <p data-testid="grant-claimed" className="text-ink">The credits are in your account.</p>}
              {g.web_claim && <p className="text-[13px] text-faint">Or with the command line:</p>}
              {g.next && <Cmd text={g.next.replace(/^(claim it|launch): /, '').replace(/ \(.*\)$/, '')} />}
              <p className="text-[13px] text-faint">{`Grant ${g.id} · asked for ${g.minutes} min on ${g.gpu === 'any' ? 'any GPU' : g.gpu} · applied ${new Date(g.created * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC`}</p>
            </>
          )}
        </div>
        {g && <Talk id={g.id} />}
        <p className="mt-10 text-[13px] text-faint"><Link to="/gpu" className="underline decoration-line underline-offset-4 hover:text-muted">GPU prices and grants</Link></p>
      </section>
    </LabShell>
  );
}
