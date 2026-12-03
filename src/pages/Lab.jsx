import { Link } from 'react-router-dom';
import LabShell, { Cmd, Copy, Label, Section, Soon, mono, serif } from '../components/LabShell';
import { CURRENT_VERSION, LINKS, OPEN_SOURCE } from '../site';
import { COMING, LIVE, LP_PS1, LP_SH, RELEASE_NAME, SPACES, TELL_AGENT, TELL_EXAMPLES, VISIBILITY, anyLive } from '../release';

// logicpacks.io home: LogicPacks Spaces 1.0 in the research-lab look.
// Every part that is not verified live (src/release.js LIVE) carries "Coming in this
// release". No usage numbers; the stats are structural.

const Stat = ({ value, caption }) => (
  <div className="border-l border-line pl-5">
    <div style={serif} className="text-[64px] leading-none text-ink sm:text-[80px]">
      {value}
    </div>
    <p className="mt-3 max-w-[16rem] text-[14px] leading-relaxed text-muted">{caption}</p>
  </div>
);

const PACK_FILES = [
  ['pack.yaml', 'name, version, category, needs: env names + tools, tested_with'],
  ['spec/SPEC.md', 'goal, steps, edge cases, don’ts'],
  ['spec/source.md', 'the conversation it came from, redacted'],
  ['code/', 'scripts that worked last time'],
  ['outcome/checks.yaml', 'what “done” means'],
  ['refs/', 'reference links + rights note'],
];

const PACK_PARTS = [
  ['spec', 'Conversational spec', 'The conversation in which a person explained the job, distilled into steps an agent can follow, including the edge cases that only came up halfway through.'],
  ['code', 'Reusable code', 'The scripts and snippets that did the work last time, kept with the spec so the next agent starts from what worked.'],
  ['outcome', 'Tested outcome', 'What “done” looks like, written as checks. The agent runs lp pack check before it reports back, so success is measured, not claimed.'],
];

const STEPS = [
  ['Find', 'The agent searches public spaces by category, plus your private and team spaces.', 'lp spaces search --category web-development'],
  ['Load', 'It reads the pack: the spec for the why, the code for the how.', 'lp pack use web-development/landing-page'],
  ['Run', 'It runs the code with your keys swapped in on the way out, never in its context.', 'lp run -- npm run build'],
  ['Prove', 'It runs the pack’s outcome checks and reports done only when they pass.', 'lp pack check web-development/landing-page'],
];

const SHARE_STEPS = [
  ['lp host up', 'Your machine, or a team host, opens a Cloudflare tunnel for its key service.'],
  ['lp share STRIPE_API_KEY --to alex --ttl 7d', 'Grant one key to one teammate, for as long as you choose.'],
  ['ticket ≤ 15 min', 'Alex’s request carries a short-lived ticket signed by the registry. Your machine checks it against your own grant list, swaps in the key and forwards the call.'],
];

const QUESTIONS = [
  ['How do you write an outcome any agent can check by itself?', 'Checks have to work across models and tools, and be strict enough that a pass means the job is really done.'],
  ['Where does a spec end and code begin?', 'Some knowledge is best kept as words, some as code. We are learning where the line sits for each kind of work.'],
  ['When is a pack stale?', 'Shops change their checkout, APIs change. A pack needs to notice when its outcome stops passing.'],
];

const STATUS_ROWS = [
  ['cli', 'lp command line tool', 'Mac and Linux (lp.sh), Windows (lp.ps1). Python 3.9+, standard library only.'],
  ['keys', 'Keys: vault, keyd proxy, lp run', 'Values stay on your machine; the server stores masked hints.'],
  ['registry', 'Registry (api.logicpacks.io)', 'Spaces and pack index, key metadata, grants, run tickets.'],
  ['publicSpaces', 'Public spaces', 'Web development, launch, Cloudflare, scraping, integrations.'],
  ['sharing', 'Team sharing over tunnels', 'lp host up, lp share, signed run tickets.'],
  ['revoke', 'Revoke and kill', 'lp revoke, lp key kill.'],
];

const tellPrompt = `${TELL_AGENT} ${TELL_EXAMPLES[0]}`;

