import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LabShell, { Label, Soon, mono, serif } from '../components/LabShell';
import { COMPANY } from '../site';
import { BUYS, PLAN_NOTE, PLAN_ROWS, PLANS, POOL_LINE, REBALANCE, ZERO, ZERO_NEXT } from '../hosted';
import { PRICE_URL, poolFromLive, poolLine } from '../planPoolLive';
import { GPU_GRANTS_LIVE, freeCommitment } from '../release';
import { PAID, PAYG } from '../paidPlan';

// /pricing: what the hosted product gives (src/hosted.js), then the local tools, free with your own keys.
// Compute prices appear only once the compute layer ships (LIVE.compute).

// Pricing model (Waleed 2026-12-05, via coordinator). Self-host is free. Managed ($2/month per owner) is NOT live yet:
// always-on key host + LLM work run by us. Hidden from pricing until live (coordinator 2026-12-05); listed on /docs/roadmap.
// True today: summaries for public repos converted at logicpacks.io/<owner>/<repo> run on our side.
// "Free stays free, in writing" (trust plan M3, approved by Waleed 2026-12-06): free first, Enterprise below the fold.
export const NEVER_PAID = [
  'Public packs, and private packs shared with people you choose (up to 8 MB per pack upload)',
  'The free course',
  'The lp CLI, MCP access and the keys daemon (open source, Apache-2.0)',
  'Using your own keys through LogicPacks: we never charge per call or take a cut of what your provider bills',
  'Running packs on your own computer or server',
];
export const MANAGED = {
  price: '$2',
  per: 'per month per owner',
  status: 'Launching soon',
  points: [
    'Opt-in: we run an always-on key host for you, so guests keep access while your machine is off. It holds keys only as ciphertext; self-host stays the default.',
    'We run the LLM work for you, so you need no LLM key.',
    'Unlimited guests, fair-use conversions.',
  ],
  today: 'Today: summaries for public repos converted at logicpacks.io/<owner>/<repo> already run on our side, at no cost to you.',
};

const a = 'underline decoration-line underline-offset-4 hover:text-ink';

