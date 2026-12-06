import Email from '../components/Email';
import LabShell, { Label, serif } from '../components/LabShell';
import TrustList from '../components/TrustList';
import { SECURITY_CONTACT, TRUST_LINE } from '../release';
import { TRUST_FACTS, TRUST_LINE as KEYS_LINE } from '../handover';

export default function Trust() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>Trust</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">Why trust it.</h1>
        <p data-testid="trust-line" className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">{TRUST_LINE}</p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <p data-testid="keys-never" className="mb-10 max-w-[44rem] text-[20px] leading-snug text-ink">{KEYS_LINE}</p>
        <TrustList />
        <dl data-testid="trust-facts" className="mt-12 grid max-w-[52rem] gap-6">
          {TRUST_FACTS.map(([t, d]) => (
            <div key={t}>
              <dt className="text-[16px] text-ink">{t}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted">{d}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          Found a problem with a pack, a key or the site? Write to{' '}
          <Email address={SECURITY_CONTACT} className="text-ink underline decoration-line underline-offset-4" />. Who pays for it: <a href="/funding" className="text-ink underline decoration-line underline-offset-4">/funding</a>. Numbers you can check: <a href="/numbers" className="text-ink underline decoration-line underline-offset-4">/numbers</a>. The technical details are in{' '}
          <a href="/security.md" className="text-ink underline decoration-line underline-offset-4">security.md</a>.
        </p>
      </section>
    </LabShell>
  );
}
