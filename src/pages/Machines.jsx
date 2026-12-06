import LabShell, { Cmd, Label, serif } from '../components/LabShell';
import { MACHINES as M, MACHINE_TERMS } from '../machines';
import { LIVE } from '../release';
import { WithHostInfo } from '../components/HostInfo';

const row = 'grid gap-1 border-t border-line py-3 sm:grid-cols-[minmax(0,22rem)_1fr] sm:gap-6';

function Rows({ items, code = true }) {
  return (
    <div className="mt-6 max-w-[52rem]">
      {items.map(([a, b, c]) => (
        <div key={a} className={row}>
          {code ? <code className="font-mono text-[13px] text-ink">{a}</code> : <span className="text-[15px] text-ink">{a}</span>}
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
        <Label>Machines</Label>
        <h1 style={serif} className="mt-8 max-w-[20ch] text-[44px] leading-[1] text-ink sm:text-[64px]">{termsOnly ? 'Terms for machines' : M.title}</h1>
        {!termsOnly && (
          <>
            <p className="mt-6 max-w-[44rem] text-[17px] leading-relaxed text-muted">{M.lead}</p>
            <div className="mt-8 max-w-[44rem]" data-testid="machines-one-liner"><Cmd text={M.start[0][0]} /></div>
            <p data-testid="machines-notice" className="mt-6 max-w-[44rem] border-l border-line pl-4 text-[15px] leading-relaxed text-muted">
              <WithHostInfo text={M.notice} /> Snapshot often.
            </p>
            <p className="mt-3 max-w-[44rem] text-[13px] text-faint">{M.paid} {M.paidNote}</p>

            <h2 style={serif} className="mt-16 text-[28px] text-ink">Start</h2>
            <Rows items={M.start} />
            <h2 style={serif} className="mt-16 text-[28px] text-ink">Commands, over ssh</h2>
            <p className="mt-3 max-w-[44rem] text-[15px] text-muted">Type them after <code className="font-mono text-[13px] text-ink">ssh -p 2200 m.logicpacks.io</code>. Anything else runs in your machine.</p>
            <Rows items={M.commands} />
            <h2 id="images" style={serif} className="mt-16 scroll-mt-24 text-[28px] text-ink">Ready-made images</h2>
            <p className="mt-3 max-w-[44rem] text-[15px] text-muted">Start from one with <code className="font-mono text-[13px] text-ink">new --from python</code>. They clone instantly; your own snapshots work the same way.</p>
            <Rows items={M.images} />
            <h2 style={serif} className="mt-16 text-[28px] text-ink">Sizes and credits</h2>
            <Rows items={M.sizes} code={false} />
            <ul className="mt-6 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
              {M.credits.map((t) => <li key={t} className="border-l border-line pl-4">{t}</li>)}
            </ul>
            <h2 style={serif} className="mt-16 text-[28px] text-ink">For agents</h2>
            {LIVE.machinesCli ? <Rows items={M.agents} /> : <p className="mt-3 max-w-[44rem] text-[15px] text-muted">{M.agentsSoon}</p>}
          </>
        )}
        <h2 id="terms" style={serif} className="mt-16 text-[28px] text-ink">Terms</h2>
        <ul data-testid="machines-terms" className="mt-6 max-w-[44rem] space-y-3 text-[15px] leading-relaxed text-muted">
          {MACHINE_TERMS.map((t) => <li key={t} className="border-l border-line pl-4"><WithHostInfo text={t} /></li>)}
        </ul>
        <p className="mt-6 text-[13px] text-faint">These add to the general <a href="/terms" className="underline decoration-line underline-offset-4 hover:text-muted">terms</a>.</p>
      </section>
    </LabShell>
  );
}
