import LabShell, { Label, serif } from '../components/LabShell';
import { TERMS } from '../deployTerms';
import { WithHostInfo } from '../components/HostInfo';

// /deploy/terms: the terms for LogicPacks Deploy, on their own (the full /deploy page ships later).
export default function DeployTerms() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40" id="terms">
        <Label>Deploy</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[64px]">Terms for deploy</h1>
        <ul data-testid="deploy-terms" className="mt-8 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {TERMS.map((t) => (
            <li key={t} className="border-l border-line pl-4"><WithHostInfo text={t} /></li>
          ))}
        </ul>
        <p className="mt-6 text-[13px] text-faint">These add to the general <a href="/terms" className="underline decoration-line underline-offset-4 hover:text-muted">terms</a>. Status of the deploy API: <a href="https://deploy.logicpacks.io/v1/status" className="underline decoration-line underline-offset-4 hover:text-muted">deploy.logicpacks.io/v1/status</a>.</p>
      </section>
    </LabShell>
  );
}
