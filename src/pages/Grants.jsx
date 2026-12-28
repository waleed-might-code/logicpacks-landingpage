import { CHANCE, LINKEDIN_RE, MAIL, TALK, once, withLinkedIn } from '../talk';
import { sent } from '../lib/sent';
import { useEffect, useRef, useState } from 'react';
import { MinimalShell, Copy } from '../components/LabShell';
import { Sprite } from '../components/Pixel';
import {
  BY_REQUEST, FORM, GRANT_API, GRANT_OPTIONS, GRANTS_HERO, LIVE_NOW, MEDIA, MODELS, MODEL_COUNT, NOTE_MAX, PROGRAMS, sourceFor,
} from '../grants';
import { CAN, CANNOT, EXPIRES, GIVES, GIVES_NOTE, NEED, RENEWS, STEPS, ZERO, NO_COST, FOR_AGENTS } from '../hosted';

// /grants: free compute (live) and the grant programs (by request), in the pixel theme (--px-* in src/index.css).
// The markdown twin (/grants.md) is this render: videos drop out there, stills stay as images with their model names.
const link = 'underline decoration-[#5e636c] underline-offset-4 hover:text-[#ece8df] hover:decoration-[#ece8df]';
const muted = 'text-[#9a978f]';
const BADGE = {
  live: ['Live', 'bg-[#7ed9a8] text-[#0b0d10]'],
  request: ['By request', 'bg-[#efb548] text-[#0b0d10]'],
  soon: ['Coming soon', 'bg-[#2a2f38] text-[#ece8df]'],
};

function Badge({ status }) {
  const [t, c] = BADGE[status];
  return <span data-testid={`badge-${status}`} className={`px-frame inline-block px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] ${c}`}>{t}</span>;
}

// Clips: muted loop, no preload. They play only while on screen, never with reduced motion, and on phones only on
// Wi-Fi/ethernet (connection.type) with no Save-Data; otherwise the poster stays and a tap plays it.
function canAutoplay() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  const c = navigator.connection;
  if (c?.saveData) return false;
  const phone = window.matchMedia?.('(max-width: 767px)').matches;
  if (!phone) return true;
  return c?.type === 'wifi' || c?.type === 'ethernet';
}

