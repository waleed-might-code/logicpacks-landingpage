import { useEffect, useState } from 'react';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { CopyLine } from '../components/Buttons';
import { FREE_TIER_NOTICE, PAID_TIER_NOTE, PAID_TIER_WAITLIST, STATUS_URL } from '../computeNotice';
import { AGENT_PROMPT, HOW_IT_RUNS, LIMITS, MORE, PLANS, PRICING_NOTE, STEPS, TERMS } from '../deploy';

// /deploy: LogicPacks Deploy. Pakistan sees how to deploy; everyone else sees the page with "Coming soon" + waitlist.
// The country comes from Cloudflare (/api/deploy); the server-rendered page (and the .md twin) shows both views.
function useGeo() {
  const [geo, setGeo] = useState(null);
  useEffect(() => {
    if (typeof fetch === 'undefined' || typeof window === 'undefined' || navigator.userAgent.includes('jsdom')) return;
    const as = new URLSearchParams(window.location.search).get('as');
    fetch(`/api/deploy${as ? `?as=${encodeURIComponent(as)}` : ''}`).then((r) => r.json()).then(setGeo).catch(() => setGeo({ deploy: false, country: '' }));
  }, []);
  return geo;
}

function Waitlist({ source = 'site', label = 'Join the waitlist', testid = 'waitlist' }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const submit = (e) => {
    e.preventDefault();
    fetch('/api/deploy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source }) })
      .then((r) => r.json())
      .then((d) => setMsg(d.message || d.error || 'Saved.'))
      .catch(() => setMsg('Could not reach the waitlist. Try again later.'));
  };
  return (
    <form onSubmit={submit} data-testid={testid} className="mt-6 flex max-w-[34rem] flex-wrap gap-3">
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email"
        className="h-11 min-w-0 flex-1 rounded-full border border-line bg-transparent px-5 text-[15px] text-ink placeholder:text-faint focus:border-muted focus:outline-none" />
      <button type="submit" className="h-11 rounded-full bg-ink px-6 text-[14px] font-medium text-page hover:bg-white">{label}</button>
      {msg && <p className="w-full text-[14px] text-muted">{msg}</p>}
    </form>
  );
}

function GeoPane({ on, children }) {
  return (
    <div style={{ gridArea: '1 / 1' }} className={on ? '' : 'invisible'} aria-hidden={on ? undefined : 'true'} inert={on ? undefined : ''}>
      {children}
    </div>
  );
}

function List({ items }) {
  return (
    <ul className="mt-6 space-y-3 text-[15px] leading-relaxed text-muted">
      {items.map((t) => (
        <li key={t} className="border-l border-line pl-4">{t}</li>
      ))}
    </ul>
  );
}

export default function Deploy() {
  const geo = useGeo();
  const view = !geo ? 'unknown' : geo.deploy ? 'open' : 'elsewhere';
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <Label>Deploy · early access</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">Deploy from your agent. Pakistan first.</h1>
        <p className="mt-6 max-w-[42rem] text-[17px] leading-relaxed text-muted">
          LogicPacks Deploy puts your frontend on your own Cloudflare account and runs your backend API on our own hardware. Your coding agent does all of it: the Cloudflare link, the deploy, the domain and push-to-deploy. Backends run on free monthly compute credits, more for students.
        </p>
        {/* All three views share one grid cell, so the box is as tall as the tallest from the first paint and the
            country answer (after hydration) swaps the view without moving the page. Inactive views are hidden and inert. */}
        <div data-testid="geo" data-view={view} className="mt-8 grid max-w-[42rem] rounded-2xl border border-line p-6">
          <GeoPane on={view === 'unknown'}>
            <p className="text-[15px] text-muted">Open in Pakistan first. Elsewhere: coming soon, with a waitlist.</p>
          </GeoPane>
          <GeoPane on={view === 'open'}>
            <div className={`${mono} text-ink`}>Open in Pakistan</div>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {geo?.capacity === 'open'
                ? 'You can deploy frontends and backends now.'
                : 'Frontends deploy now. Backend slots open in batches during early access: sign up now and your account is ready when a slot opens.'}
            </p>
          </GeoPane>
          <GeoPane on={view === 'elsewhere'}>
            <div className={`${mono} text-ink`}>Coming soon{geo?.country ? ` in your country (${geo.country})` : ''}</div>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">Deploy opens in Pakistan first. Leave your email and we will tell you when it opens where you are. We store your email only and send nothing before then.</p>
            <Waitlist />
          </GeoPane>
        </div>
        <div data-testid="free-tier-notice" className="mt-4 max-w-[42rem] rounded-2xl border border-line p-6">
          <p className="text-[15px] leading-relaxed text-muted">{FREE_TIER_NOTICE} <a href={STATUS_URL} className="underline decoration-line underline-offset-4 hover:text-ink">Live status</a>.</p>
          <p id="paid" className="mt-4 text-[15px] leading-relaxed text-ink">{PAID_TIER_WAITLIST}</p>
          <Waitlist source="paid-site" label="Join the paid-tier waitlist" testid="paid-waitlist" />
          <p className="mt-3 text-[13px] text-faint">{PAID_TIER_NOTE}</p>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="01">Give your agent this</Label>
          <p className="mt-6 max-w-[42rem] text-[15px] text-muted">Paste it into Claude Code, Codex, Cursor or any agent in your repo. The LogicPacks MCP server has the same steps as tools (deploy, deploy_status, deploy_logs, deploy_rollback, deploy_domain, deploy_ci).</p>
          <CopyLine text={AGENT_PROMPT} prefix=">" label="the deploy prompt" className="mt-4" agentPrompt />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="02">Or by hand</Label>
          <ol className="mt-8 grid gap-8 md:grid-cols-2">
            {STEPS.map(([title, cmd, text]) => (
              <li key={title}>
                <div className={`${mono} text-muted`}>{title}</div>
                <div className="mt-3"><Cmd text={cmd} /></div>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {MORE.map(([cmd, text]) => (
              <li key={cmd} className="flex flex-wrap items-baseline justify-between gap-3 py-3">
                <code className="font-mono text-[13px] text-ink">{cmd}</code>
                <span className="text-[14px] text-muted">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line" id="credits">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="03">Compute credits</Label>
          <div className="mt-8 grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {PLANS.map((p) => (
              <div key={p.id} data-testid={`plan-${p.id}`} className="rounded-2xl border border-line p-5">
                <div className={`${mono} text-muted`}>{p.name}</div>
                <div style={serif} className="mt-4 text-[36px] leading-none text-ink">{p.price}</div>
                <div className="mt-1 text-[13px] text-faint">{p.per}</div>
                <ul className="mt-4 space-y-2 text-[14px] text-muted">
                  {p.points.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p data-testid="pricing-note" className="mt-6 max-w-[42rem] text-[14px] text-muted">{PRICING_NOTE}</p>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-12 px-4 py-16 sm:px-8 md:grid-cols-2">
          <div>
            <Label n="04">How it runs</Label>
            <List items={HOW_IT_RUNS} />
          </div>
          <div>
            <Label n="05">Honest limits</Label>
            <List items={LIMITS} />
          </div>
        </div>
      </section>

      <section className="border-t border-line" id="terms">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8">
          <Label n="06">Terms for deploy</Label>
          <List items={TERMS} />
          <p className="mt-6 text-[13px] text-faint">Full text: <a href="/deploy/terms" className="underline decoration-line underline-offset-4 hover:text-muted">deploy terms</a>. These add to the general <a href="/terms" className="underline decoration-line underline-offset-4 hover:text-muted">terms</a>. Status of the deploy API: <a href="https://deploy.logicpacks.io/v1/status" className="underline decoration-line underline-offset-4 hover:text-muted">deploy.logicpacks.io/v1/status</a>.</p>
        </div>
      </section>
    </LabShell>
  );
}