export default function Lab() {
  return (
    <LabShell>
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
          <div className="lp-rise flex flex-wrap items-center gap-4">
            <Label>LogicPacks {RELEASE_NAME}</Label>
            <Soon part="cli" />
          </div>
          <h1 style={serif} className="lp-rise mt-8 max-w-[14ch] text-[52px] leading-[0.95] tracking-[-0.01em] text-ink sm:text-[84px] md:text-[112px]">
            The domain knowledge layer for AI&nbsp;agents.
          </h1>
          <p className="lp-rise mt-8 max-w-[40rem] text-[18px] leading-relaxed text-muted sm:text-[20px]" style={{ '--d': '120ms' }}>
            Tested outcomes, not prompts. Spaces hold the specs, code and checks your agents need to finish real work and prove it. Your keys stay on your machine: every agent can use them, none can see them.
          </p>
          <div className="lp-rise mt-10 flex flex-wrap items-center gap-3" style={{ '--d': '220ms' }}>
            <a href="#install" className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-page hover:bg-white">
              Install lp
            </a>
            <Link to="/spaces" className="inline-flex h-11 items-center rounded-full border border-line px-6 text-[15px] text-ink hover:border-muted">
              Browse spaces
            </Link>
            <Link to="/docs" className="inline-flex h-11 items-center px-3 text-[15px] text-muted hover:text-ink">
              Read the docs →
            </Link>
          </div>

          {/* Tell your agent */}
          <div className="lp-rise mt-16 max-w-[46rem]" style={{ '--d': '320ms' }}>
            <div className={`${mono} text-faint`}>Or tell your agent</div>
            <div data-testid="tell-agent" className="mt-4 flex items-start gap-3 rounded-2xl border border-line bg-[#141413]/90 p-5">
              <p className="min-w-0 flex-1 font-mono text-[15px] leading-relaxed text-ink sm:text-[17px]">
                “{TELL_AGENT} <span className="text-muted">{TELL_EXAMPLES[0]}</span>”
              </p>
              <Copy text={tellPrompt} />
            </div>
            <p className="mt-3 text-[13px] text-faint">
              Any agent with a shell (Claude Code, Codex, Cursor, …) reads{' '}
              <a href="/setup.md" className="underline decoration-line underline-offset-4 hover:text-muted">logicpacks.io/setup.md</a>, installs lp, finds the space and runs the pack.
            </p>
          </div>
        </div>
      </section>

      {/* 01 Thesis */}
      <Section id="thesis" n="01" label="Thesis" title="Models are general. Work is specific.">
        <div className="space-y-6 text-[18px] leading-relaxed text-muted">
          <p>
            Agents rarely fail for lack of intelligence. They fail on the detail of a domain: the field a supplier always leaves blank, the order a
            refund has to happen in, the check a reviewer will make on Friday. And on keys pasted into a chat.
          </p>
          <p>That detail lives in chats, in people’s heads and in scripts nobody can find. Every new agent learns it again, or doesn’t.</p>
          <p className="text-ink">LogicPacks keeps it in spaces, as packs an agent can read, run and test itself against.</p>
        </div>
        <div className="mt-16 grid gap-10 sm:grid-cols-3">
          <Stat value="1→n" caption="One space holds many packs, one for each job in the domain." />
          <Stat value="3" caption="Parts in every pack: a spec, reusable code and a tested outcome." />
          <Stat value="0" caption="Key values on our server, in a pack, or in your agent’s context." />
        </div>
      </Section>

      {/* 02 Packs */}
      <Section id="packs" n="02" label="How a pack works" title="Spec, code, tested outcome.">
        <figure>
          <div className="rounded-2xl border border-line bg-[#141413] p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`${mono} text-muted`}>space / web-development</span>
              <span className={`${mono} text-faint`}>public · approved</span>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-[1.4fr_1fr]">
              <div className="rounded-xl border border-muted bg-[#1a1a19] p-4">
                <div className={`${mono} text-ink`}>pack · landing-page</div>
                <ul className="mt-4 space-y-2 font-mono text-[12px]">
                  {PACK_FILES.map(([f, d], i) => (
                    <li key={f} className="grid grid-cols-[auto_1fr] gap-x-3">
                      <span className="text-muted">{i === PACK_FILES.length - 1 ? '└' : '├'} {f}</span>
                      <span className="truncate text-faint">{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid gap-4">
                {['hero', 'header-navbar', 'footer'].map((p) => (
                  <div key={p} className="rounded-xl border border-line p-4">
                    <div className={`${mono} text-faint`}>pack</div>
                    <div className="mt-1 font-mono text-[13px] text-muted">{p}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <figcaption className={`${mono} mt-4 text-faint`}>Fig. 1 · One space, many packs. Planned public space.</figcaption>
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
      <Section id="spaces" n="03" label="Spaces" title="Repositories for know‑how." aside={<Soon part="registry" />}>
        <p className="text-[18px] leading-relaxed text-muted">
          A space is a Git repository for one domain, filed under a category. It is private by default and has its own environment: the{' '}
          <em>names</em> of the keys its packs need, never the values.
        </p>
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {VISIBILITY.map(([t, d]) => (
            <div key={t} className="bg-[#0f0f0e] p-6">
              <h3 className="text-[17px] font-medium text-ink">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-2xl border border-line bg-[#141413] p-5 font-mono text-[12px] leading-6 text-muted">
          <div className={`${mono} mb-3 text-faint`}>space.yaml</div>
          <div><span className="text-faint">id:</span> integrations</div>
          <div><span className="text-faint">category:</span> integrations</div>
          <div><span className="text-faint">visibility:</span> private</div>
          <div><span className="text-faint">env:</span></div>
          <div className="pl-4">- <span className="text-ink">STRIPE_API_KEY</span> <span className="text-faint"># used by: stripe</span></div>
          <div className="pl-4">- <span className="text-ink">RESEND_API_KEY</span> <span className="text-faint"># used by: resend</span></div>
        </div>
        <div className="mt-10">
          <div className={`${mono} text-faint`}>Public categories</div>
          <div className="mt-4 flex flex-wrap gap-2">
            {SPACES.categories.map((c) => (
              <Link key={c.id} to={`/spaces#${c.id}`} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted hover:border-muted hover:text-ink">
                {c.title}
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* 04 Keys */}
      <Section
        id="keys"
        n="04"
        label="Keys"
        title="Add once. Every agent reuses it. Nobody sees it."
        aside={<Soon part="keys" />}
      >
        <p className="text-[18px] leading-relaxed text-muted">
          Your API keys live in a local vault on your machine, encrypted with a master key in the macOS keychain or Windows DPAPI. Agents and
          teammates get a placeholder. A small proxy on 127.0.0.1 swaps in the real value on the way out, and only to the hosts you allowed.
        </p>
        <figure className="mt-10">
          <div data-testid="keys-flow" className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
            <div className="rounded-xl border border-line bg-[#141413] p-4">
              <div className={`${mono} text-faint`}>agent · lp run</div>
              <div className="mt-3 break-all font-mono text-[12px] text-muted">STRIPE_API_KEY=<span className="text-ink">lp_sealed_7f3a</span></div>
            </div>
            <div aria-hidden="true" className="self-center text-center font-mono text-faint">→</div>
            <div className="rounded-xl border border-muted bg-[#1a1a19] p-4">
              <div className={`${mono} text-ink`}>keyd · 127.0.0.1</div>
              <div className="mt-3 font-mono text-[12px] text-muted">swap placeholder → value<br />host allowed? pack allowed?</div>
            </div>
            <div aria-hidden="true" className="self-center text-center font-mono text-faint">→</div>
            <div className="rounded-xl border border-line bg-[#141413] p-4">
              <div className={`${mono} text-faint`}>api.stripe.com</div>
              <div className="mt-3 font-mono text-[12px] text-muted">Authorization: Bearer <span className="text-ink">sk_live_…</span></div>
            </div>
          </div>
          <figcaption className={`${mono} mt-4 text-faint`}>Fig. 2 · The value exists only in the vault and on the wire to the allowed host.</figcaption>
        </figure>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-line p-6">
            <div className={`${mono} text-faint`}>Our server stores</div>
            <p className="mt-4 font-mono text-[28px] text-ink">sk…243</p>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              The key’s name, a masked hint, provider, owner, which machine holds it, grants and revocations. Never the value. The registry rejects
              any request that looks like a secret.
            </p>
          </div>
          <div className="space-y-3">
            <Cmd text="lp key add STRIPE_API_KEY --hosts api.stripe.com" />
            <Cmd text="lp keys --json" />
            <Cmd text="lp run -- node charge.js" />
            <p className="pt-1 text-[13px] text-faint">The value is typed at a prompt, never on the command line or in a chat.</p>
          </div>
        </div>
      </Section>

      {/* 05 Sharing */}
      <Section id="sharing" n="05" label="Team sharing" title="Share the key, not the value." aside={<Soon part="sharing" />}>
        <p className="text-[18px] leading-relaxed text-muted">
          Teammates use your keys through your own machine, over a Cloudflare tunnel. They never hold the value, and you can cut them off at once.
        </p>
        <ol className="mt-10 divide-y divide-line border-y border-line">
          {SHARE_STEPS.map(([c, d], i) => (
            <li key={c} className="grid gap-3 py-6 sm:grid-cols-[3rem_1fr]">
              <div className={`${mono} pt-1 text-faint`}>{String(i + 1).padStart(2, '0')}</div>
              <div>
                <code className="font-mono text-[14px] text-ink">{c}</code>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line p-6">
            <div className={`${mono} text-faint`}>Revoke</div>
            <code className="mt-3 block font-mono text-[14px] text-ink">lp revoke STRIPE_API_KEY --from alex</code>
            <p className="mt-3 text-[14px] text-muted">Immediate on your machine; the registry refuses new tickets.</p>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <div className={`${mono} text-faint`}>Kill</div>
            <code className="mt-3 block font-mono text-[14px] text-ink">lp key kill STRIPE_API_KEY</code>
            <p className="mt-3 text-[14px] text-muted">Deletes the key and revokes every grant, everywhere.</p>
          </div>
        </div>
      </Section>

      {/* 06 Install */}
      <Section id="install" n="06" label="Install" title="One line. Mac, Windows, Linux." aside={<Soon part="cli" />}>
        <div className="space-y-6">
          <div>
            <div className={`${mono} mb-3 text-faint`}>macOS and Linux · Terminal</div>
            <Cmd text={LP_SH} />
          </div>
          <div>
            <div className={`${mono} mb-3 text-faint`}>Windows · PowerShell</div>
            <Cmd text={LP_PS1} prompt="PS>" />
          </div>
          <p className="text-[14px] leading-relaxed text-muted">
            One tool, <code className="font-mono text-ink">lp</code>, on Python 3.9+ with no other dependencies. The installer adds Python if it is
            missing. No account needed for public spaces.
          </p>
        </div>
        <div className="mt-14 rounded-2xl border border-muted bg-[#141413] p-6">
          <div className={`${mono} text-ink`}>Or tell your agent</div>
          <ul className="mt-5 space-y-3">
            {TELL_EXAMPLES.map((e) => (
              <li key={e} className="flex items-start gap-3">
                <p className="min-w-0 flex-1 font-mono text-[14px] leading-relaxed text-muted">
                  “<span className="text-ink">{TELL_AGENT}</span> {e}”
                </p>
                <Copy text={`${TELL_AGENT} ${e}`} />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* 07 Agents */}
      <Section id="agents" n="07" label="Agents" title="Any agent can pick up any space.">
        <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {STEPS.map(([t, d, c], i) => (
            <li key={t} className="min-w-0 bg-[#0f0f0e] p-6">
              <div className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</div>
              <h3 style={serif} className="mt-6 text-[32px] leading-none text-ink">{t}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">{d}</p>
              <code className="mt-4 block overflow-x-auto whitespace-nowrap font-mono text-[12px] text-faint">{c}</code>
            </li>
          ))}
        </ol>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-line p-6">
            <div className={`${mono} text-faint`}>An agent today</div>
            <ul className="mt-5 space-y-3 text-[15px] text-muted">
              <li>Learns the domain from a long prompt, every time</li>
              <li>Rewrites code that already worked last month</li>
              <li>Needs keys pasted into the chat</li>
              <li>Says “done” and you check</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-muted bg-[#141413] p-6">
            <div className={`${mono} text-ink`}>An agent with a space</div>
            <ul className="mt-5 space-y-3 text-[15px] text-ink">
              <li>Reads the spec the team already agreed</li>
              <li>Starts from the code that passed last time</li>
              <li>Uses your keys through lp run, never sees them</li>
              <li>Reports done when the outcome checks pass</li>
            </ul>
          </div>
        </div>
      </Section>

      {/* 08 Open questions */}
      <Section id="questions" n="08" label="Research" title="Open questions.">
        <ol className="divide-y divide-line border-y border-line">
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

      {/* 09 Status */}
      <Section id="status" n="09" label="Status" title="What is live.">
        <dl data-testid="status" className="divide-y divide-line border-y border-line text-[15px]">
          {STATUS_ROWS.map(([k, t, d]) => (
            <div key={k} className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr_auto] sm:items-baseline">
              <dt className={`${mono} text-muted`}>{t}</dt>
              <dd className="text-muted">{d}</dd>
              <dd className={`${mono} text-[10px] ${LIVE[k] ? 'text-ink' : 'text-faint'}`}>{LIVE[k] ? 'Live' : COMING}</dd>
            </div>
          ))}
          <div className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr_auto] sm:items-baseline">
            <dt className={`${mono} text-muted`}>Workspace app (earlier product)</dt>
            <dd className="text-muted">
              Version {CURRENT_VERSION}, open source ({OPEN_SOURCE.license}).{' '}
              <Link to={LINKS.download} className="underline decoration-line underline-offset-4 hover:decoration-muted">Download</Link>
            </dd>
            <dd className={`${mono} text-[10px] text-ink`}>Available</dd>
          </div>
        </dl>
        {!anyLive && <p className="mt-6 text-[14px] text-faint">Spaces 1.0 is being built now. This page changes each part to Live only after we have installed and tested it from logicpacks.io.</p>}
      </Section>

      {/* Closing */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-28 text-center sm:px-8 md:py-36">
          <h2 style={serif} className="mx-auto max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">
            Give your agents the knowledge to finish the job.
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="#install" className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-page hover:bg-white">
              Install lp
            </a>
            <Link to="/docs" className="inline-flex h-11 items-center rounded-full border border-line px-6 text-[15px] text-ink hover:border-muted">
              Docs
            </Link>
          </div>
          <p className="mt-6 text-[13px] text-faint">{LIVE.cli ? '' : `${RELEASE_NAME}: ${COMING.toLowerCase()}.`}</p>
        </div>
      </section>
    </LabShell>
  );
}
