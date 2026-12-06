import { useCallback, useEffect, useRef, useState } from 'react';
import { EMBED_SCRIPT } from '../machines';
import { REVIEWERS as R, REVIEW_API, TURNSTILE_SITEKEY, handleProblem, lastOutput } from '../reviewers';

// The live review flow on /reviewers: sign up (passkey or password), find a pack, a live machine beside the form,
// approve. Nothing here renders before mount except the sign-up form (same markup server and client, so it hydrates).
const API = () => (typeof window !== 'undefined' && window.LP_REVIEW_API) || REVIEW_API;
const KEY = 'lp-review-session';
const field = 'mt-1.5 block w-full rounded-lg border border-line bg-[#0f0f0e] px-3 py-2.5 text-[16px] text-ink placeholder:text-faint focus:border-[#efb548] focus:outline-none';
const label = 'block text-[14px] text-ink';
const btn = 'px-btn disabled:cursor-not-allowed disabled:opacity-50';
const btn2 = 'rounded-full border border-line px-4 py-2 text-[14px] text-ink hover:border-muted disabled:opacity-50';

async function post(path, body) {
  let r;
  try {
    r = await fetch(API() + path, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body || {}) });
  } catch {
    throw new Error('Could not reach LogicPacks. Check your connection and try again.');
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(j.error || (r.status === 429 ? 'Too many tries. Wait a few minutes.' : `Something went wrong (${r.status}).`));
    e.status = r.status;
    throw e;
  }
  return j;
}

// ------------------------------------------------------------------------------------------------ passkeys (WebAuthn)
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function pkCreate(o) {
  const c = await navigator.credentials.create({ publicKey: {
    rp: { id: o.rp_id, name: 'LogicPacks' }, user: { id: unb64u(o.user_id), name: o.handle, displayName: '@' + o.handle },
    challenge: unb64u(o.challenge), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -8 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { userVerification: 'required', residentKey: 'preferred' }, attestation: 'none', timeout: 120000 } });
  return { id: b64u(c.rawId), clientDataJSON: b64u(c.response.clientDataJSON), attestationObject: b64u(c.response.attestationObject), name: 'browser' };
}
async function pkGet(o) {
  const a = await navigator.credentials.get({ publicKey: { rpId: o.rp_id, challenge: unb64u(o.challenge), userVerification: 'required',
    allowCredentials: o.allow.map((id) => ({ type: 'public-key', id: unb64u(id) })), timeout: 120000 } });
  return { id: b64u(a.rawId), clientDataJSON: b64u(a.response.clientDataJSON), authenticatorData: b64u(a.response.authenticatorData), signature: b64u(a.response.signature) };
}
const pkError = (e) => (e && (e.name === 'NotAllowedError' || e.name === 'AbortError') ? 'Passkey cancelled. Try again.' : (e && e.message) || String(e));

