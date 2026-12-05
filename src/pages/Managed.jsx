import LabShell, { Label, serif } from '../components/LabShell';
import { MANAGED_PAGE } from '../managed';
import { LIVE } from '../release';

export default function Managed() {
  const m = MANAGED_PAGE;
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>Managed</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">{m.title}.</h1>
        {!LIVE.managedHost && <p data-testid="managed-not-live" className="mt-6 max-w-[44rem] border-l border-muted pl-4 text-[16px] leading-relaxed text-ink">{m.notLive}</p>}
        <p className="mt-6 max-w-[44rem] text-[17px] leading-relaxed text-muted">{m.lead}</p>
        <p data-testid="managed-honest" className="mt-6 max-w-[44rem] text-[17px] leading-relaxed text-ink">{m.honest}</p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        {m.sections.map(([h, items]) => (
          <div key={h} className="mt-10 max-w-[52rem]">
            <h2 className="text-[20px] text-ink">{h}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              {items.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        ))}
        <p className="mt-10 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          Pricing: <a href="/pricing" className="text-ink underline decoration-line underline-offset-4">self-host free, managed $2 per month per owner</a>.
        </p>
      </section>
    </LabShell>
  );
}
