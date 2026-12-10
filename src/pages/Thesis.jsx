import { Link } from 'react-router-dom';
import BuiltWith from '../components/BuiltWith';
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
        <header className="pb-16 pt-36 md:pt-48">
          <Label>Thesis</Label>
          <h1 style={serif} className="mt-10 text-[44px] leading-[0.98] text-ink sm:text-[80px]">
            Why should a tech giant decide what your software can do?
          </h1>
        </header>

        <section data-testid="own" className="space-y-8 pb-24">
          <p style={serif} className="text-[26px] leading-[1.35] text-ink sm:text-[32px]">
            Most of the software you run is rented. Someone else decides what it does, what it costs next year, and what becomes of everything
            you put into it.
          </p>
          <p style={serif} className="text-[26px] leading-[1.35] text-muted sm:text-[32px]">
            We think it should be yours. LogicPacks lets you own, deploy and customize any app on the internet. A forkable internet: every app is
            a starting point you can change.
          </p>
          <ol className="space-y-5 pt-6 text-[18px] leading-relaxed text-muted">
            <li>
              <span className="text-ink">Free software gets you in.</span> Open-source apps, on a machine that is yours.
            </li>
            <li>
              <span className="text-ink">AI customization gives you a reason to stay.</span> Say what you want changed, in plain words, and the
              app becomes the one you needed.
            </li>
            <li>
              <span className="text-ink">Ownership gives you something to believe in.</span> You own all the software you run. No third party
              living off your data.
            </li>
          </ol>
          <p style={serif} className="pt-4 text-[34px] leading-[1.1] text-ink sm:text-[48px]">Run it. Edit it. Own it.</p>
        </section>

        <header className="border-t border-line pb-16 pt-24">
          <Label>What that takes</Label>
          <h2 style={serif} className="mt-10 text-[44px] leading-[0.95] text-ink sm:text-[72px]">
            An answer is not an outcome.
          </h2>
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


        <section aria-labelledby="gaps-title" className="border-t border-line py-24">
          <Label>Bridging the gaps</Label>
          <h2 id="gaps-title" style={serif} className="mt-10 text-[34px] leading-tight text-ink sm:text-[44px]">
            Bridging the gaps.
          </h2>
          <p className="mt-6 text-[18px] leading-relaxed text-muted">
            AI agents can already do a lot. The gap is between what they can do and what people in emerging countries need done: local stores,
            local payments, local languages. When one person gets something working, everyone they share it with gets it too. That is how we help
            more people adopt AI.
          </p>
          <BuiltWith />
          <p data-testid="protocol-link" className="mt-16 text-[17px] text-muted">
            Packs follow an open format: <a href="/protocol" className="text-ink underline decoration-line underline-offset-4">the Pack Protocol</a> (Apache-2.0).
          </p>
        </section>
      </article>
    </LabShell>
  );
}
