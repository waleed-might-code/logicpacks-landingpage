import { Link } from 'react-router-dom';
import LabShell, { Label, Soon, mono, serif } from '../components/LabShell';
import { COMPANY } from '../site';
import { COMPUTE, LIVE, freeCommitment } from '../release';

// /pricing for Spaces 1.0: access is free; compute and enterprise are what we charge for.
// Compute prices appear only once the compute layer ships (LIVE.compute).

const FREE = [
  ['Packs', 'cli'],
  ['Registry', 'registry'],
  ['The lp CLI', 'cli'],
  ['MCP access', 'access'],
  ['Sharing and invites', 'handles'],
];

export default function PricingLab() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <Label>Pricing</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">Free to access.</h1>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">
          No subscription, no platform fee, no lock-in. Bring your own agent and your own machines. Paid APIs run on your own keys and cost what the provider charges.
        </p>
        <p data-testid="free-commitment" className="mt-4 max-w-[40rem] border-l border-muted pl-4 text-[16px] leading-relaxed text-ink">{freeCommitment()}</p>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-px px-4 py-16 sm:px-8 md:grid-cols-3">
          <div data-testid="plan-free" className="rounded-2xl border border-muted bg-[#141413] p-6 md:rounded-r-none">
            <div className={`${mono} text-ink`}>Free</div>
            <div style={serif} className="mt-4 text-[48px] leading-none text-ink">$0</div>
            <ul className="mt-6 space-y-2.5 text-[15px]">
              {FREE.filter(([, k]) => LIVE[k]).map(([t, k]) => (
                <li key={t} className="flex items-baseline justify-between gap-3">
                  <span className="text-ink">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div data-testid="plan-compute" className="rounded-2xl border border-line p-6 md:rounded-none md:border-l-0">
            <div className={`${mono} text-muted`}>Compute</div>
            <div style={serif} className="mt-4 text-[48px] leading-none text-ink">Your own, free</div>
            <p data-testid="compute-price" className="mt-6 text-[15px] leading-relaxed text-ink">Your own machines: free. Optional rented GPUs: provider's price.</p>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">{COMPUTE.byo.replace('Bring your own compute: p', 'P')} Rented GPUs have a daily spend cap.</p>
            <div className="mt-4"><Soon part="compute" /></div>
          </div>
          <div data-testid="plan-enterprise" className="rounded-2xl border border-line p-6 md:rounded-l-none md:border-l-0">
            <div className={`${mono} text-muted`}>Enterprise</div>
            <div style={serif} className="mt-4 text-[48px] leading-none text-ink">Talk to us</div>
            <p className="mt-6 text-[15px] leading-relaxed text-muted">Help rolling LogicPacks out across a company. Private spaces and packs are free on every plan.</p>
            <a href={COMPANY.whatsappUrl} className="mt-6 inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-page hover:bg-white">
              WhatsApp
            </a>
          </div>
        </div>
        <p className="mx-auto max-w-site px-4 pb-16 text-[13px] text-faint sm:px-8">
          The workspace app (earlier product) keeps its own plans: <Link to="/overview" className="underline decoration-line underline-offset-4 hover:text-muted">overview</Link>.
        </p>
      </section>
    </LabShell>
  );
}
