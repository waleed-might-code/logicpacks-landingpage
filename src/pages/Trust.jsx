import Email from '../components/Email';
import LabShell, { Label, serif } from '../components/LabShell';
import TrustList from '../components/TrustList';
import { SECURITY_CONTACT, TRUST_LINE } from '../release';

export default function Trust() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>Trust</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">Why trust it.</h1>
        <p data-testid="trust-line" className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">{TRUST_LINE}</p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <TrustList />
        <p className="mt-10 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          Found a problem with a pack, a key or the site? Write to{' '}
          <Email address={SECURITY_CONTACT} className="text-ink underline decoration-line underline-offset-4" />. The technical details are in{' '}
          <a href="/security.md" className="text-ink underline decoration-line underline-offset-4">security.md</a>.
        </p>
      </section>
    </LabShell>
  );
}
