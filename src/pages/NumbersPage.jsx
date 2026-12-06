import LabShell, { Label, mono, serif } from '../components/LabShell';
import { LATEST, NUMBERS_LEAD, SNAPSHOTS } from '../numbers';

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';
const fmt = (n) => (n == null ? 'not measured' : n.toLocaleString('en-US'));

export default function NumbersPage() {
  const s = LATEST;
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label>Numbers</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[44px] leading-[1] text-ink sm:text-[72px]">The numbers, with how to check them.</h1>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">{NUMBERS_LEAD} {s.note}</p>
        <p className={`${mono} mt-6 text-faint`}>Snapshot {s.month}, measured {s.measured}</p>
        <dl data-testid="numbers" className="mt-6 grid max-w-[52rem] gap-6">
          {s.metrics.map((m) => (
            <div key={m.id} id={m.id} className="border-l border-line pl-4">
              <dt className="text-[16px] text-ink"><span style={serif} className="mr-3 text-[28px]">{fmt(m.value)}</span>{m.label}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted">
                {m.definition} Source: {m.source.startsWith('http') ? <a href={m.source} className={linkCls}>{m.source.replace('https://', '')}</a> : m.source} ({m.field}).
              </dd>
            </div>
          ))}
        </dl>
        {s.not_measured_yet?.length > 0 && (
          <p className="mt-8 max-w-[44rem] text-[15px] leading-relaxed text-muted">Not measured yet: {s.not_measured_yet.join('; ')}.</p>
        )}
        <p className="mt-8 text-[14px] text-muted">
          Raw files: {SNAPSHOTS.map((x, i) => <span key={x.file}>{i ? ', ' : ''}<a href={x.file} className={linkCls}>{x.file}</a></span>)}.
        </p>
      </section>
    </LabShell>
  );
}
