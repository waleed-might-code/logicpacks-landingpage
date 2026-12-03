import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { COMPANY, CURRENT_VERSION, LINKS, OPEN_SOURCE } from '../site';

// logicpacks.io home: the research-lab page for Spaces and Packs.
// Spaces and Packs are a research preview (not in the shipped app yet), so this
// page never claims they are live, never shows usage numbers, and labels examples.

const serif = { fontFamily: "'Instrument Serif', Georgia, serif" };
const mono = 'font-mono text-[11px] uppercase tracking-[0.18em]';

function Label({ n, children }) {
  return (
    <div className={`${mono} flex items-center gap-3 text-faint`}>
      {n && <span className="text-muted">{n}</span>}
      <span className="h-px w-8 bg-line" />
      <span>{children}</span>
    </div>
  );
}

function Section({ id, n, label, title, children }) {
  return (
    <section id={id} className="border-t border-line">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-20 sm:px-8 md:grid-cols-12 md:py-28">
        <div className="md:col-span-4">
          <Label n={n}>{label}</Label>
          <h2 style={serif} className="mt-6 text-[40px] leading-[1.02] text-ink sm:text-[52px]">
            {title}
          </h2>
        </div>
        <div className="md:col-span-8 md:pt-10">{children}</div>
      </div>
    </section>
  );
}

const Stat = ({ value, caption }) => (
  <div className="border-l border-line pl-5">
    <div style={serif} className="text-[64px] leading-none text-ink sm:text-[80px]">
      {value}
    </div>
    <p className="mt-3 max-w-[16rem] text-[14px] leading-relaxed text-muted">{caption}</p>
  </div>
);

const SPACE_TRAITS = [
  ['Private by default', 'A space is a private repository for know-how. You choose who and which agents can read it.'],
  ['Many packs', 'One space holds as many packs as the domain needs: one per job your agents should be able to finish.'],
  ['Categories', 'Spaces are filed by domain, so an agent can find the right one for the task in front of it.'],
  ['Private environment', 'Keys, data and runtimes live in the space, not in the pack. Agents use them without ever seeing them in the knowledge itself.'],
  ['Versioned', 'Every change to a spec, a piece of code or an outcome is a new version, with the conversation that caused it.'],
  ['Agent-readable', 'Plain files any agent can open: no fine-tuning, no plugin per model.'],
];

const PACK_PARTS = [
  ['spec', 'Conversational spec', 'The conversation in which a person explained the job, cleaned up into a spec an agent can follow, including the edge cases that only came up halfway through.'],
  ['code', 'Reusable code', 'The scripts, queries and helpers that did the work last time, kept with the spec so the next agent starts from what worked.'],
  ['outcome', 'Tested outcome', 'What "done" looks like, written as checks. The agent runs them before it reports back, so success is measured, not claimed.'],
];

const STEPS = [
  ['Find', 'The agent looks up spaces by category and picks the one that matches the task.'],
  ['Load', 'It reads the pack: the spec for the why, the code for the how.'],
  ['Run', 'It works inside the space’s private environment, with the keys and data already in place.'],
  ['Prove', 'It runs the pack’s outcome checks and only reports done when they pass.'],
];

const CATEGORIES = ['Finance ops', 'Commerce', 'Legal', 'Marketing', 'Support', 'Data', 'DevOps', 'Research', 'HR', 'Logistics'];

const QUESTIONS = [
  ['How do you write an outcome any agent can check by itself?', 'Checks have to work across models and tools, and be strict enough that a pass means the job is really done.'],
  ['Where does a spec end and code begin?', 'Some knowledge is best kept as words, some as code. We are learning where the line sits for each kind of work.'],
  ['How do you share knowledge without sharing secrets?', 'Packs should travel between agents and teams; environments should not. The space is the boundary.'],
  ['When is a pack stale?', 'Shops change their checkout, laws change, APIs change. A pack needs to notice when its outcome stops passing.'],
];

const accessUrl = COMPANY.whatsappUrl;

