import Email from '../components/Email';
import LabShell, { Cmd, Label, serif } from '../components/LabShell';
import { REVIEWERS as R } from '../reviewers';

// /reviewers: the call for outside reviewers (L3). Copy and commands live in src/reviewers.js.
export default function Reviewers() {
  const h2 = 'text-[24px] leading-tight text-ink sm:text-[30px]';
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>Reviewers</Label>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{R.title}</h1>
        <p data-testid="reviewers-lead" className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">{R.lead}</p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <h2 style={serif} className={h2}>Who we are looking for</h2>
        <ul className="mt-5 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {R.who.map(([t, d]) => (
            <li key={t} className="border-l border-line pl-4"><span className="text-ink">{t}</span> {d}</li>
          ))}
        </ul>

        <h2 style={serif} className={`${h2} mt-14`}>What a review is</h2>
        <ul className="mt-5 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {R.what.map((t) => <li key={t} className="border-l border-line pl-4">{t}</li>)}
        </ul>
        <p className="mt-5 max-w-[44rem] text-[15px] text-ink">{R.time}</p>

        <h2 style={serif} className={`${h2} mt-14`}>Rules</h2>
        <ul data-testid="reviewers-rules" className="mt-5 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {R.rules.map((t) => <li key={t} className="border-l border-line pl-4">{t}</li>)}
        </ul>

        <h2 style={serif} className={`${h2} mt-14`}>Five steps</h2>
        <div data-testid="reviewers-steps" className="mt-6 grid max-w-[52rem] gap-8">
          {R.steps.map((s, i) => (
            <div key={s.title} className="min-w-0">
              <h3 className="text-[17px] text-ink">{i + 1}. {s.title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.body}</p>
              <div className="mt-3 grid gap-2">
                {s.cmds.map((c) => <div key={c} data-cmd={c} className="min-w-0"><Cmd text={c} /></div>)}
              </div>
            </div>
          ))}
        </div>

        <p data-testid="reviewers-send" className="mt-14 max-w-[44rem] text-[20px] leading-snug text-ink">
          Send your handle + passkey id to <Email address={R.contact} className="underline decoration-line underline-offset-4" />.
        </p>
        <p className="mt-3 max-w-[44rem] text-[15px] leading-relaxed text-muted">{R.sendMore}</p>
      </section>
    </LabShell>
  );
}
