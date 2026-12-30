import LabShell, { Cmd, Copy, Label, More, serif } from '../components/LabShell';
import { MACHINES as M, MACHINE_DURABILITY, MACHINE_TERMS } from '../machines';
import { LIVE } from '../release';
import { WithHostInfo } from '../components/HostInfo';
import SshGuide from '../components/SshGuide';
import FreeRisksMeme from '../components/FreeRisksMeme';

const row = 'lp-mrow grid gap-1 border-t border-line py-3 sm:grid-cols-[minmax(0,22rem)_1fr] sm:gap-6';

function Rows({ items, code = true, copy = false }) {
  return (
    <div className="mt-6 max-w-[52rem]">
      {items.map(([a, b, c]) => (
        <div key={a} className={row}>
          {code ? (
            <span className="flex min-w-0 items-start gap-2">
              <code className="min-w-0 flex-1 break-words font-mono text-[13px] text-ink">{a}</code>
              {/* Phones: a Copy button on every runnable command (lists such as "ls · credits" are names, not one command). */}
              {!copy || a.includes(' · ') ? null : <Copy text={a} label="Copy" className="lp-mrow__copy sm:hidden" />}
            </span>
          ) : <span className="text-[15px] text-ink">{a}</span>}
          <span className="text-[15px] leading-relaxed text-muted">{b}{c ? <span className="text-faint"> · {c}</span> : null}</span>
        </div>
      ))}
    </div>
  );
}

// /machines and /machines/terms: LogicPacks Machines (src/machines.js).
export default function Machines({ termsOnly = false }) {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <Label>Workspaces</Label>
        <h1 style={serif} className="mt-8 max-w-[20ch] text-[38px] leading-[1] text-ink sm:text-[64px]">{termsOnly ? 'Terms for workspaces' : M.title}</h1>
        {termsOnly && <FreeRisksMeme className="mt-8" />}
        {!termsOnly && (
          <>
            <p className="mt-6 max-w-[44rem] text-[17px] leading-relaxed text-muted">{M.lead}</p>
            <div className="mt-8 max-w-[44rem] space-y-2" data-testid="machines-one-liner">
              {M.connect.map((w) => (
                <div key={w.cmd || w.href} className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[9.5rem_1fr]">
                  <span className="text-[13px] leading-tight text-muted">{w.label} <span className="text-faint">· {w.note}</span></span>
                  {w.cmd ? <Cmd text={w.cmd} /> : <a href={w.href} className="text-[15px] text-ink underline">Open in browser</a>}
                </div>
              ))}
            </div>
            <SshGuide className="mt-3 max-w-[44rem]" />
            <p data-testid="machines-notice" className="mt-6 max-w-[44rem] border-l border-line pl-4 text-[15px] leading-relaxed text-muted">
              <WithHostInfo text={M.notice} />
            </p>
            <p className="mt-3 max-w-[44rem] text-[13px] text-faint">{M.paid.replace(/: join the waitlist\.$/, ':')} <a href="/deploy#paid" className="underline decoration-line underline-offset-4 hover:text-muted">join the waitlist</a>. {M.paidNote}</p>

            <section id="start" data-sublabel="Start" className="scroll-mt-28">
              <h2 style={serif} className="mt-16 text-[28px] text-ink">Start</h2>
              <Rows items={M.start} copy />
            </section>
            <section id="commands" data-sublabel="Commands" className="scroll-mt-28">
              <h2 style={serif} className="mt-16 text-[28px] text-ink">Commands, over ssh</h2>
              <p className="mt-3 max-w-[44rem] text-[15px] text-muted">Type them after <code className="font-mono text-[13px] text-ink">ssh -p 2200 m.logicpacks.io</code>. Anything else runs in your machine.</p>
              <More><Rows items={M.commands} copy /></More>
            </section>
            <section id="images" data-sublabel="Images" className="scroll-mt-28">
              <h2 style={serif} className="mt-16 text-[28px] text-ink">Ready-made images</h2>
              <p className="mt-3 max-w-[44rem] text-[15px] text-muted">Start from one with <code className="font-mono text-[13px] text-ink">new --from python</code>. They clone instantly; your own snapshots work the same way.</p>
              <More><Rows items={M.images} /></More>
            </section>
            <section id="sizes" data-sublabel="Sizes" className="scroll-mt-28">
              <h2 style={serif} className="mt-16 text-[28px] text-ink">Sizes and credits</h2>
              <Rows items={M.sizes} code={false} />
              <More>
                <ul className="mt-6 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
                  {M.credits.map((t) => <li key={t} className="border-l border-line pl-4">{t}</li>)}
                </ul>
              </More>
            </section>
            <section id="agents" data-sublabel="For agents" className="scroll-mt-28">
              <h2 style={serif} className="mt-16 text-[28px] text-ink">For agents</h2>
              {LIVE.machinesCli ? <Rows items={M.agents} copy /> : <p className="mt-3 max-w-[44rem] text-[15px] text-muted">{M.agentsSoon}</p>}
            </section>
          </>
        )}
        <section id="your-files" data-sublabel="Your files" className="scroll-mt-28">
          <h2 style={serif} className="mt-16 text-[28px] text-ink">Your files are safe, even when a workspace is not up</h2>
          <ul data-testid="machines-durability" className="mt-6 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
            {MACHINE_DURABILITY.map((t) => <li key={t} className="border-l border-line pl-4"><WithHostInfo text={t} /></li>)}
          </ul>
        </section>
        <section id="terms" data-sublabel="Terms" className="scroll-mt-28">
          <h2 style={serif} className="mt-16 text-[28px] text-ink">Terms</h2>
          {termsOnly ? (
            <ul data-testid="machines-terms" className="mt-6 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
              {MACHINE_TERMS.map((t) => <li key={t} className="border-l border-line pl-4"><WithHostInfo text={t} /></li>)}
            </ul>
          ) : (
            <More>
              <ul data-testid="machines-terms" className="mt-6 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
                {MACHINE_TERMS.map((t) => <li key={t} className="border-l border-line pl-4"><WithHostInfo text={t} /></li>)}
              </ul>
            </More>
          )}
        </section>
        <p className="mt-6 text-[13px] text-faint">These add to the general <a href="/terms" className="underline decoration-line underline-offset-4 hover:text-muted">terms</a>.</p>
      </section>
    </LabShell>
  );
}
