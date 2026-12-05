import { Link } from 'react-router-dom';
import LabShell, { Label, Soon, mono, serif } from '../components/LabShell';
import { COMPANY } from '../site';
import { freeCommitment } from '../release';

// /pricing for Spaces 1.0: access is free; compute and enterprise are what we charge for.
// Compute prices appear only once the compute layer ships (LIVE.compute).

// Pricing model (Waleed 2026-12-05, via coordinator). Self-host is free. Managed ($2/month per owner) is NOT live yet:
// always-on key host + LLM work run by us; show "Launching soon", no checkout or payment links until confirmed.
// True today: summaries for public repos converted at logicpacks.io/<owner>/<repo> run on our side.
export const SELF_HOST = [
  'The URL swap: logicpacks.io/<owner>/<repo> for any public repo',
  'Local stateful mocks with demo data for keys the recipient does not have',
  'Per-person keys; your real key stays on your machine',
  'Public packs, and private packs shared with people you choose (up to 8 MB per pack upload)',
  'The lp CLI and MCP access',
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

export default function PricingLab() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <Label>Pricing</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">Self-host free. Managed for $2.</h1>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">
          Everything runs on your machine, free. An LLM key of your own is needed only for optional LLM steps such as summaries. No account needed for the people you send a pack to. Paid APIs run on your own keys and cost what the provider charges.
        </p>
        <p data-testid="free-commitment" className="mt-4 max-w-[40rem] border-l border-muted pl-4 text-[16px] leading-relaxed text-ink">{freeCommitment()}</p>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-px px-4 py-16 sm:px-8 md:grid-cols-3">
          <div data-testid="plan-free" className="rounded-2xl border border-muted bg-[#141413] p-6 md:rounded-r-none">
            <div className={`${mono} text-ink`}>Self-host</div>
            <div style={serif} className="mt-4 text-[48px] leading-none text-ink">$0</div>
            <p className="mt-4 text-[14px] leading-relaxed text-muted">On your machine. Today we never store your keys.</p>
            <ul className="mt-4 space-y-2.5 text-[15px] text-ink">
              {SELF_HOST.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div data-testid="plan-managed" className="rounded-2xl border border-line p-6 md:rounded-none md:border-l-0">
            <div className={`${mono} text-muted`}>Managed · {MANAGED.status}</div>
            <div style={serif} className="mt-4 text-[48px] leading-none text-ink">{MANAGED.price}</div>
            <p className="mt-2 text-[14px] text-muted">{MANAGED.per}</p>
            <ul className="mt-4 space-y-2.5 text-[15px] text-ink">
              {MANAGED.points.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] leading-relaxed text-muted">{MANAGED.today}</p>
          </div>
          <div data-testid="plan-enterprise" className="rounded-2xl border border-line p-6 md:rounded-l-none md:border-l-0">
            <div className={`${mono} text-muted`}>Enterprise</div>
            <div style={serif} className="mt-4 text-[48px] leading-none text-ink">Talk to us</div>
            <p className="mt-6 text-[15px] leading-relaxed text-muted">Org-wide governance and private registries. Private packs you share with people you choose are free on every plan.</p>
            <a href={COMPANY.whatsappUrl} className="mt-6 inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-page hover:bg-white">
              WhatsApp
            </a>
          </div>
        </div>
        <p data-testid="compute-price" className="mx-auto max-w-site px-4 pb-4 text-[14px] text-muted sm:px-8">Compute: your own machines are free. Optional rented GPUs: provider's price, with a daily spend cap.</p>
        <p className="mx-auto max-w-site px-4 pb-4 text-[14px] text-muted sm:px-8"><a data-testid="managed-link" href="/managed" className="text-ink underline decoration-line underline-offset-4">Managed key host: what we store, and who could see a key</a></p>
        <p className="mx-auto max-w-site px-4 pb-16 text-[13px] text-faint sm:px-8">
          The workspace app (earlier product) keeps its own plans: <Link to="/overview" className="underline decoration-line underline-offset-4 hover:text-muted">overview</Link>.
        </p>
      </section>
    </LabShell>
  );
}