// Four columns on a wide screen. On a phone each row stacks, with the plan's name in front of its value.
function PlanTable() {
  // the build's numbers, then the registry's live plan on load (the GPU price moves daily; always rounded down)
  const [line, setLine] = useState(POOL_LINE);
  useEffect(() => {
    const ac = new AbortController();
    fetch(PRICE_URL, { signal: ac.signal }).then((r) => (r.ok ? r.json() : null)).then((d) => { const e = d && poolFromLive((d.items || {}).pool); if (e) setLine(poolLine(e)); }).catch(() => {});
    return () => ac.abort();
  }, []);
  return (
    <table data-testid="plan-table" data-md-table="" className="mt-8 block w-full border-collapse text-left text-[15px] leading-relaxed md:table md:table-fixed">
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-muted">
          <th className="w-[16%] py-3 pr-4 font-normal"><span className="sr-only">What</span></th>
          {PLANS.map((p) => <th key={p} scope="col" className="py-3 pr-4 text-[17px] font-medium text-ink">{p}</th>)}
        </tr>
      </thead>
      <tbody className="block md:table-row-group">
        {PLAN_ROWS.map(([name, ...cells]) => (
          <tr key={name} className="block border-b border-line py-4 md:table-row md:py-0">
            <th scope="row" className="block pb-1 font-medium text-ink md:table-cell md:py-3 md:pr-4 md:align-top md:font-normal md:text-muted">{name}</th>
            {cells.map((c0, i) => { const c = c0 === POOL_LINE ? line : c0; return (
              <td key={PLANS[i]} data-plan={PLANS[i]} className={`flex gap-3 py-0.5 before:w-[84px] before:shrink-0 before:text-faint before:content-[attr(data-plan)] md:table-cell md:py-3 md:pr-4 md:align-top md:before:hidden ${i === 3 ? 'text-muted' : 'text-ink'}`}>{c}</td>
            ); })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// A crossed-out "was" price shows only when the server has one set (LP_PAY_REFERENCE_PRICE: off; Waleed has not decided).
function useReference() {
  const [ref, setRef] = useState(null);
  useEffect(() => {
    if (typeof fetch !== 'function' || typeof window === 'undefined') return undefined;
    let on = true;
    fetch('https://api.logicpacks.io/v1/web/access/price').then((r) => (r.ok ? r.json() : null)).then((d) => { if (on && d && d.reference) setRef(d.reference); }).catch(() => {});
    return () => { on = false; };
  }, []);
  return ref;
}

export default function PricingLab() {
  const ref = useReference();
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-12 pt-32 sm:px-8 md:pt-40">
        <Label>Pricing</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">Free to start.</h1>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">LogicPacks Workspaces run on our servers. Workspaces: invite code or add credits. The local tools run on your own computer.</p>
        <PlanTable />
        <p className="mt-4 max-w-[48rem] text-[14px] leading-relaxed text-muted">{PLAN_NOTE}</p>
        <div data-testid="paid-plan" className="mt-8 max-w-[44rem] rounded-2xl border border-muted bg-[#141413] p-6">
          <div className={`${mono} text-muted`}>{PAID.label}</div>
          <div className="mt-4 flex items-baseline gap-3">
            {ref ? <s data-testid="reference" className="text-[22px] text-faint">${ref.replace(/\.00$/, '')}</s> : null}
            <span style={serif} className="text-[48px] leading-none text-ink">{PAID.price}</span>
            <span className="text-[15px] text-muted">{PAID.per}</span>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{PAID.line}</p>
        </div>
        {PAYG.live ? <p data-testid="payg" className="mt-4 max-w-[44rem] text-[15px] leading-relaxed text-muted">{PAYG.line} {PAYG.free}</p> : null}
        <p className="mt-6 flex flex-wrap gap-3">
          {/* invite-only launch (Waleed 2026-12-24): pay as you go is the main way up; the $1 plan takes a founder code */}
          {PAYG.live ? <><a href={PAYG.href} data-testid="add-credits" className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-page hover:bg-white">Add credits (pay as you go)</a>{' '}</> : null}
          <a href="/access/?plan=1" data-testid="get-plan" className={`inline-flex h-10 items-center rounded-full px-5 text-[14px] ${PAYG.live ? 'border border-line text-ink hover:border-muted' : 'bg-ink font-medium text-page hover:bg-white'}`}>Have an invite code?</a>{' '}
          <a href="/grants/#grants" className="inline-flex h-10 items-center rounded-full border border-line px-5 text-[14px] text-ink hover:border-muted">How grants work</a>
        </p>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-12 sm:px-8">
          <h2 className="text-[20px] text-ink">What each credit buys</h2>
          <dl data-testid="buys" className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
            {BUYS.map(([t, what, eg]) => (
              <div key={t}><dt className="text-[16px] text-ink">{t}</dt><dd className="mt-1 max-w-[34rem] text-[15px] leading-relaxed text-muted">{what} {eg}</dd></div>
            ))}
          </dl>
          <h2 className="mt-12 text-[20px] text-ink">Rebalance</h2>
          <p data-testid="rebalance" className="mt-3 max-w-[40rem] text-[16px] leading-relaxed text-muted">{REBALANCE}</p>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-12 sm:px-8">
          <h2 className="text-[20px] text-ink">When you reach zero</h2>
          <dl data-testid="zero" className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
            {ZERO.map(([t, what]) => (
              <div key={t}><dt className="text-[16px] text-ink">{t}</dt><dd className="mt-1 max-w-[34rem] text-[15px] leading-relaxed text-muted">{what}</dd></div>
            ))}
          </dl>
          <p className="mt-8 max-w-[40rem] text-[16px] leading-relaxed text-ink">{ZERO_NEXT}</p>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-12 sm:px-8">
          <div data-testid="plan-free" className="max-w-[44rem] rounded-2xl border border-muted bg-[#141413] p-6">
            <div className={`${mono} text-ink`}>Local tools</div>
            <div style={serif} className="mt-4 text-[48px] leading-none text-ink">Free</div>
            <p data-testid="free-commitment" className="mt-4 text-[15px] leading-relaxed text-muted">{freeCommitment()}</p>
            <h2 className="mt-6 text-[17px] text-ink">What will never cost money</h2>
            <ul data-testid="never-paid" className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink marker:text-faint">
              {NEVER_PAID.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
        <p data-testid="compute-price" className="mx-auto max-w-site px-4 pb-4 text-[14px] text-muted sm:px-8">Your own machines are free. Optional rented GPUs: provider's price, with a spend cap.{GPU_GRANTS_LIVE ? <> <Link to="/gpu" className={a}>Live GPU prices</Link>.</> : null}</p>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-12 pb-20 sm:px-8">
          <div data-testid="plan-enterprise" className="max-w-[44rem] rounded-2xl border border-line p-6">
            <div className={`${mono} text-muted`}>For companies: Enterprise</div>
            <div style={serif} className="mt-4 text-[36px] leading-none text-ink">Talk to us</div>
            <p className="mt-6 text-[15px] leading-relaxed text-muted">Org-wide governance and private registries. Private packs you share with people you choose are free on every plan.</p>
            <a href={COMPANY.whatsappUrl} className="mt-6 inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-page hover:bg-white">
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </LabShell>
  );
}