// ------------------------------------------------------------------------------------------------ Turnstile + embed
let tsPromise = null;
function loadTurnstile() {
  if (typeof window === 'undefined') return Promise.reject();
  if (window.turnstile) return Promise.resolve(window.turnstile);
  tsPromise = tsPromise || new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => res(window.turnstile);
    s.onerror = () => { tsPromise = null; rej(new Error('human check failed to load')); };
    document.head.appendChild(s);
  });
  return tsPromise;
}
function Turnstile({ onToken, reset }) {
  const box = useRef(null);
  useEffect(() => {
    if (window.LP_REVIEW_QA) { onToken(window.LP_REVIEW_QA); return undefined; }   // our own headless QA (server-checked)
    let id = null;
    let alive = true;
    loadTurnstile().then((ts) => {
      if (!alive || !box.current) return;
      id = ts.render(box.current, { sitekey: TURNSTILE_SITEKEY, appearance: 'interaction-only', callback: onToken, 'expired-callback': () => onToken('') });
    }).catch(() => {});
    return () => { alive = false; if (id !== null && window.turnstile) window.turnstile.remove(id); };
  }, [reset]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={box} data-testid="turnstile" />;
}

let embedPromise = null;
function loadEmbed() {
  if (customElements.get('lp-machine')) return Promise.resolve();
  embedPromise = embedPromise || new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = EMBED_SCRIPT;
    s.async = true;
    s.onload = () => res();
    s.onerror = () => { embedPromise = null; rej(new Error('embed')); };
    document.head.appendChild(s);
  });
  return embedPromise;
}
function Machine({ attrs, elRef, onState }) {
  const host = useRef(null);
  const key = JSON.stringify(attrs);
  useEffect(() => {
    let alive = true;
    let el = null;
    const on = (e) => onState && onState(e.detail || {});
    loadEmbed().then(() => {
      if (!alive || !host.current) return;
      el = document.createElement('lp-machine');
      for (const [k, v] of Object.entries(attrs)) if (v) el.setAttribute(k, v);
      el.setAttribute('source', 'review');
      el.setAttribute('chrome', 'min');
      el.setAttribute('height', window.innerWidth < 640 ? '420' : '560');
      el.addEventListener('lpm-state', on);
      if (elRef) elRef.current = el;
      host.current.replaceChildren(el);
    }).catch(() => { if (host.current) host.current.textContent = 'The machine could not load. Reload the page to try again.'; });
    return () => { alive = false; if (el) { el.removeEventListener('lpm-state', on); el.remove(); } };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={host} data-testid="review-machine" className="min-h-[420px] min-w-0 rounded-xl border border-line bg-[#0f0f0e] sm:min-h-[560px]" />;
}

// ------------------------------------------------------------------------------------------------ account
function Account({ onIn }) {
  const [mode, setMode] = useState('signup');
  const [handle, setHandle] = useState('');
  const [usePw, setUsePw] = useState(false);
  const [pw, setPw] = useState('');
  const [ts, setTs] = useState('');
  const [tsReset, setTsReset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [retry, setRetry] = useState(null);   // a signed-up passkey account whose passkey step was cancelled
  const hp = handleProblem(handle);
  const needTs = mode === 'signup' || usePw;
  const ready = handle && !hp && (!usePw || pw.length >= 12) && (!needTs || ts);

  const finishPasskey = async (s) => {
    const o = s.passkey || (await post('/v1/web/passkey', { token: s.token }));
    try {
      await post('/v1/web/passkey', { token: s.token, presence: o.presence, credential: await pkCreate(o.options) });
    } catch (e) {
      setRetry(s);
      throw new Error(pkError(e));
    }
    setRetry(null);
    onIn({ token: s.token, handle: s.handle, rid: s.rid, method: 'passkey' });
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setErr('');
    try {
      if (mode === 'signup') {
        const s = await post('/v1/web/signup', { handle, method: usePw ? 'password' : 'passkey', password: usePw ? pw : undefined, turnstile: ts });
        if (usePw) onIn({ token: s.token, handle: s.handle, rid: s.rid, method: 'password' });
        else await finishPasskey(s);
      } else if (usePw) {
        onIn(await post('/v1/web/login', { handle, password: pw, turnstile: ts }));
      } else {
        const o = await post('/v1/web/login', { handle, method: 'passkey' });
        let cred;
        try { cred = await pkGet(o.options); } catch (x) { throw new Error(pkError(x)); }
        onIn(await post('/v1/web/login/passkey', { presence: o.presence, credential: cred }));
      }
    } catch (x) {
      setErr(x.message);
      setTs('');
      setTsReset((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form data-testid="review-account" onSubmit={submit} className="grid max-w-[30rem] gap-4">
      <div className="flex gap-2 text-[14px]">
        {[['signup', 'Sign up'], ['login', 'I have a handle']].map(([m, t]) => (
          <button key={m} type="button" onClick={() => { setMode(m); setErr(''); }} className={`rounded-full px-3 py-1.5 ${mode === m ? 'bg-ink text-[#0f0f0e]' : 'border border-line text-muted'}`}>{t}</button>
        ))}
      </div>
      <label className={label}>Handle
        <input data-testid="review-handle" value={handle} onChange={(e) => setHandle(e.target.value.trim())} autoComplete="username"
          autoCapitalize="none" spellCheck="false" placeholder="your_name" className={field} />
        <span data-testid="review-handle-hint" className={`mt-1 block text-[13px] ${hp ? 'text-[#f08a7e]' : 'text-faint'}`}>
          {hp || 'Letters, digits and _ (no hyphens). 3 to 30 characters.'}
        </span>
      </label>
      {usePw ? (
        <label className={label}>Password
          <input data-testid="review-password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} minLength={12}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} className={field} />
          <span className="mt-1 block text-[13px] text-faint">{pw.length < 12 ? `At least 12 characters (${pw.length}/12).` : 'OK.'}</span>
        </label>
      ) : null}
      <button type="button" data-testid="review-method" onClick={() => setUsePw(!usePw)} className="justify-self-start text-[14px] text-muted underline decoration-line underline-offset-4">
        {usePw ? 'Use a passkey instead' : 'No passkey? Use a password'}
      </button>
      {needTs ? <Turnstile onToken={setTs} reset={`${mode}-${usePw}-${tsReset}`} /> : null}
      <div className="flex flex-wrap items-center gap-3">
        <button data-testid="review-signin" type="submit" disabled={!ready || busy} className={btn}>
          {busy ? 'Working…' : mode === 'signup' ? (usePw ? 'Sign up' : 'Sign up with a passkey') : (usePw ? 'Sign in' : 'Sign in with your passkey')}
        </button>
        {retry ? <button type="button" className={btn2} onClick={() => { setBusy(true); setErr(''); finishPasskey(retry).catch((x) => setErr(x.message)).finally(() => setBusy(false)); }}>Try the passkey again</button> : null}
      </div>
      {err ? <p data-testid="review-error" role="alert" className="text-[14px] text-[#f08a7e]">{err}</p> : null}
    </form>
  );
}

function ReviewerId({ me }) {
  const [copied, setCopied] = useState(false);
  const mail = `mailto:${R.contact}?subject=${encodeURIComponent('Reviewer ID ' + me.rid)}&body=${encodeURIComponent(`My reviewer ID: ${me.rid}\nHandle: @${me.handle}\n`)}`;
  return (
    <div data-testid="review-rid" className="rounded-xl border border-[#7ed9a8]/50 bg-[#12151a] p-5">
      <p className="text-[14px] text-muted">Your reviewer ID</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <code data-testid="review-rid-value" className="font-mono text-[22px] text-ink">{me.rid}</code>
        <button type="button" className={btn2} onClick={() => navigator.clipboard?.writeText(me.rid).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <p className="mt-3 text-[15px] text-ink">Email this to <a className="underline decoration-line underline-offset-4" href={mail}>{R.contact}</a> so we can verify you.</p>
    </div>
  );
}

// ------------------------------------------------------------------------------------------------ packs
function PackFinder({ me, onPick }) {
  const [q, setQ] = useState('');
  const [list, setList] = useState(null);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      fetch(`${API()}/v1/web/packs?q=${encodeURIComponent(q)}&me=${encodeURIComponent(me ? me.handle : '')}`)
        .then((r) => r.json()).then((j) => alive && setList(j.packs || [])).catch(() => alive && setList([]));
    }, q ? 250 : 0);
    return () => { alive = false; clearTimeout(t); };
  }, [q, me]);
  return (
    <div className="grid gap-3">
      <input data-testid="review-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search packs: csv, ffmpeg, pdf…" className={field} />
      <p className="text-[13px] text-faint">{q ? 'Matching L2 packs.' : 'Suggested: L2 packs that run in a machine with no keys.'}</p>
      {list === null ? <p className="text-[14px] text-muted">Loading…</p> : list.length === 0 ? <p className="text-[14px] text-muted">No packs match.</p> : (
        <ul data-testid="review-packs" className="grid gap-2">
          {list.map((p) => (
            <li key={`${p.space}/${p.pack}`} className="flex flex-col gap-2 rounded-xl border border-line bg-[#141413] p-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] text-ink">{p.pack} <span className="text-[13px] text-faint">{p.space}</span></p>
                <p className="line-clamp-2 text-[13px] text-muted">{p.summary}</p>
                {!p.runs_here ? <p className="text-[12px] text-[#efb548]">{p.keys.length ? `Needs keys: ${p.keys.join(', ')}` : `Needs: ${p.tools.join(', ')}`}</p> : null}
              </div>
              <button type="button" data-testid="review-pick" disabled={!me} onClick={() => onPick(p)} className={`${btn2} shrink-0`}>{me ? 'Review this' : 'Sign up first'}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PackReview({ me, pack, onDone, onBack, onSignedOut }) {
  const [run, setRun] = useState(null);
  const [st, setSt] = useState(null);
  const [err, setErr] = useState('');
  const [inputs, setInputs] = useState('');
  const [outputs, setOutputs] = useState('');
  const [notes, setNotes] = useState('');
  const [verdict, setVerdict] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const el = useRef(null);
  useEffect(() => {
    post('/v1/web/run', { token: me.token, space: pack.space, pack: pack.pack }).then(setRun).catch((e) => (e.status === 401 ? onSignedOut() : setErr(e.message)));
  }, [pack.space, pack.pack]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!run) return undefined;
    let alive = true;
    const tick = () => post('/v1/web/run/status', { token: me.token, ticket: run.ticket }).then((s) => alive && setSt(s)).catch(() => {});
    tick();
    const i = setInterval(tick, 4000);
    return () => { alive = false; clearInterval(i); };
  }, [run, me.token]);
  const passed = st && st.reported && st.ok && st.evidence_matches;
  const copyLast = async () => {
    // the machine's own report of the last review-check (what the terminal printed); before that, the terminal's text
    let text = st && st.output ? st.output : '';
    if (!text && el.current && el.current.buffer) text = lastOutput(await el.current.buffer());
    if (text) setOutputs(text);
  };
  const notesOk = notes.trim().length >= 30 && notes.trim().split(/\s+/).length >= 5;
  const submit = async (v) => {
    setErr('');
    setBusy(true);
    const body = { token: me.token, ticket: run.ticket, verdict: v, inputs, outputs, notes };
    try {
      let out;
      if (me.method === 'password') {
        out = await post('/v1/web/review', { ...body, password: pw });
      } else {
        const o = await post('/v1/web/review/start', body);
        let cred;
        try { cred = await pkGet(o.options); } catch (x) { throw new Error(pkError(x)); }
        out = await post('/v1/web/review', { ...body, presence: o.presence, credential: cred });
      }
      onDone(out);
    } catch (x) {
      if (x.status === 401 && /sign-in/i.test(x.message)) onSignedOut();
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-testid="review-live" className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[15px] text-ink">{pack.space}/<b>{pack.pack}</b> {run ? <span className="text-faint">v{run.version}</span> : null}</p>
          <button type="button" onClick={onBack} className="text-[13px] text-muted underline decoration-line underline-offset-4">Pick another pack</button>
        </div>
        {run ? <Machine attrs={{ run: 'review', image: run.image, pack: `${run.space}/${run.pack}`, ticket: run.ticket }} elRef={el} /> : <p className="text-[14px] text-muted">{err || 'Preparing your machine…'}</p>}
        <p data-testid="review-status" className={`mt-2 text-[14px] ${passed ? 'text-[#7ed9a8]' : st && st.reported ? 'text-[#f08a7e]' : 'text-muted'}`}>
          {!st || !st.reported ? 'Waiting for review-check in the machine (press Enter there).'
            : passed ? `Check passed ${st.runs_ok}/${st.runs_total} in your machine. Evidence matches the published pack.`
              : !st.evidence_matches ? 'The files in your machine are not the published version.' : `Check did not pass (${st.runs_ok}/${st.runs_total}). You can request changes.`}
        </p>
      </div>
      <form data-testid="review-form" className="grid min-w-0 content-start gap-4" onSubmit={(e) => e.preventDefault()}>
        <label className={label}>Inputs you used
          <textarea data-testid="review-inputs" rows={3} value={inputs} onChange={(e) => setInputs(e.target.value)} placeholder="The fixture it ships with, or your own file / command" className={field} />
        </label>
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className={label}>Output you saw</span>
            <button type="button" data-testid="review-copylast" onClick={copyLast} className={`${btn2} py-1 text-[13px]`}>Copy last output</button>
          </div>
          <textarea data-testid="review-outputs" rows={10} value={outputs} onChange={(e) => setOutputs(e.target.value)} placeholder="Paste from the terminal, or press Copy last output" className={`${field} font-mono text-[13px]`} />
        </div>
        <label className={label}>Notes
          <textarea data-testid="review-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What you ran, what you saw, what you read in the code. Any conflict." className={field} />
          <span className="mt-1 block text-[13px] text-faint">{notesOk ? 'OK.' : 'At least 30 characters and 5 words.'}</span>
        </label>
        {me.method === 'password' && verdict ? (
          <label className={label}>Confirm with your password
            <input data-testid="review-confirm-password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" className={field} />
          </label>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <button type="button" data-testid="review-approve" disabled={!run || !passed || !notesOk || outputs.trim().length < 20 || busy || (me.method === 'password' && verdict === 'approve' && pw.length < 12)}
            onClick={() => (me.method === 'password' && verdict !== 'approve' ? setVerdict('approve') : submit('approve'))} className={btn}>
            {me.method === 'password' && verdict !== 'approve' ? 'Approve…' : me.method === 'password' ? 'Approve with password' : 'Approve with passkey'}
          </button>
          <button type="button" data-testid="review-changes" disabled={!run || !notesOk || busy || (me.method === 'password' && verdict === 'changes' && pw.length < 12)}
            onClick={() => (me.method === 'password' && verdict !== 'changes' ? setVerdict('changes') : submit('changes'))} className={btn2}>
            {me.method === 'password' && verdict === 'changes' ? 'Request changes (confirm)' : 'Request changes'}
          </button>
        </div>
        {!passed && run ? <p className="text-[13px] text-faint">Approve opens once the check passed in your machine.</p> : null}
        {err ? <p data-testid="review-error" role="alert" className="text-[14px] text-[#f08a7e]">{err}</p> : null}
      </form>
    </div>
  );
}

// ------------------------------------------------------------------------------------------------ security
function SecurityReview({ me, onDone, onSignedOut }) {
  const [area, setArea] = useState('sandbox');
  const [tried, setTried] = useState('');
  const [result, setResult] = useState('held');
  const [severity, setSeverity] = useState('none');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      onDone(await post('/v1/web/security', { token: me.token, area, tried, result, severity: result === 'held' ? 'none' : severity, notes }));
      setTried('');
      setNotes('');
    } catch (x) {
      if (x.status === 401) onSignedOut();
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-testid="security-live" className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Machine attrs={{ run: 'terminal' }} />
      <form data-testid="security-form" onSubmit={submit} className="grid min-w-0 content-start gap-4">
        <label className={label}>Area
          <select data-testid="security-area" value={area} onChange={(e) => setArea(e.target.value)} className={field}>
            {R.security.areas.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </label>
        <label className={label}>What you tried (commands and what they printed)
          <textarea data-testid="security-tried" rows={9} value={tried} onChange={(e) => setTried(e.target.value)} className={`${field} font-mono text-[13px]`} />
        </label>
        <fieldset className="flex flex-wrap gap-4 text-[14px] text-ink">
          <legend className="mb-1.5 text-[14px]">Result</legend>
          {[['held', 'Held'], ['finding', 'Finding']].map(([k, t]) => (
            <label key={k} className="flex items-center gap-2"><input type="radio" name="result" checked={result === k} onChange={() => setResult(k)} />{t}</label>
          ))}
        </fieldset>
        {result === 'finding' ? (
          <label className={label}>Severity
            <select data-testid="security-severity" value={severity} onChange={(e) => setSeverity(e.target.value)} className={field}>
              {['low', 'medium', 'high', 'critical'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        ) : null}
        <label className={label}>Notes
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={field} />
        </label>
        <button type="submit" data-testid="security-submit" disabled={busy || tried.trim().length < 20} className={`${btn} justify-self-start`}>{busy ? 'Sending…' : 'Send privately'}</button>
        <p className="text-[13px] text-faint">Findings stay private. Only the count per area is public.</p>
        {err ? <p role="alert" className="text-[14px] text-[#f08a7e]">{err}</p> : null}
      </form>
    </div>
  );
}

function SecurityCounts() {
  const [areas, setAreas] = useState(null);
  useEffect(() => {
    fetch(`${API()}/v1/security-reviews`).then((r) => r.json()).then((j) => setAreas(j.areas || null)).catch(() => {});
  }, []);
  if (!areas) return null;
  return (
    <ul data-testid="security-counts" className="grid gap-1 text-[14px] text-muted">
      {R.security.areas.map(([k, t]) => (
        <li key={k}>{t}: <span className="text-ink">{areas[k] ? areas[k].count : 0}</span> review{areas[k] && areas[k].count === 1 ? '' : 's'}{areas[k] && areas[k].last ? `, last ${areas[k].last}` : ''}</li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------------------------------------------ the app
export default function ReviewApp({ tab }) {
  const [me, setMe] = useState(null);
  const [pack, setPack] = useState(null);
  const [done, setDone] = useState(null);
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.token) post('/v1/web/me', { token: s.token }).then((m) => setMe({ ...s, ...m })).catch(() => localStorage.removeItem(KEY));
    } catch { /* no storage */ }
  }, []);
  const signIn = useCallback((s) => {
    const v = { token: s.token, handle: s.handle, rid: s.rid, method: s.method };
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ }
    setMe(v);
  }, []);
  const signOut = useCallback(() => {
    if (me) post('/v1/web/logout', { token: me.token }).catch(() => {});
    try { localStorage.removeItem(KEY); } catch { /* */ }
    setMe(null);
    setPack(null);
  }, [me]);
  const showRid = me && (done || me.reviews > 0 || me.security_reviews > 0);
  return (
    <div data-testid="review-app" className="grid gap-8">
      <section aria-label="Your handle" className="grid gap-3">
        <h3 className="text-[17px] text-ink">1-2. Your handle</h3>
        {me ? (
          <p data-testid="review-me" className="text-[15px] text-muted">Signed in as <span className="text-ink">@{me.handle}</span> ({me.method === 'password' ? 'password' : 'passkey'}). <button type="button" onClick={signOut} className="underline decoration-line underline-offset-4">Sign out</button></p>
        ) : <Account onIn={signIn} />}
      </section>
      {tab === 'security' ? (
        <section aria-label="Security review" className="grid gap-3">
          <h3 className="text-[17px] text-ink">3. Your machine and the report</h3>
          {me ? <SecurityReview me={me} onDone={setDone} onSignedOut={signOut} /> : <p className="text-[14px] text-muted">Sign up above, then a live machine opens here.</p>}
          {done && done.area ? <p data-testid="security-done" className="text-[15px] text-[#7ed9a8]">Sent privately ({done.area}, {done.result}). Thank you.</p> : null}
        </section>
      ) : (
        <>
          <section aria-label="Find a pack" className="grid gap-3">
            <h3 className="text-[17px] text-ink">3. Find a pack</h3>
            {pack ? <p className="text-[14px] text-muted">Reviewing {pack.space}/{pack.pack}.</p> : <PackFinder me={me} onPick={(p) => { setPack(p); setDone(null); }} />}
          </section>
          {me && pack ? (
            <section aria-label="Try it live and review" className="grid gap-3">
              <h3 className="text-[17px] text-ink">4-5. Try it live, then review</h3>
              {done && done.pack ? (
                <div data-testid="review-done" className="grid gap-2">
                  <p className="text-[16px] text-[#7ed9a8]">Saved: {done.verdict === 'approve' ? 'approved' : 'changes requested'}, confirmed with your {done.confirmed_with}.</p>
                  <p className="text-[14px] text-muted">Public at <a className="underline decoration-line underline-offset-4" href={done.public}>{done.public.replace('https://', '')}</a>. {done.counts_now ? 'It counts toward L3 now.' : 'It counts toward L3 once we verify you.'}</p>
                  <button type="button" className={`${btn2} justify-self-start`} onClick={() => { setPack(null); }}>Review another pack</button>
                </div>
              ) : <PackReview me={me} pack={pack} onDone={setDone} onBack={() => setPack(null)} onSignedOut={signOut} />}
            </section>
          ) : null}
        </>
      )}
      {showRid ? (
        <section aria-label="Reviewer ID" className="grid gap-3">
          <h3 className="text-[17px] text-ink">6. Your reviewer ID</h3>
          <ReviewerId me={me} />
        </section>
      ) : null}
      {tab === 'security' ? <SecurityCounts /> : null}
    </div>
  );
}
