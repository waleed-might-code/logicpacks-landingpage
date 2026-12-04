import { Link } from 'react-router-dom';
import LabShell, { Label, mono, serif } from '../components/LabShell';
import { COMING, MCP_CLIENTS, MCP_STATUS, PROTOCOL } from '../release';

// /protocol: Pack Protocol 1.0 and Pack Mode for any MCP client. No partnerships implied:
// "works with any MCP client". Client lines are live only once verified (release.js).

const OPEN_PAID = [
  ['Protocol', 'Open'],
  ['Creation', 'Anyone'],
  ['Sharing', 'Portable'],
  ['Registry', 'Public library'],
  ['Verification', 'Trusted standards'],
  ['GPU and sandboxes', 'Paid, on demand'],
  ['Enterprise', 'Private packs and governance'],
];

const RELAY = ['Solved in Claude', 'Reused from ChatGPT', 'Improved in Gemini', 'Run by an open-source agent on a cheap model'];

export default function Protocol() {
  return (
    <LabShell>
      <article className="mx-auto max-w-[56rem] px-4 sm:px-8">
        <header className="pb-16 pt-36 md:pt-48">
          <Label>Pack Protocol {PROTOCOL.version}</Label>
          <h1 style={serif} className="mt-10 text-[48px] leading-[0.95] text-ink sm:text-[84px]">An open protocol for agent capabilities.</h1>
          <ol data-testid="verbs" className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-3">
            {PROTOCOL.verbs.map((v, i) => (
              <li key={v} className="flex items-center gap-3">
                <span style={serif} className="text-[28px] text-ink sm:text-[34px]">{v}</span>
                {i < PROTOCOL.verbs.length - 1 && <span aria-hidden="true" className="text-faint">·</span>}
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[16px] text-muted">
            The spec and schemas are open ({PROTOCOL.license}).{' '}
            {PROTOCOL.repo ? (
              <a href={PROTOCOL.repo} className="underline decoration-line underline-offset-4 hover:text-ink">Read the spec</a>
            ) : (
              <span className="text-faint">Public repository {COMING.toLowerCase()}.</span>
            )}
          </p>
        </header>

        <section aria-labelledby="mode-title" className="border-t border-line py-20">
          <Label>Pack Mode</Label>
          <h2 id="mode-title" style={serif} className="mt-8 text-[34px] leading-tight text-ink sm:text-[44px]">Works with any MCP client.</h2>
          <p className="mt-4 text-[15px] text-muted">Install LogicPacks, then one line per client. Without <code className="font-mono text-[13px]">--apply</code> it only prints the config.</p>
          <ul data-testid="mcp-clients" className="mt-10 divide-y divide-line border-y border-line">
            {MCP_CLIENTS.map((c) => (
              <li key={c.id} className="grid gap-2 py-4 sm:grid-cols-[11rem_1fr_auto] sm:items-baseline">
                <span className="text-[15px] text-ink">{c.name}<span className="sr-only">: </span></span>
                <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-muted">{c.add}</code>
                <span className={`${mono} text-[10px] ${c.status === 'live' ? 'text-ink' : 'text-faint'}`}><span className="sr-only"> · </span>{MCP_STATUS[c.status]}</span>
                {c.note && <span className="text-[12px] text-faint sm:col-span-3">{c.note}</span>}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-faint">Codex asks before tools that run code; <Link to="/docs/mcp" className="underline decoration-line underline-offset-4 hover:text-muted">details</Link>.</p>
        </section>

        <section aria-labelledby="open-title" className="border-t border-line py-20">
          <Label>Open vs paid</Label>
          <h2 id="open-title" style={serif} className="mt-8 text-[34px] leading-tight text-ink sm:text-[44px]">The knowledge is free.</h2>
          <p className="mt-4 text-[16px] text-muted">We charge for compute and enterprise.</p>
          <dl data-testid="open-paid" className="mt-10 divide-y divide-line border-y border-line">
            {OPEN_PAID.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <Link to="/pricing" className="mt-6 inline-block text-[14px] text-muted hover:text-ink">Pricing →</Link>
        </section>

        <section aria-labelledby="network-title" className="border-t border-line py-20">
          <Label>Network effect</Label>
          <h2 id="network-title" style={serif} className="mt-8 text-[34px] leading-tight text-ink sm:text-[44px]">
            Knowledge figured out in one AI ecosystem becomes useful in all of them.
          </h2>
          <ol data-testid="relay" className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {RELAY.map((r, i) => (
              <li key={r} className="bg-[#0f0f0e] p-5">
                <div className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</div>
                <div className="mt-3 text-[15px] text-ink">{r}</div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[13px] text-faint">Example: one Blender animation pack, four ecosystems.</p>
        </section>

        <section className="border-t border-line py-24">
          <div style={serif} className="space-y-3 text-[26px] leading-snug sm:text-[34px]">
            <p className="text-faint">Not another AI assistant.</p>
            <p className="text-faint">Not another MCP aggregator.</p>
            <p className="text-ink">A shared capability layer for the whole AI ecosystem.</p>
          </div>
        </section>
      </article>
    </LabShell>
  );
}
