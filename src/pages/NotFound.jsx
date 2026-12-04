import { Link } from 'react-router-dom';
import LabShell, { Label, serif } from '../components/LabShell';

export default function NotFound() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-32 pt-32 sm:px-8 md:pt-40">
        <Label>404</Label>
        <h1 style={serif} className="mt-8 text-[48px] leading-none text-ink sm:text-[72px]">Not found.</h1>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">
          There is no page here. Start at <Link to="/" className="text-ink underline decoration-line underline-offset-4">logicpacks.io</Link>, read{' '}
          <Link to="/learn" className="text-ink underline decoration-line underline-offset-4">how it works</Link>, or the agent index{' '}
          <a href="/llms.txt" className="text-ink underline decoration-line underline-offset-4">/llms.txt</a>.
        </p>
      </section>
    </LabShell>
  );
}
