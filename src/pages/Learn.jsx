import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, More, Section, mono, serif } from '../components/LabShell';
import TrustList from '../components/TrustList';
import ConverterLoop from '../components/ConverterLoop';
import Flood from '../components/Flood';
import { AGENT_ADD, CASE, CONVERTER, FLOOD_INTRO, HISTORY, NOT_FOR } from '../handover';
import { EVIDENCE, LEVELS, VERIFIED_DEFINITION, formatVerified, verifiedBySource, verifiedCount } from '../stats';
import useStats from '../components/useStats';
import { COMPUTE, EXAMPLE, NO_ONBOARDING, OTHERS_FIT, PACK_BUNDLE, PACK_DEFINITION, REGISTRY_CHECKLIST, SAY, SKILL_MCP_PACK, YOUR_WAY, imageLive } from '../release';
import { ANY_OS_ADD, LIVE, LP_PS1, LP_SH, PIPX, PYPI_URL, SPACES, UVX, VISIBILITY } from '../release';

// /learn: how LogicPacks works, one or two lines per part. Production shows only what is live
// (src/release.js LIVE); a part that is not live is simply not mentioned. Section numbers count what is shown.

const GATEWAYS = [
  ['Business model', 'Monetise tool access', 'Free capability access'],
  ['Knowledge', 'Tool descriptions', 'Verified execution knowledge'],
  ['Execution', 'Mostly API calls', 'Software, APIs, sandboxes and GPU machines'],
  ['Agent', 'Supported integrations', 'Bring your own'],
  ['Portability', 'Platform-dependent', 'Open Pack Protocol'],
  ['Objective', 'More tools', 'More meaningful outcomes'],
];

const ECOSYSTEM = [
  ['Models give intelligence', 'Applied domain knowledge'],
  ['MCP exposes tools', 'Which tools achieve which outcomes'],
  ['Skills give instructions', 'Tested, verified procedures'],
  ['Benchmarks measure', 'Verified capabilities you can reuse'],
  ['AI makes deliverables', 'Whether they are actually useful'],
  ['Marketplaces collect integrations', 'Proven ways of doing work'],
];

// [step, release flag that must be live for it to be real, or null]
const FLYWHEEL = [
  ['An agent runs a task', null],
  ['Automated checks pass', null],
  ['A human reviews', 'review'],
  ['Published as a pack', null],
  ['Other agents reuse it', null],
  ['Evidence improves it', null],
];

const PACK_FILES = ['pack.yaml', 'spec/SPEC.md', 'code/', 'outcome/checks.yaml', 'refs/'];

const PACK_PARTS = [
  ['spec', 'The job, distilled from the conversation that explained it.'],
  ['code', 'The scripts that worked last time.'],
  ['outcome', 'Checks the agent runs. Done means they pass.'],
];


