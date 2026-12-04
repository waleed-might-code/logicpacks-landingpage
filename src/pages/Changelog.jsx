import LabShell, { Label, mono, serif } from '../components/LabShell';

const raw = import.meta.glob('../../content/changelog.json', { import: 'default', eager: true });
export const CHANGELOG = Object.values(raw)[0] ?? [];

// /changelog: one entry per release of the logicpacks CLI (from core's release commits, scripts/sync-release.mjs).
export default function Changelog() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label>Changelog</Label>
        <h1 style={serif} className="mt-8 text-[48px] leading-none text-ink sm:text-[72px]">Changelog.</h1>
        <p className="mt-6 max-w-[40rem] text-[16px] text-muted">Every release of the logicpacks CLI. Update with logicpacks self-update, or pipx upgrade logicpacks.</p>
        <ol data-testid="changelog" className="mt-10 divide-y divide-line border-y border-line">
          {CHANGELOG.map((e) => (
            <li key={e.version} className="grid gap-2 py-5 sm:grid-cols-[7rem_7rem_1fr]">
              <span className="font-mono text-[14px] text-ink">{e.version}</span>
              <span className={`${mono} text-faint`}>{e.date}</span>
              <p className="text-[15px] leading-relaxed text-muted">{e.summary}</p>
            </li>
          ))}
        </ol>
      </section>
    </LabShell>
  );
}
