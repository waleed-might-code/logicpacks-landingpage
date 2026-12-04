import Email from '../components/Email';
import LabShell, { Label, mono, serif } from '../components/LabShell';
import { LIVE, LP_SH, SECURITY_CONTACT } from '../release';

// Plain-language walkthrough for people who are not developers. Every step is what happens today (lp 1.0.7).
export const STEPS = [
  ['You say it', 'You tell the agent you already use (Claude Code, Codex, Cursor and others): "use logicpacks.io to …" and the task.'],
  ['It reads one page', 'The agent reads logicpacks.io/setup.md, a public text file that says how to install and use LogicPacks.'],
  ['It installs a small tool', `The agent runs ${LP_SH}. That puts the logicpacks command (also called lp) in a folder in your home directory, ~/.logicpacks, and adds that folder to your PATH in your shell settings. It also sets up keyd, a small background helper that keeps your keys hidden (a proxy on 127.0.0.1), and registers it to start when you log in (launchd on macOS, a systemd user service on Linux). No app, no account, no payment.`],
  ['It asks you first', 'Before it runs a pack for the first time, the agent should tell you what the pack does, which keys it needs and where it runs, and wait for your yes.'],
  ['It does the job', 'The pack runs on your own computer (or your own server). If it needs an API key, you add it once; it stays encrypted on your machine and the agent only sees a placeholder.'],
  ['It proves it', 'The agent reports done only when the pack\'s checks pass, so you get an outcome, not just an answer.'],
];
export const STAYS_LOCAL = [
  'Your API keys: encrypted in ~/.logicpacks on your machine. Our server only stores a masked hint like sk-…243.',
  'Your ledger (notes for you and your agents): on your machine unless you choose to sync or share it.',
  'The work itself: packs run on your computer or machines you choose.',
];
export const UNDO = [
  'Stop the background helper and remove its login item: logicpacks keyd uninstall.',
  'Delete the folder ~/.logicpacks.',
  'Remove the line that mentions .logicpacks/bin from ~/.zshrc, ~/.bashrc or ~/.profile.',
  'If you gave anyone access to a key, run logicpacks revoke first.',
];

export default function ForEveryone() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>For everyone</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">What happens when you say it.</h1>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">
          LogicPacks (logicpacks.io) is the open capability layer for AI agents. Here is, step by step, what happens when you tell your agent "use logicpacks.io to …", in plain words.
        </p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <ol data-testid="steps" className="divide-y divide-line border-y border-line">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="grid gap-2 py-5 sm:grid-cols-[3rem_14rem_1fr]">
              <span className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[16px] text-ink">{t}</span>
              <p className="text-[15px] leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-[18px] text-ink">What stays on your machine</h2>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-muted">{STAYS_LOCAL.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h2 className="text-[18px] text-ink">How to undo it</h2>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-muted">{UNDO.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
        <p className="mt-14 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          Questions or a problem: <Email address={SECURITY_CONTACT} className="text-ink underline decoration-line underline-offset-4" />.
        </p>
      </section>
    </LabShell>
  );
}
