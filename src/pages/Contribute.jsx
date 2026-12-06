import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, serif } from '../components/LabShell';
import { CONTRIBUTE as C, CREDIT_LIVE, FIRST_PACKS } from '../contribute';

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export default function Contribute() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label>Contribute</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{`${C.title}.`}</h1>
        <p className="mt-6 max-w-[40rem] text-[18px] leading-relaxed text-muted">{C.lead}</p>
        <p className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          Template: <a href={C.template} className={linkCls}>a valid example pack</a>. Format: <a href={C.spec} className={linkCls}>the Pack Protocol</a>.
        </p>
        <ol data-testid="contribute-steps" className="mt-10 max-w-[44rem] space-y-6">
          {C.steps.map(([t, cmd], i) => (
            <li key={t}>
              <p className="text-[16px] text-ink">{`${i + 1}. ${t}`}</p>
              <div className="mt-2">{cmd.startsWith('uvx') ? <Cmd text={cmd} /> : <p className="font-mono text-[13px] text-muted">{cmd}</p>}</div>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-[40rem] text-[15px] leading-relaxed text-muted">{C.review}{CREDIT_LIVE ? ` ${C.credit}` : ''}</p>
        <h2 className="mt-12 text-[20px] text-ink">Good first packs</h2>
        <ul data-testid="first-packs" className="mt-4 max-w-[44rem] space-y-2 text-[15px] text-muted">
          {FIRST_PACKS.map((p) => (
            <li key={p.href}><Link to={p.href} className={linkCls}>{p.title}</Link> <span className="text-faint">({p.goal})</span></li>
          ))}
        </ul>
      </section>
    </LabShell>
  );
}