function Clip({ src, w, h, label, className = '' }) {
  const ref = useRef(null);
  const [tap, setTap] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (!canAutoplay() || typeof IntersectionObserver === 'undefined') { setTap(true); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => setTap(true));
      else v.pause();
    }, { rootMargin: '120px' });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const play = () => { const v = ref.current; if (!v) return; v.play().then(() => setTap(false)).catch(() => {}); };
  return (
    <div className={`relative overflow-hidden bg-[#12151a] ${className}`}>
      {/* Poster as a lazy <img> under the video (a video poster= is fetched at once and slowed the phone LCP). */}
      <img src={`${src}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <video
        ref={ref} muted loop playsInline preload="none" width={w} height={h} aria-label={label}
        className="relative block h-full w-full object-cover" data-testid="grant-clip"
      >
        <source src={`${src}.webm`} type="video/webm" />
        <source src={`${src}.mp4`} type="video/mp4" />
      </video>
      {tap ? (
        <button type="button" onClick={play} aria-label={`Play: ${label}`} className="absolute inset-0 flex items-center justify-center bg-black/20">
          <span className="px-frame bg-[#efb548] px-3 py-2 font-mono text-[12px] text-[#0b0d10]">Play</span>
        </button>
      ) : null}
    </div>
  );
}

function Caption({ model, what }) {
  return <p className="mt-2 font-mono text-[12px] text-[#9a978f]"><span className="text-[#ece8df]">{model}</span>{what ? ` · ${what}` : ''}</p>;
}

function ModelList({ title, group, n }) {
  return (
    <div className="min-w-0">
      <h3 className="px-font text-[22px] text-[#ece8df]">{title} <span className="font-mono text-[13px] text-[#9a978f]">({n})</span></h3>
      {[['Hosted models', group.hosted], ['Open models on 70mm GPUs', group.open]].map(([label, list]) => (
        <div key={label} className="mt-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5e636c]">{label}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5" data-testid="grant-models">
            {list.map((m) => <li key={m} className="border border-[#2a2f38] px-2 py-1 text-[13px] text-[#ece8df]">{m}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

// How grants work: the same words as landing/grants/index.html (src/hosted.js).
const H = ({ children }) => <h3 className="px-font mt-12 text-[24px] text-[#ece8df]">{children}</h3>;
const Pairs = ({ rows, ordered }) => {
  const L = ordered ? 'ol' : 'ul';
  return <L className={`mt-4 max-w-[48rem] space-y-3 pl-5 text-[16px] leading-relaxed text-[#ece8df] ${ordered ? 'list-decimal' : 'list-disc'}`}>{rows.map(([t, b]) => <li key={t}><strong>{t}{/[?]$/.test(t) ? '' : ':'}</strong> {b}</li>)}</L>;
};
const Lines = ({ rows }) => <ul className="mt-4 max-w-[48rem] list-disc space-y-2 pl-5 text-[16px] leading-relaxed text-[#ece8df]">{rows.map((t) => <li key={t}>{t}</li>)}</ul>;
function HowGrantsWork() {
  return (
    <section id="grants" data-testid="how-grants" className="mx-auto max-w-[76rem] scroll-mt-28 px-5 pb-14 sm:px-8">
      <h2 className="px-font text-[30px] leading-tight text-[#ece8df] sm:text-[40px]">How grants work</h2>
      <p className={`mt-3 text-[16px] ${muted}`}><a href="/access" className={link}>Apply for a grant</a> · <a href="/gpu#apply" className={link}>GPU form</a> · <a href="/docs/gpu/modal" className={link}>Add your free Modal key</a> · <a href="/pricing" className={link}>Pricing</a></p>
      <H>What you get</H>
      <Pairs rows={GIVES.map(([t, n, b, d]) => [t, `${n}. ${b} ${d}`])} />
      <p className={`mt-4 max-w-[48rem] text-[15px] ${muted}`}>{GIVES_NOTE}</p>
      <H>No card, no bill</H><Pairs rows={NO_COST} />
      <H>What you need</H><Lines rows={NEED} />
      <H>Who can apply</H><Lines rows={CAN} />
      <H>Who can't</H><Lines rows={CANNOT} />
      <H>Step by step</H><Pairs rows={STEPS} ordered />
      <H>When credits expire</H><Pairs rows={EXPIRES} />
      <H>When credits run out</H><Pairs rows={ZERO} />
      <H>Renewals</H><Pairs rows={RENEWS} />
      <H>For AI agents applying for someone</H><Pairs rows={FOR_AGENTS} />
    </section>
  );
}

// One form for every program: POSTs {email, source: grant-<program>, note} to the deploy API's waitlist.
function RequestForm({ program, setProgram }) {
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [state, setState] = useState({ s: 'idle' });
  const key = useRef(null);
  const submit = async (e) => {
    e.preventDefault();
    if (!note.trim()) { setState({ s: 'error', msg: 'Add one line about your project.' }); return; }
    key.current ||= once();
    setState({ s: 'sending' });
    try {
      const r = await fetch(GRANT_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(TALK ? { program, text: withLinkedIn(note.trim(), linkedin), email: email.trim() || undefined, once: key.current } : { email: email.trim(), source: sourceFor(program), note: note.trim().slice(0, NOTE_MAX) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) {
        const msg = r.status === 429 ? 'Too many requests from your network. Try again in a minute.'
          : r.status === 400 ? (!TALK ? 'That email does not look right.' : note.trim().length < 10 ? 'Write at least 10 characters about your project.' : j.error || 'Something in the form does not look right.') : 'We could not save your request. Try again, or email hello@logicpacks.io.';
        setState({ s: 'error', msg });
        return;
      }
      setState({ s: 'done', url: j.status_url });
      sent('grant_request');
    } catch {
      setState({ s: 'error', msg: 'Could not reach the server. Check your connection and try again, or email hello@logicpacks.io.' });
    }
  };
  if (state.s === 'done') {
    return (
      <div data-testid="grant-done" role="status" className="px-frame mt-8 max-w-[40rem] bg-[#12151a] p-6">
        <p className="px-font text-[22px] text-[#7ed9a8]">Thanks.</p>
        <p className="mt-2 text-[16px] text-[#ece8df]">{FORM.done}</p>
        {state.url && <p className="mt-2 break-all text-[16px] text-[#ece8df]">Keep this link, our answer is there: <a href={state.url} className="underline">{state.url.replace('https://', '')}</a></p>}
        <p className={`mt-2 text-[14px] ${muted}`}>{FORM.stored}</p>
      </div>
    );
  }
  const field = 'mt-2 block w-full border border-[#2a2f38] bg-[#0b0d10] px-3 py-3 text-[16px] text-[#ece8df] placeholder:text-[#5e636c] focus:border-[#efb548] focus:outline-none';
  return (
    <form data-testid="grant-form" onSubmit={submit} onChange={() => { key.current = null; }} className="mt-8 max-w-[40rem] space-y-5" noValidate={false}>
      <label className="block text-[14px] text-[#ece8df]">{TALK ? "Email (optional)" : "Email"}
        <input data-testid="grant-email" type="email" required={!TALK} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} />
      </label>
      {TALK && (
      <label className="block text-[14px] text-[#ece8df]">LinkedIn (optional)
        <input data-testid="grant-linkedin" type="url" pattern={LINKEDIN_RE} maxLength={200} value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://www.linkedin.com/in/you" className={field} />
      </label>
      )}
      {TALK && <p data-testid="grant-chance" className={`text-[14px] ${muted}`}>{CHANCE}</p>}
      <label className="block text-[14px] text-[#ece8df]">Grant
        <select data-testid="grant-program" value={program} onChange={(e) => setProgram(e.target.value)} className={field}>
          {GRANT_OPTIONS.map(([id, t]) => <option key={id} value={id}>{t}</option>)}
        </select>
      </label>
      <label className="block text-[14px] text-[#ece8df]">What are you building? (one line)
        <input data-testid="grant-note" type="text" required maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} placeholder="A WhatsApp bot that books clinic visits" className={field} />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" data-testid="grant-submit" disabled={state.s === 'sending'} className="px-btn disabled:opacity-60">{state.s === 'sending' ? 'Sending…' : 'Send request'}</button>
        <span className={`text-[13px] ${muted}`}>{FORM.stored}</span>
      </div>
      {state.s === 'error' ? <p data-testid="grant-error" role="alert" className="text-[14px] text-[#f08a7e]">{state.msg}</p> : null}
    </form>
  );
}

// The twin cannot show a form: it says how to send the same request (the API the form uses).
const MD_FORM = TALK ? `To request a grant, POST JSON {"program": "<program>", "text": "<what you will use it for, 10 to 2000 characters>", "email": "<optional>"} to ${GRANT_API}. Programs: ${PROGRAMS.map((p) => `${p.id} (${p.title})`).join(', ')}, other. Optional: "once", a random string of 32 characters; send the same one again if you got no answer, and no second request is made. The answer has a status_url: keep it private, our reply and the decision are there.${MAIL ? ' The email is optional. Give your person\'s email only with their OK: we mail a confirm link, then when we reply or decide.' : ''}`
  : `To request a grant, send your email, the program and one line about your project with the form on https://logicpacks.io/grants#apply, or POST JSON {"email": "you@example.com", "source": "<program>", "note": "<one line>"} to ${GRANT_API}. Programs: ${PROGRAMS.map((p) => `${p.source} (${p.title}${p.status === 'soon' ? ', coming soon' : ''})`).join(', ')}. ${FORM.stored}`;

export default function Grants() {
  const [program, setProgram] = useState('agents');
  useEffect(() => {
    const m = window.location.hash.match(/^#apply-(\w+)/);
    if (m && PROGRAMS.some((p) => p.id === m[1])) setProgram(m[1]);
  }, []);
  const ask = (id) => () => setProgram(id);
  return (
    <MinimalShell>
      <section className="mx-auto max-w-[76rem] px-5 pb-10 pt-32 sm:px-8 md:pt-40">
        <div className="flex items-end gap-4"><Sprite name="gpu" scale={4} /><p className="px-kicker pb-1">{GRANTS_HERO.kicker}</p></div>
        <h1 data-testid="grants-title" className="px-font mt-8 max-w-[18ch] text-[40px] leading-[1.04] text-[#ece8df] sm:text-[64px]">{GRANTS_HERO.title}</h1>
        <p className="mt-6 max-w-[40rem] text-[18px] leading-relaxed text-[#ece8df]">{GRANTS_HERO.lead}</p>

        <ul data-testid="grants-live" className="mt-10 grid gap-4 md:grid-cols-2">
          {LIVE_NOW.map((x) => (
            <li key={x.id} className="px-frame bg-[#2a2f38] p-[2px]">
              <div className="px-frame flex h-full flex-col bg-[#12151a] p-5 sm:p-6">
                <div className="flex items-center gap-3"><Sprite name={x.sprite} scale={3} /><h2 className="px-font text-[24px] text-[#ece8df]">{x.title}</h2><span className="ml-auto"><Badge status="live" /></span></div>
                <p className="mt-3 text-[16px] leading-relaxed text-[#ece8df]">{x.body}</p>
                {x.cmd ? (
                  <p className="mt-3 flex items-center gap-2 font-mono text-[13px] text-[#9a978f]"><code className="min-w-0 break-all text-[#ece8df]">{x.cmd}</code><Copy text={x.cmd} label="Copy" /></p>
                ) : null}
                <p className="mt-auto flex flex-wrap gap-3 pt-5">
                  {x.links.map(([t, h], i) => <span key={h}>{i ? ' ' : ''}<a href={h} className={i ? 'px-btn px-btn--ghost' : 'px-btn'}>{t}</a></span>)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <HowGrantsWork />

      <section id="programs" className="mx-auto max-w-[76rem] scroll-mt-28 px-5 pb-14 sm:px-8">
        <p className="px-kicker">Grant programs</p>
        <ul data-testid="grant-programs" className="mt-6 grid gap-4 md:grid-cols-2">
          {PROGRAMS.map((p) => (
            <li key={p.id} id={`program-${p.id}`} data-testid={`program-${p.id}`} className="px-frame bg-[#2a2f38] p-[2px]">
              <div className="px-frame flex h-full flex-col bg-[#12151a] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <Sprite name={p.sprite} scale={3} />
                  <div className="min-w-0">
                    <h3 className="px-font text-[22px] leading-tight text-[#ece8df]">{p.title}</h3>
                    <p className={`mt-1 text-[14px] ${muted}`}>
                      {p.by ? <>Run by {p.byUrl ? <a href={p.byUrl} className={link}>{p.byLabel || p.by}</a> : p.by}</> : p.sub}
                    </p>
                  </div>
                  <span className="ml-auto shrink-0"><Badge status={p.status} /></span>
                </div>
                <p className="mt-4 text-[16px] leading-relaxed text-[#ece8df]">{p.body}</p>
                {p.status === 'request' ? <p className={`mt-3 text-[14px] leading-relaxed ${muted}`}>{BY_REQUEST}</p> : null}
                {p.id === 'media' ? <p className="mt-3 text-[14px]"><a href="#models" className={link}>{MODEL_COUNT.total} models and samples</a></p> : null}
                <p className="mt-auto flex flex-wrap gap-3 pt-5">
                  {p.status === 'live'
                    ? p.links.map(([t, h], i) => <span key={h}>{i ? ' ' : ''}<a href={h} className={i ? 'px-btn px-btn--ghost' : 'px-btn'}>{t}</a></span>)
                    : <a href={`#apply-${p.id}`} onClick={ask(p.id)} data-testid={`ask-${p.id}`} className={p.status === 'soon' ? 'px-btn px-btn--ghost' : 'px-btn'}>{p.status === 'soon' ? 'Tell me when it opens' : 'Contact us'}</a>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="models" className="mx-auto max-w-[76rem] scroll-mt-28 px-5 pb-14 sm:px-8">
        <p className="px-kicker">Video & image credits · 70mm</p>
        <h2 className="px-font mt-4 text-[30px] leading-tight text-[#ece8df] sm:text-[40px]">{MODEL_COUNT.video} video and {MODEL_COUNT.image} image models</h2>
        <p className={`mt-3 max-w-[40rem] text-[16px] leading-relaxed ${muted}`}>Made on 70mm. Each clip and still below is our own render, named by the model that made it.</p>

        <figure data-md-skip="true" className="mt-8">
          <Clip src={MEDIA.film.src} w={MEDIA.film.w} h={MEDIA.film.h} label={`${MEDIA.film.what}, ${MEDIA.film.model}`} className="px-frame aspect-video" />
          <figcaption><Caption model={MEDIA.film.model} what={MEDIA.film.what} /></figcaption>
        </figure>
        <ul data-md-skip="true" className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {MEDIA.videos.map((v) => (
            <li key={v.src}><Clip src={v.src} w={512} h={640} label={`${v.model}, ${v.what}`} className="px-frame aspect-[4/5]" /><Caption model={v.model} what={v.what} /></li>
          ))}
        </ul>
        <ul data-testid="grant-stills" className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {MEDIA.images.map((m) => (
            <li key={m.src}>
              <img src={m.src} alt={m.alt} width="480" height="600" loading="lazy" decoding="async" className="px-frame block aspect-[4/5] w-full bg-[#12151a] object-cover" />
              <Caption model={m.model} />
            </li>
          ))}
        </ul>

        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <ModelList title="Video" group={MODELS.video} n={MODEL_COUNT.video} />
          <ModelList title="Image" group={MODELS.image} n={MODEL_COUNT.image} />
        </div>
      </section>

      <section id="apply" className="mx-auto max-w-[76rem] scroll-mt-28 px-5 pb-16 sm:px-8">
        <span id="apply-agents" aria-hidden="true" /><span id="apply-media" aria-hidden="true" /><span id="apply-ads" aria-hidden="true" /><span id="apply-compute" aria-hidden="true" />
        <p className="px-kicker">Apply</p>
        <h2 className="px-font mt-4 text-[30px] leading-tight text-[#ece8df] sm:text-[40px]">{FORM.title}</h2>
        <p className={`mt-3 max-w-[40rem] text-[16px] leading-relaxed ${muted}`}>{FORM.lead} Workspaces and GPU grants need no form here: <a href="/m" className={link}>start a machine</a> or <a href="/gpu#apply" className={link}>apply for a GPU</a>.</p>
        <p hidden data-md={MD_FORM}>{MD_FORM}</p>
        <div data-md-skip="true"><RequestForm program={program} setProgram={setProgram} /></div>
      </section>
    </MinimalShell>
  );
}
