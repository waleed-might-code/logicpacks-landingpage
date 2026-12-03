import { Link } from 'react-router-dom';
import LabShell, { Label, mono, serif } from '../components/LabShell';
import useStats from '../components/useStats';
import { humanVerifiedCount, verifiedCount } from '../stats';

// /thesis: the manifesto. Vision lines are ambitions and say so; the counter shows
// only verified outcomes and hides until the stats file exists.

const COMPOSITION = ['Research', 'Website', 'Launch film', 'Deploy', 'Marketing', 'Monitoring'];
const MILESTONES = ['1k', '10k', '100k', '1M'];
const EXPANDING = ['Accounting', 'Data science', 'Engineering', 'Architecture', 'Education', 'Business ops', 'Geospatial', 'Manufacturing', 'Security', 'Legal ops', 'Healthcare admin', 'Productivity', 'Accessibility'];

const LAYER = ['Proven procedures', 'Domain expertise', 'Tool selection', 'Resource requirements', 'Execution logic', 'Verification'];

function Stage({ k, title, children, strong }) {
  return (
    <div className={`rounded-2xl border p-5 text-center ${strong ? 'border-muted bg-[#1a1a19]' : 'border-line bg-[#141413]'}`}>
      <div className={`${mono} text-faint`}>{k}</div>
      <div style={serif} className="mt-2 text-[26px] leading-tight text-ink sm:text-[30px]">{title}</div>
      {children}
    </div>
  );
}

const Arrow = () => (
  <div aria-hidden="true" className="flex justify-center py-2">
    <svg width="14" height="28" viewBox="0 0 14 28" fill="none" className="text-faint">
      <path d="M7 0v26M1 20l6 6 6-6" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  </div>
);