export default function Lab() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#0f0f0e] text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-page">
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-[#0f0f0e]/80 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex h-14 max-w-site items-center gap-6 px-4 sm:px-8">
          <Link to="/" aria-label="LogicPacks home" className="mr-auto flex items-center">
            <Logo />
          </Link>
          <a href="#model" className="hidden text-[14px] text-muted hover:text-ink sm:inline">Model</a>
          <a href="#spaces" className="hidden text-[14px] text-muted hover:text-ink sm:inline">Spaces</a>
          <a href="#questions" className="hidden text-[14px] text-muted hover:text-ink md:inline">Research</a>
          <a href={accessUrl} className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-page hover:bg-white">
            Request access
          </a>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage: 'linear-gradient(#2c2c2c 1px, transparent 1px), linear-gradient(90deg, #2c2c2c 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage: 'radial-gradient(ellipse at 30% 40%, black 10%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(ellipse at 30% 40%, black 10%, transparent 70%)',
            }}
          />
          <div className="relative mx-auto max-w-site px-4 pb-24 pt-36 sm:px-8 md:pb-32 md:pt-44">
            <div className="lp-rise">
              <Label>LogicPacks Research · Preview</Label>
            </div>
            <h1 style={serif} className="lp-rise mt-8 max-w-[14ch] text-[56px] leading-[0.95] tracking-[-0.01em] text-ink sm:text-[84px] md:text-[112px]" >
              The domain knowledge layer for AI&nbsp;agents.
            </h1>
            <p className="lp-rise mt-8 max-w-[38rem] text-[18px] leading-relaxed text-muted sm:text-[20px]" style={{ '--d': '120ms' }}>
              Tested outcomes, not prompts. Spaces hold the specs, code and checks your agents need to finish real work, and to prove they did.
            </p>
            <div className="lp-rise mt-10 flex flex-wrap items-center gap-3" style={{ '--d': '220ms' }}>
              <a href={accessUrl} className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-page hover:bg-white">
                Request access
              </a>
              <a href="#model" className="inline-flex h-11 items-center rounded-full border border-line px-6 text-[15px] text-ink hover:border-muted">
                Read the model
              </a>
            </div>
          </div>
        </section>

        {/* 01 Thesis */}
        <Section id="thesis" n="01" label="Thesis" title="Models are general. Work is specific.">
          <div className="space-y-6 text-[18px] leading-relaxed text-muted">
            <p>
              Agents rarely fail for lack of intelligence. They fail on the detail of a domain: the field a supplier always leaves blank, the order a
              refund has to happen in, the check a reviewer will make on Friday.
            </p>
            <p>
              That detail lives in chats, in people’s heads and in scripts nobody can find. Every new agent learns it again, or doesn’t.
            </p>
            <p className="text-ink">
              LogicPacks keeps it in one place, as packs an agent can read, run and test itself against.
            </p>
          </div>
          <div className="mt-16 grid gap-10 sm:grid-cols-3">
            <Stat value="1→n" caption="One space holds many packs, one for each job in the domain." />
            <Stat value="3" caption="Parts in every pack: a spec, reusable code and a tested outcome." />
            <Stat value="0" caption="Secrets inside a pack. They stay in the space’s private environment." />
          </div>
        </Section>

        {/* 02 Model */}
        <Section id="model" n="02" label="The model" title="Space, pack, outcome.">
          <figure>
            <div className="rounded-2xl border border-line bg-[#141413] p-5 sm:p-8">
              <div className="flex items-center justify-between">
                <span className={`${mono} text-muted`}>space / finance-ops</span>
                <span className={`${mono} text-faint`}>private · env: 4 keys</span>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {['invoice-reconciliation', 'vendor-onboarding', 'month-end-close'].map((p, i) => (
                  <div key={p} className={`rounded-xl border p-4 ${i === 0 ? 'border-muted bg-[#1a1a19]' : 'border-line'}`}>
                    <div className={`${mono} text-ink`}>pack</div>
                    <div className="mt-1 font-mono text-[13px] text-muted">{p}</div>
                    {i === 0 && (
                      <ul className="mt-4 space-y-2 font-mono text-[12px] text-faint">
                        <li>├ spec.md</li>
                        <li>├ code/</li>
                        <li>└ outcome/ <span className="text-ink">checks ✓</span></li>
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <figcaption className={`${mono} mt-4 text-faint`}>Fig. 1 — One space, many packs. Illustrative example.</figcaption>
          </figure>
          <div className="mt-14 divide-y divide-line border-y border-line">
            {PACK_PARTS.map(([k, t, d]) => (
              <div key={k} className="grid gap-3 py-7 sm:grid-cols-[10rem_1fr]">
                <div className={`${mono} pt-1 text-muted`}>{k}</div>
                <div>
                  <h3 className="text-[20px] font-medium text-ink">{t}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-muted">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* 03 Spaces */}
        <Section id="spaces" n="03" label="Spaces" title="Private repositories for know‑how.">
          <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {SPACE_TRAITS.map(([t, d]) => (
              <div key={t} className="bg-[#0f0f0e] p-6 sm:p-7">
                <h3 className="text-[17px] font-medium text-ink">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10">
            <div className={`${mono} text-faint`}>Example categories</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <span key={c} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted">{c}</span>
              ))}
            </div>
          </div>
        </Section>

        {/* 04 Agents */}
        <Section id="agents" n="04" label="Agents" title="Any agent can pick up any space.">
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="bg-[#0f0f0e] p-6">
                <div className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</div>
                <h3 style={serif} className="mt-6 text-[32px] leading-none text-ink">{t}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-line p-6">
              <div className={`${mono} text-faint`}>An agent today</div>
              <ul className="mt-5 space-y-3 text-[15px] text-muted">
                <li>— Learns the domain from a long prompt, every time</li>
                <li>— Rewrites code that already worked last month</li>
                <li>— Needs keys pasted into the chat</li>
                <li>— Says “done” and you check</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-muted bg-[#141413] p-6">
              <div className={`${mono} text-ink`}>An agent with a space</div>
              <ul className="mt-5 space-y-3 text-[15px] text-ink">
                <li>— Reads the spec the team already agreed</li>
                <li>— Starts from the code that passed last time</li>
                <li>— Uses the space’s environment, never sees the keys in text</li>
                <li>— Reports done when the outcome checks pass</li>
              </ul>
            </div>
          </div>
        </Section>

        {/* 05 Open questions */}
        <Section id="questions" n="05" label="Research" title="Open questions.">
          <p className="text-[18px] leading-relaxed text-muted">What we are working on while Spaces is in preview.</p>
          <ol className="mt-10 divide-y divide-line border-y border-line">
            {QUESTIONS.map(([q, d], i) => (
              <li key={q} className="grid gap-3 py-7 sm:grid-cols-[4rem_1fr]">
                <div className={`${mono} pt-1.5 text-faint`}>Q{i + 1}</div>
                <div>
                  <h3 className="text-[19px] font-medium text-ink">{q}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* 06 Status */}
        <Section id="status" n="06" label="Status" title="Where we are.">
          <dl className="divide-y divide-line border-y border-line text-[15px]">
            <div className="grid gap-2 py-5 sm:grid-cols-[12rem_1fr]">
              <dt className={`${mono} pt-1 text-muted`}>Spaces &amp; packs</dt>
              <dd className="text-ink">Research preview. Early teams by request.</dd>
            </div>
            <div className="grid gap-2 py-5 sm:grid-cols-[12rem_1fr]">
              <dt className={`${mono} pt-1 text-muted`}>Workspace app</dt>
              <dd className="text-ink">
                Available today, version {CURRENT_VERSION}.{' '}
                <Link to={LINKS.download} className="underline decoration-line underline-offset-4 hover:decoration-muted">Download</Link>
              </dd>
            </div>
            <div className="grid gap-2 py-5 sm:grid-cols-[12rem_1fr]">
              <dt className={`${mono} pt-1 text-muted`}>Source</dt>
              <dd className="text-ink">
                Workspace is open source ({OPEN_SOURCE.license}).{' '}
                <a href={OPEN_SOURCE.repo} className="underline decoration-line underline-offset-4 hover:decoration-muted">GitHub</a>
              </dd>
            </div>
          </dl>
        </Section>

        {/* Closing */}
        <section className="border-t border-line">
          <div className="mx-auto max-w-site px-4 py-28 text-center sm:px-8 md:py-36">
            <h2 style={serif} className="mx-auto max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">
              Give your agents the knowledge to finish the job.
            </h2>
            <a href={accessUrl} className="mt-10 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-page hover:bg-white">
              Request access
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-site flex-col gap-6 px-4 py-10 text-[13px] text-faint sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>
            © LogicPacks · Developed by TechRealm, operated by {COMPANY.name}, {COMPANY.city}. Since {COMPANY.since}.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link to={LINKS.download} className="hover:text-ink">Workspace app</Link>
            <a href={OPEN_SOURCE.repo} className="hover:text-ink">Open source</a>
            <Link to={LINKS.privacy} className="hover:text-ink">Privacy</Link>
            <Link to={LINKS.terms} className="hover:text-ink">Terms</Link>
            <a href={COMPANY.whatsappUrl} className="hover:text-ink">WhatsApp</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
