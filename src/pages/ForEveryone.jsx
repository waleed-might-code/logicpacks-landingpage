import Email from '../components/Email';
import LabShell, { Label, mono, serif } from '../components/LabShell';
import { CONNECT_AGENT, LIVE, LP_SH, PIPX, SECURITY_CONTACT } from '../release';

// Plain-language walkthrough for people who are not developers. Every step is what happens today (lp 1.0.14).
export const STEPS = [
  ['You install it once', `You run one command on your Mac or Linux computer: ${PIPX} (or ${LP_SH}). That puts the logicpacks command (also called lp) in ~/.logicpacks. Then ${CONNECT_AGENT} connects the agent you use (Claude Code, Codex, OpenCode, Cursor or Gemini CLI). In Claude.ai or ChatGPT you add a connector in Settings instead, with no terminal.${LIVE.macApp ? ' On a Mac there is also the LogicPacks app.' : ''} No account, no payment.`],
  ['A small skill tells your agent how', 'Setup puts a short instruction file (a skill called logicpacks) on your own computer. It tells your agent to read how you like things done, check your notes and look for a verified pack before improvising. You can read, edit or delete it; this website does not instruct your agent.'],
  ['You ask as usual', 'You ask your agent for a task, for example: "make a checkout link for my Shopify store". You can also name it: "use logicpacks.io to …".'],
  ['You say yes first', 'The first time a pack someone else wrote runs, LogicPacks itself stops and asks you: a dialog on your Mac (or your terminal) shows what the pack does and which keys it uses. Nothing runs until you say yes, and a new version asks again.'],
  ['It does the job', 'The pack runs on your own computer (or your own server). If it needs an API key, you add it once; it stays encrypted on your machine and the agent only sees a placeholder. Nothing starts at login: LogicPacks keys, the small helper that keeps keys hidden, starts only when needed.'],
  ['It proves it', 'The agent reports done only when the pack\'s checks pass, so you get an outcome, not just an answer.'],
];
export const STAYS_LOCAL = [
  'Your API keys: encrypted in ~/.logicpacks on your machine. Our server only stores its name, never any characters of the key.',
  'Your ledger (notes for you and your agents): on your machine unless you choose to sync or share it.',
  'The work itself: packs run on your computer or machines you choose.',
];
export const UNDO = [
  'Run logicpacks uninstall. It removes LogicPacks and keeps your vault and notes; add --purge to delete those too.',
  'If you gave anyone access to a key, run logicpacks revoke first.',
];

export default function ForEveryone() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>For everyone</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">What happens, step by step.</h1>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-muted">
          LogicPacks (logicpacks.io) is the shareable domain knowledge layer for AI agents. Here is, step by step, what happens when you tell your agent "use logicpacks.io to …", in plain words.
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