export default function Thesis() {
  const stats = useStats();
  const verified = verifiedCount(stats);
  const reviewed = humanVerifiedCount(stats);
  return (
    <LabShell>
      <article className="mx-auto max-w-[52rem] px-4 sm:px-8">
        <header className="pb-20 pt-36 md:pt-48">
          <Label>Thesis</Label>
          <h1 style={serif} className="mt-10 text-[52px] leading-[0.95] text-ink sm:text-[88px]">
            An answer is not an outcome.
          </h1>
        </header>

        <section className="space-y-8 pb-28">
          <p style={serif} className="text-[26px] leading-[1.35] text-ink sm:text-[32px]">
            It’s ironic that humanity has built an algorithm capable of answering almost anything. Yet knowing almost everything does not mean being
            capable of accomplishing everything.
          </p>
          <p style={serif} className="text-[26px] leading-[1.35] text-muted sm:text-[32px]">
            Without the right tools, compute, resources and direction, even extraordinary intelligence is limited to producing a good answer. And an
            answer is not an outcome.
          </p>
          <div className="space-y-5 pt-6 text-[18px] leading-relaxed text-muted">
            <p>
              We turn AI outputs into verified, reproducible, reusable capabilities: the knowledge, tools, resources and execution logic real work
              needs.
            </p>
            <p>Every verified outcome becomes a capability other agents can inherit, run and build on.</p>
            <p className="text-ink">No agent should have to rediscover what has already been figured out.</p>
          </div>
        </section>

        <section aria-labelledby="stack-title" className="border-t border-line py-24">
          <Label>The stack</Label>
          <h2 id="stack-title" className="sr-only">From intent to a verified outcome</h2>
          <figure data-testid="stack" className="mx-auto mt-12 max-w-[34rem]">
            <Stage k="input" title="Human intent" />
            <Arrow />
            <Stage k="intelligence" title="Foundation models" />
            <Arrow />
            <Stage k="capability" title="LogicPacks" strong>
              <ul className="mt-4 flex flex-wrap justify-center gap-2">
                {LAYER.map((l) => (
                  <li key={l} className="rounded-full border border-line px-3 py-1 text-[12px] text-muted">{l}</li>
                ))}
              </ul>
            </Stage>
            <Arrow />
            <Stage k="execution" title="Tools · Compute · Resources" />
            <Arrow />
            <Stage k="result" title="Verified real-world outcome" />
          </figure>
        </section>

        <section aria-labelledby="compose-title" className="border-t border-line py-24">
          <Label>Composition · illustrative</Label>
          <h2 id="compose-title" style={serif} className="mt-10 text-[34px] leading-tight text-ink sm:text-[44px]">Launch a startup.</h2>
          <ol data-testid="composition" className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-3">
            {COMPOSITION.map((c, i) => (
              <li key={c} className="flex items-center gap-2">
                <span className="rounded-full border border-line bg-[#141413] px-4 py-2 text-[14px] text-ink">{c}</span>
                {i < COMPOSITION.length - 1 && <span aria-hidden="true" className="text-faint">→</span>}
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[17px] text-muted">
            Six verified capabilities, composed. The outcome: a live public site, with launch assets and monitoring.
          </p>
        </section>

        <section aria-labelledby="north-title" className="border-t border-line py-24">
          <Label>North star</Label>
          <div className="mt-10 grid gap-12 md:grid-cols-[1fr_auto] md:items-end">
            <div style={serif} className="space-y-3 text-[24px] leading-snug text-faint sm:text-[28px]">
              <p>Not the number of tools indexed.</p>
              <p>Not the number of prompts generated.</p>
              <p>Not the number of agents deployed.</p>
              <h2 id="north-title" className="pt-4 text-[30px] leading-tight text-ink sm:text-[38px]">
                The number of meaningful, verified outcomes that AI agents can reliably accomplish.
              </h2>
              <p className="pt-2 font-sans text-[15px] text-muted">We never inflate the number: we count unique verified outcomes, not listings or variants.</p>
            </div>
            {verified != null && (
              <div data-testid="verified" className="md:text-right">
                <div style={serif} className="text-[72px] leading-none text-ink sm:text-[96px]">{verified.toLocaleString('en-US')}</div>
                <div className={`${mono} mt-3 text-faint`}>
                  verified outcomes{reviewed != null && ` · ${reviewed.toLocaleString('en-US')} human-verified`}
                </div>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="vision-title" className="border-t border-line py-24">
          <Label>Vision · our ambition</Label>
          <h2 id="vision-title" style={serif} className="mt-10 text-[34px] leading-tight text-ink sm:text-[44px]">
            We aim to build the largest verified capability layer for AI agents on the planet.
          </h2>
          <p className="mt-6 text-[18px] leading-relaxed text-muted">Models democratise intelligence. LogicPacks aims to democratise capability.</p>
          <div data-testid="milestones" className="mt-12">
            <div className={`${mono} text-faint`}>Goals, not forecasts · verified outcomes</div>
            <ol className="mt-4 flex flex-wrap items-center gap-3">
              {MILESTONES.map((m, i) => (
                <li key={m} className="flex items-center gap-3">
                  <span style={serif} className="text-[36px] leading-none text-ink">{m}</span>
                  {i < MILESTONES.length - 1 && <span aria-hidden="true" className="text-faint">→</span>}
                </li>
              ))}
            </ol>
          </div>
          <div data-testid="expanding" className="mt-12">
            <div className={`${mono} text-faint`}>Expanding into</div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {EXPANDING.map((d) => (
                <li key={d} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted">{d}</li>
              ))}
            </ul>
          </div>
          <div className="mt-16">
            <Label>Mission</Label>
            <p style={serif} className="mt-6 text-[34px] leading-tight text-ink sm:text-[44px]">Make AI practically useful.</p>
          </div>
          <div className="mt-20 border-t border-line pt-16">
            <Label>Our aim</Label>
            <div style={serif} className="mt-8 space-y-3 text-[24px] leading-snug text-muted sm:text-[30px]">
              <p>Google indexed the world’s information.</p>
              <p>GitHub became home to the world’s software.</p>
              <p className="text-ink">LogicPacks aims to index, verify and make executable the world’s AI capabilities.</p>
            </div>
          </div>
          <p data-testid="protocol-link" className="mt-16 text-[17px] text-muted">
            Built on an open protocol any agent can speak: <Link to="/protocol" className="text-ink underline decoration-line underline-offset-4 hover:decoration-muted">Pack Protocol</Link>.
          </p>
          <Link to="/learn" className="mt-6 inline-block text-[15px] text-muted hover:text-ink">How it works →</Link>
        </section>
      </article>
    </LabShell>
  );
}