export default function Learn() {
  const stats = useStats();
  const verified = verifiedCount(stats);
  const bySource = verifiedBySource(stats);
  let n = 0;
  const next = () => String(++n).padStart(2, '0');
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <Label>LogicPacks</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">
          Give your agent capabilities, not just tools.
        </h1>
        <p className="mt-6 max-w-[36rem] text-[20px] leading-relaxed text-ink">Free to access. Open to everyone. Built for any agent.</p>
        <p data-testid="cost-note" className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          Packs, the registry and the CLI are free. Paid APIs run on your own keys and cost what the provider charges. <Link to="/pricing" className="underline decoration-line underline-offset-4 hover:text-ink">Pricing</Link>
        </p>
        <p data-testid="byo" className="mt-6 max-w-[40rem] border-l border-muted pl-4 text-[16px] leading-relaxed text-ink">{COMPUTE.byo}</p>
      </section>

      {/* Moved here from the home page in the 2026-12-05 motion redesign: the two-week case, who it is not for, and
          how the developer gets started (the converter loop). */}
      <Section id="handover" n={next()} label="Handover" title="Two weeks, three options.">
        <p className="mb-8 max-w-[40rem] text-[18px] leading-relaxed text-ink">{CASE.title}</p>
        <ol data-testid="case" className="grid gap-4 md:grid-cols-3">
          {CASE.options.map(([t, d], i) => (
            <li key={t} className={`rounded-[18px] border p-5 ${i === 2 ? 'border-ink/40' : 'border-line'}`}>
              <div className="text-[15px] font-medium text-ink">{t}</div>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
        <ul data-testid="not-for" className="mt-8 space-y-1.5 text-[15px] text-muted">
          {NOT_FOR.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <h3 className="mt-14 text-[22px] text-ink">How the developer gets started: from a GitHub link to a pack.</h3>
        <div className="mt-6 overflow-hidden rounded-[22px] border border-line"><ConverterLoop /></div>
        <p className="mt-4 text-[14px] text-muted">
          {CONVERTER.live ? <>Try it: <a href="/Tech-Realm/pack-protocol" className="underline decoration-line underline-offset-4 hover:text-ink">logicpacks.io/Tech-Realm/pack-protocol</a>. With your agent: <code className="font-mono text-[13px] text-ink">{AGENT_ADD}</code>. </> : null}
          <a href="/docs/packs" className="underline decoration-line underline-offset-4 hover:text-ink">Read the pack format</a>
        </p>
        <p data-testid="history" className="mt-6 text-[13px] text-faint">{HISTORY}</p>
      </Section>

      {/* The maintainers' posts, moved here from the home page in the 2026-12-05 motion redesign. */}
      <section id="flood" data-sublabel="From the maintainers" aria-labelledby="flood-title" className="scroll-mt-28 border-t border-line">
        <div className="mx-auto max-w-site px-4 py-20 sm:px-8 md:py-28">
          <h2 id="flood-title" style={serif} className="max-w-[18ch] text-[30px] sm:text-[40px] leading-[1.02] text-ink sm:text-[52px]">{FLOOD_INTRO.title}</h2>
          <p className="mt-5 max-w-[40rem] text-[17px] leading-relaxed text-muted">{FLOOD_INTRO.text}</p>
          <More className="mt-10"><Flood /></More>
        </div>
      </section>

      <Section id="onboarding" n={next()} label="No onboarding" title="One sentence. No sign-up.">
        <p className="max-w-[40rem] text-[17px] leading-relaxed text-muted">
          Say <span className="font-mono text-[15px] text-ink">use logicpacks.io to …</span> to the agent you already use. It finds the pack, sets itself up and runs it. A public resource, like Wikipedia, not a SaaS.
        </p>
        <ul data-testid="no-onboarding" className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {NO_ONBOARDING.map(([t, d]) => (
            <li key={t} className="bg-[#0f0f0e] p-5">
              <div className="text-[16px] text-ink">{t}</div>
              <div className="mt-1.5 text-[14px] leading-relaxed text-muted">{d}</div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="fit" n={next()} label="Where others fit" title="Many of these can live inside a pack.">
        <ul data-testid="others-fit" className="divide-y divide-line border-y border-line">
          {OTHERS_FIT.rows.map((r) => (
            <li key={r.name} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_12rem_1fr] sm:items-baseline">
              <span className="text-[15px] text-ink">{r.name}</span>
              <span className={`${mono} text-[10px] text-muted`}>{r.fit}</span>
              <span className="text-[13px] text-faint">
                "{r.own}" (<a href={r.src} rel="nofollow noopener" className="underline decoration-line underline-offset-2 hover:text-muted">{r.src.replace('https://', '')}</a>)
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12px] text-faint">In their own words, from their home pages, checked {OTHERS_FIT.checked}.</p>
      </Section>

      <Section id="gateways" n={next()} label="Compared" title="Tool gateways vs LogicPacks.">
        <div data-testid="gateways" className="lp-stack overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[30rem] text-left text-[14px] sm:text-[15px]">
            <thead className={`${mono} bg-[#141413] text-faint`}>
              <tr>
                <th className="p-4 font-normal" />
                <th className="border-l border-line p-4 font-normal">Tool gateways</th>
                <th className="border-l border-line p-4 font-normal text-ink">LogicPacks</th>
              </tr>
            </thead>
            <tbody>
              {GATEWAYS.map(([k, a, b]) => (
                <tr key={k} className="border-t border-line">
                  <th scope="row" className={`${mono} p-4 font-normal text-faint`}>{k}</th>
                  <td data-label="Tool gateways" className="border-l border-line p-4 text-muted">{a}</td>
                  <td data-label="LogicPacks" className="border-l border-line p-4 text-ink">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="use" n={next()} label="How to use it" title="Just say it.">
        <ul data-testid="say" className="space-y-3">
          {SAY.map((t) => (
            <li key={t} className="rounded-xl border border-line bg-[#141413] px-5 py-4 font-mono text-[15px] text-ink">“{t}”</li>
          ))}
        </ul>
        {(LIVE.autoUse || LIVE.chatRunner) && (
          <p data-testid="auto-use" className="mt-5 text-[16px] leading-relaxed text-ink">
            {LIVE.autoUse && 'Connect once: your agent uses matching packs and your preferences by itself. '}
            {LIVE.chatRunner && 'Works in chat apps too: Claude.ai and ChatGPT run packs through a runner paired with your machine.'}
          </p>
        )}
        <p className="mt-5 text-[14px] text-faint">
          Everyone gets a unique @handle; sharing is an invite they accept or reject.{LIVE.profiles ? ' Profile pages live at logicpacks.io/@handle.' : ''} Commands for agents: <Link to="/docs" className="underline decoration-line underline-offset-4 hover:text-muted">docs</Link>.
        </p>
      </Section>

      <Section id="registry" n={next()} label="The registry" title="All of it, in one place.">
        <p className="text-[17px] text-muted">No other registry combines these. LogicPacks does.</p>
        <ul data-testid="checklist" className="mt-8 divide-y divide-line border-y border-line">
          {REGISTRY_CHECKLIST.filter(([k]) => LIVE[k]).map(([k, t]) => (
            <li key={k} className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
              <span className="flex items-baseline gap-3 text-[16px] text-ink">
                <span aria-hidden="true" className="font-mono text-[13px] text-ink">✓</span>
                {t}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="ecosystem" n={next()} label="Ecosystem" title="What we add.">
        <div data-testid="ecosystem" className="overflow-hidden rounded-2xl border border-line">
          <div className={`${mono} grid grid-cols-2 border-b border-line bg-[#141413] text-faint`}>
            <div className="p-4">Existing ecosystem</div>
            <div className="border-l border-line p-4 text-ink">LogicPacks</div>
          </div>
          {ECOSYSTEM.map(([a, b]) => (
            <div key={a} className="grid grid-cols-2 border-b border-line text-[14px] last:border-b-0 sm:text-[15px]">
              <div className="p-4 text-muted">{a}</div>
              <div className="border-l border-line p-4 text-ink">{b}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="flywheel" n={next()} label="Flywheel" title="Every run makes the next one better.">
        <ol data-testid="flywheel" className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {FLYWHEEL.filter(([, flag]) => !flag || LIVE[flag]).map(([t], i, all) => (
            <li key={t} className="bg-[#0f0f0e] p-5">
              <div className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}{i === all.length - 1 ? ' ↺' : ''}</div>
              <div className="mt-3 text-[16px] text-ink">{t}</div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="packs" n={next()} label="Packs" title="Spec, code, tested outcome.">
        <div data-testid="pack-definition" style={serif} className="space-y-1 text-[24px] leading-snug sm:text-[30px]">
          {PACK_DEFINITION.map((l, i) => (
            <p key={l} className={i === PACK_DEFINITION.length - 1 ? 'text-ink' : 'text-faint'}>{l}</p>
          ))}
        </div>
        <ul data-testid="pack-bundle" className="mb-10 mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {PACK_BUNDLE.map((b, i) => (
            <li key={b} className="bg-[#0f0f0e] p-4">
              <div className={`${mono} text-[10px] text-faint`}>{String(i + 1).padStart(2, '0')}</div>
              <div className="mt-2 text-[15px] text-ink">{b}</div>
            </li>
          ))}
        </ul>
        <div className="rounded-2xl border border-line bg-[#141413] p-5 font-mono text-[12px] sm:p-6">
          <div className={`${mono} text-muted`}>web-development / landing-page</div>
          <ul className="mt-4 space-y-1.5 text-muted">
            {PACK_FILES.map((f, i) => (
              <li key={f}>{i === PACK_FILES.length - 1 ? '└' : '├'} {f}</li>
            ))}
          </ul>
        </div>
        <dl className="mt-8 divide-y divide-line border-y border-line">
          {PACK_PARTS.map(([k, d]) => (
            <div key={k} className="grid gap-2 py-4 sm:grid-cols-[8rem_1fr]">
              <dt className={`${mono} pt-0.5 text-muted`}>{k}</dt>
              <dd className="text-[16px] text-ink">{d}</dd>
            </div>
          ))}
        </dl>

        <h3 style={serif} className="mt-16 text-[28px] text-ink sm:text-[34px]">Skill vs MCP vs Pack</h3>
        <div data-testid="skill-mcp-pack" className="lp-stack mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[36rem] text-left text-[14px]">
            <thead className={`${mono} bg-[#141413] text-faint`}>
              <tr>
                <th className="p-3.5 font-normal" />
                <th className="border-l border-line p-3.5 font-normal">Skill</th>
                <th className="border-l border-line p-3.5 font-normal">MCP server</th>
                <th className="border-l border-line p-3.5 font-normal text-ink">Pack</th>
              </tr>
            </thead>
            <tbody>
              {SKILL_MCP_PACK.filter(([, , , , part]) => !part || LIVE[part]).map(([k, a, b, c]) => (
                <tr key={k} className="border-t border-line">
                  <th scope="row" className="p-3.5 font-normal text-muted">{k}</th>
                  <td data-label="Skill" className="border-l border-line p-3.5 text-muted">{a}</td>
                  <td data-label="MCP server" className="border-l border-line p-3.5 text-muted">{b}</td>
                  <td data-label="Pack" className="border-l border-line p-3.5 text-ink">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 style={serif} className="mt-16 text-[28px] text-ink sm:text-[34px]">Example: {EXAMPLE.task}.</h3>
        <div data-testid="example" className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
          <dl className="bg-[#0f0f0e] p-5">
            {EXAMPLE.parts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 py-2 text-[14px]">
                <dt className="text-faint">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="bg-[#141413] p-5">
            <div className={`${mono} text-[10px] text-muted`}>A pack · {EXAMPLE.pack.name}</div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink">{EXAMPLE.pack.has}</p>
            <p className="mt-3 text-[12px] text-faint">{EXAMPLE.pack.note}</p>
          </div>
        </div>

        <p style={serif} className="mt-14 text-[26px] leading-snug text-ink sm:text-[32px]">Don't give your agent another tool. Give it a whole capability.</p>
      </Section>

      {LIVE.preferences && (
      <Section id="your-way" n={next()} label="Your agent, your way" title="Your agent, your way.">
        <p data-testid="your-way" className="max-w-[40rem] text-[17px] leading-relaxed text-muted">{YOUR_WAY.line}</p>
        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
          <div className="bg-bg p-6">
            <div className={`${mono} text-faint`}>Packs</div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink">{YOUR_WAY.packs.replace(/^Packs: /, "")}</p>
          </div>
          <div className="bg-bg p-6">
            <div className={`${mono} text-faint`}>Your ledger</div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink">{YOUR_WAY.ledger.replace(/^Your ledger: /, "")}</p>
          </div>
        </div>
        <p className="mt-6 max-w-[40rem] text-[15px] leading-relaxed text-muted">{YOUR_WAY.how} {YOUR_WAY.privacy}</p>
      </Section>
      )}

      <Section id="trust" n={next()} label="Why trust it" title="TechRealm takes responsibility.">
        <p className="mb-8 max-w-[40rem] text-[17px] leading-relaxed text-muted">Your agent should not follow instructions from a stranger.</p>
        <TrustList compact />
      </Section>

      <Section id="outcomes" n={next()} label="Verified outcomes" title={verified != null ? `${formatVerified(verified)} of the public packs pass their own checks.` : 'Verified, not listed.'}>
        <p data-testid="verified-definition" className="text-[17px] text-muted">{VERIFIED_DEFINITION}</p>
        {stats?.rules && (
          <dl data-testid="rules" className="mt-4 space-y-1 text-[14px] text-muted">
            {Object.entries(stats.rules).map(([k, v]) => (
              <div key={k} className="flex gap-3"><dt className={`${mono} w-14 shrink-0 pt-0.5 text-[10px] text-faint`}>{k}</dt><dd>{String(v)}</dd></div>
            ))}
          </dl>
        )}
        <ol data-testid="levels" className="mt-8 grid grid-cols-5 gap-px overflow-hidden rounded-2xl border border-line bg-line text-center">
          {LEVELS.map(([l, t]) => (
            <li key={l} className={`min-w-0 px-1.5 py-3 sm:p-4 ${l >= 'L2' ? 'bg-[#1a1a19]' : 'bg-[#0f0f0e]'}`}>
              <div className={`${mono} ${l >= 'L2' ? 'text-ink' : 'text-faint'}`}>{l}</div>
              <div className="mt-1.5 text-[11px] leading-tight text-muted [overflow-wrap:anywhere] sm:text-[13px]">{t}</div>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[13px] text-faint">The count is L2 and up.</p>
        <div className="mt-8">
          <div className={`${mono} text-faint`}>Evidence in every pack</div>
          <ul data-testid="evidence" className="mt-3 flex flex-wrap gap-2">
            {EVIDENCE.map((e) => (
              <li key={e} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted">{e}</li>
            ))}
          </ul>
        </div>
        {bySource.length > 0 && (
          <dl data-testid="verified-by-source" className="mt-8 divide-y divide-line border-y border-line">
            {bySource.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="font-mono text-ink">{v.toLocaleString('en-US')}</dd>
              </div>
            ))}
          </dl>
        )}
      </Section>

      <Section id="spaces" n={next()} label="Spaces" title="A repo per domain.">
        <p className="text-[17px] text-muted">Filed by category. Its env lists key names, never values.</p>
        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {VISIBILITY.map(([t, d]) => (
            <div key={t} className="bg-[#0f0f0e] p-5">
              <h3 className="text-[16px] font-medium text-ink">{t}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {SPACES.categories.map((c) => (
            <Link key={c.id} to={`/spaces#${c.id}`} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted hover:border-muted hover:text-ink">
              {c.title}
            </Link>
          ))}
        </div>
      </Section>

      <Section id="keys" n={next()} label="Keys" title="Add once. Nobody sees it.">
        <p className="text-[17px] text-muted">
          Keys live in a local vault. Agents get a placeholder; a proxy on 127.0.0.1 swaps in the value, only for hosts you allow.
        </p>
        <div data-testid="keys-flow" className="mt-8 grid gap-3 font-mono text-[12px] sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-[#141413] p-4 text-muted">agent sees<div className="mt-2 break-all text-ink">lp_sealed_7f3a</div></div>
          <div className="rounded-xl border border-muted bg-[#1a1a19] p-4 text-muted">LogicPacks keys · 127.0.0.1<div className="mt-2 text-ink">swap → value</div></div>
          <div className="rounded-xl border border-line bg-[#141413] p-4 text-muted">server stores<div className="mt-2 text-ink">…***</div></div>
        </div>
      </Section>

      <Section id="sharing" n={next()} label="Sharing" title="Share the key, not the value.">
        <p className="text-[17px] text-muted">Share with an @handle; they accept or reject the invite. Shared keys are used through your machine, never copied.</p>
      </Section>

      <Section id="revoke" n={next()} label="Revoke" title="Cut access at once.">
        <p className="text-[17px] text-muted">Revoke one person, or kill a key: it is deleted and every grant revoked.</p>
      </Section>

      <Section id="compute" n={next()} label="Compute" title="logicpacks machine.">
        <p className="text-[17px] text-ink">{COMPUTE.byo}</p>
        <p className="mt-3 text-[15px] text-muted">
          {COMPUTE.byoNow} One command gives your agent a working machine: {COMPUTE.targets.join(', ')}. {COMPUTE.price} {COMPUTE.training}
        </p>
        <ul data-testid="compute-images" className="mt-6 flex flex-wrap gap-2">
          {COMPUTE.images.filter(imageLive).map((i) => (
            <li key={i.name} className="rounded-full border border-muted px-3 py-1.5 font-mono text-[12px] text-ink">{i.name}</li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-faint">{COMPUTE.facts.join(' · ')}.</p>
      </Section>

      <Section id="install" n={next()} label="Install" title="One line.">
        <div className="space-y-4">
          <div>
            <div className={`${mono} mb-2 text-faint`}>Mac · Linux</div>
            <Cmd text={LP_SH} />
          </div>
          {LIVE.windows && (
            <div>
              <div className={`${mono} mb-2 text-faint`}>Windows</div>
              <Cmd text={LP_PS1} prompt="PS>" />
            </div>
          )}
          {LIVE.windows && (
            <div data-testid="any-os">
              <div className={`${mono} mb-2 text-faint`}>No terminal: ask your agent</div>
              <p className="mb-2 text-[15px] leading-relaxed text-muted">LogicPacks runs on macOS, Linux and Windows. No terminal needed: ask your agent in any agent IDE’s chat (Claude Code, Cursor, Codex, VS Code) to run this and it does the rest.</p>
              <Cmd text={ANY_OS_ADD} />
            </div>
          )}
          <div data-testid="pypi">
            <div className={`${mono} mb-2 text-faint`}>
              Or from <a href={PYPI_URL} className="underline decoration-line underline-offset-2 hover:text-muted">PyPI</a>
            </div>
            <Cmd text={`${PIPX}   # or: ${UVX}`} />
          </div>
          {LIVE.openSourceCli && <p className="text-[14px] text-muted">The CLI and LogicPacks keys are open source.</p>}
        </div>
      </Section>

    </LabShell>
  );
}
