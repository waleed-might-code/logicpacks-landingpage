import { Link } from 'react-router-dom';
import LabShell, { Label, serif } from '../components/LabShell';
import Email from '../components/Email';
import { CONTACT_EMAIL, FUNDING_PAGE } from '../team';

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

// /funding: who pays for the free tier and what they do not get in return (src/team.js FUNDING_PAGE).
export default function Funding() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label>Funding</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{`${FUNDING_PAGE.title}.`}</h1>
        <p data-testid="funding" className="mt-6 max-w-[40rem] text-[20px] leading-snug text-ink">{FUNDING_PAGE.lead}</p>
        <dl data-testid="funding-facts" className="mt-10 grid max-w-[44rem] gap-6">
          {FUNDING_PAGE.facts.map(([t, d]) => (
            <div key={t} className="border-l border-line pl-4">
              <dt className="text-[16px] text-ink">{t}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted">{d}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          The people who answer for it: <Link to="/about#team" className={linkCls}>who we are</Link>. Questions: <Email address={CONTACT_EMAIL} className={linkCls} />. See also <Link to="/pricing" className={linkCls}>pricing</Link> and <Link to="/trust" className={linkCls}>why trust it</Link>.
        </p>
      </section>
    </LabShell>
  );
}
