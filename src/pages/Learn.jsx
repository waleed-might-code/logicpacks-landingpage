import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, Section, Soon, mono, serif } from '../components/LabShell';
import TrustList from '../components/TrustList';
import { CURRENT_VERSION, LINKS, OPEN_SOURCE } from '../site';
import { EVIDENCE, LEVELS, VERIFIED_DEFINITION, verifiedBySource, verifiedCount } from '../stats';
import useStats from '../components/useStats';
import { COMPUTE, EXAMPLE, NO_ONBOARDING, OTHERS_FIT, PACK_BUNDLE, PACK_DEFINITION, REGISTRY_CHECKLIST, SAY, SKILL_MCP_PACK, YOUR_WAY, imageLive } from '../release';
import { COMING, LIVE, LP_PS1, LP_SH, PIPX, PYPI_URL, RELEASE_NAME, SPACES, UVX, VISIBILITY } from '../release';

// /learn: how LogicPacks works, one or two lines per part. Parts not verified live
// (src/release.js LIVE) carry "Coming in this release".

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


const STATUS_ROWS = [
  ['cli', 'lp command line tool'],
  ['keys', 'Keys: vault, proxy, lp run'],
  ['registry', 'Registry, api.logicpacks.io'],
  ['publicSpaces', 'Public spaces'],
  ['sharing', 'Team sharing'],
  ['revoke', 'Revoke and kill'],
  ['handles', '@handles and invites'],
  ['profiles', 'Profile pages at logicpacks.io/@handle'],
  ['review', 'Human review (lp review)'],
  ['preferences', 'Your preferences (ledger, logicpacks me)'],
  ['compute', 'Compute (lp machine)'],
];

export default function Learn() {
  const stats = useStats();
  const verified = verifiedCount(stats);
  const bySource = verifiedBySource(stats);
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <div className="flex flex-wrap items-center gap-4">
          <Label>LogicPacks {RELEASE_NAME}</Label>
          <Soon part="cli" />
        </div>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">
          Give your agent capabilities, not just tools.
        </h1>
        <p className="mt-6 max-w-[36rem] text-[20px] leading-relaxed text-ink">Free to access. Open to everyone. Built for any agent.</p>
        <p data-testid="cost-note" className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted">
          Packs, the registry and the CLI are free. Paid APIs run on your own keys and cost what the provider charges. <Link to="/pricing" className="underline decoration-line underline-offset-4 hover:text-ink">Pricing</Link>
        </p>
        <p data-testid="byo" className="mt-6 max-w-[40rem] border-l border-muted pl-4 text-[16px] leading-relaxed text-ink">{COMPUTE.byo}</p>
      </section>

      <Section id="onboarding" n="01" label="No onboarding" title="One sentence. No sign-up.">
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

      <Section id="fit" n="02" label="Where others fit" title="Many of these can live inside a pack.">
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

      <Section id="gateways" n="03" label="Compared" title="Tool gateways vs LogicPacks.">
        <div data-testid="gateways" className="overflow-x-auto rounded-2xl border border-line">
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
                  <td className="border-l border-line p-4 text-muted">{a}</td>
                  <td className="border-l border-line p-4 text-ink">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="use" n="04" label="How to use it" title="Just say it." aside={<Soon part="handles" />}>
        <ul data-testid="say" className="space-y-3">
          {SAY.map((t) => (
            <li key={t} className="rounded-xl border border-line bg-[#141413] px-5 py-4 font-mono text-[15px] text-ink">“{t}”</li>
          ))}
        </ul>
        <p className="mt-5 text-[14px] text-faint">
          Everyone gets a unique @handle; sharing is an invite they accept or reject. Profile pages at logicpacks.io/@handle are coming. Commands for agents: <Link to="/docs" className="underline decoration-line underline-offset-4 hover:text-muted">docs</Link>.
        </p>
      </Section>

      <Section id="registry" n="05" label="The registry" title="All of it, in one place.">
        <p className="text-[17px] text-muted">No registry combines these at scale. LogicPacks is built to do all seven.</p>
        <ul data-testid="checklist" className="mt-8 divide-y divide-line border-y border-line">
          {REGISTRY_CHECKLIST.map(([k, t]) => (
            <li key={k} className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
              <span className="flex items-baseline gap-3 text-[16px] text-ink">
                <span aria-hidden="true" className={`font-mono text-[13px] ${LIVE[k] ? 'text-ink' : 'text-faint'}`}>{LIVE[k] ? '✓' : '○'}</span>
                {t}
              </span>
              <span className={`${mono} text-[10px] ${LIVE[k] ? 'text-ink' : 'text-faint'}`}>{LIVE[k] ? 'Live' : COMING}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="ecosystem" n="06" label="Ecosystem" title="What we add.">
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

      <Section id="flywheel" n="07" label="Flywheel" title="Every run makes the next one better.">
        <ol data-testid="flywheel" className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {FLYWHEEL.map(([t, flag], i) => (
            <li key={t} className="bg-[#0f0f0e] p-5">
              <div className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}{i === FLYWHEEL.length - 1 ? ' ↺' : ''}</div>
              <div className="mt-3 text-[16px] text-ink">{t}</div>
              {flag && !LIVE[flag] && <Soon part={flag} className="mt-3" />}
            </li>
          ))}
        </ol>
      </Section>

      <Section id="packs" n="08" label="Packs" title="Spec, code, tested outcome.">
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
        <div data-testid="skill-mcp-pack" className="mt-6 overflow-x-auto rounded-2xl border border-line">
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
              {SKILL_MCP_PACK.map(([k, a, b, c, part]) => (
                <tr key={k} className="border-t border-line">
                  <th scope="row" className="p-3.5 font-normal text-muted">{k}</th>
                  <td className="border-l border-line p-3.5 text-muted">{a}</td>
                  <td className="border-l border-line p-3.5 text-muted">{b}</td>
                  <td className="border-l border-line p-3.5 text-ink">
                    {c}
                    {part && !LIVE[part] && <span className="ml-2 text-[12px] text-faint">{COMING}</span>}
                  </td>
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

      <Section id="your-way" n="09" label="Your agent, your way" title="Your agent, your way." aside={<Soon part="preferences" />}>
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

      <Section id="trust" n="10" label="Why trust it" title="TechRealm takes responsibility.">
        <p className="mb-8 max-w-[40rem] text-[17px] leading-relaxed text-muted">Your agent should not follow instructions from a stranger.</p>
        <TrustList compact />
      </Section>

      <Section id="outcomes" n="11" label="Verified outcomes" title={verified != null ? `${verified.toLocaleString('en-US')} verified.` : 'Verified, not listed.'}>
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

      <Section id="spaces" n="12" label="Spaces" title="A repo per domain." aside={<Soon part="registry" />}>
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

      <Section id="keys" n="13" label="Keys" title="Add once. Nobody sees it." aside={<Soon part="keys" />}>
        <p className="text-[17px] text-muted">
          Keys live in a local vault. Agents get a placeholder; a proxy on 127.0.0.1 swaps in the value, only for hosts you allow.
        </p>
        <div data-testid="keys-flow" className="mt-8 grid gap-3 font-mono text-[12px] sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-[#141413] p-4 text-muted">agent sees<div className="mt-2 break-all text-ink">lp_sealed_7f3a</div></div>
          <div className="rounded-xl border border-muted bg-[#1a1a19] p-4 text-muted">keyd · 127.0.0.1<div className="mt-2 text-ink">swap → value</div></div>
          <div className="rounded-xl border border-line bg-[#141413] p-4 text-muted">server stores<div className="mt-2 text-ink">sk-…243</div></div>
        </div>
      </Section>

      <Section id="sharing" n="14" label="Sharing" title="Share the key, not the value." aside={<Soon part="sharing" />}>
        <p className="text-[17px] text-muted">Share with an @handle; they accept or reject the invite. Shared keys are used through your machine, never copied.</p>
      </Section>

      <Section id="revoke" n="15" label="Revoke" title="Cut access at once." aside={<Soon part="revoke" />}>
        <p className="text-[17px] text-muted">Revoke one person, or kill a key: it is deleted and every grant revoked.</p>
      </Section>

      <Section id="compute" n="16" label="Compute" title="logicpacks machine." aside={<Soon part="compute" />}>
        <p className="text-[17px] text-ink">{COMPUTE.byo}</p>
        <p className="mt-3 text-[15px] text-muted">
          {COMPUTE.byoNow} Need more? One command gives your agent a working machine: {COMPUTE.targets.join(', ')}. {COMPUTE.price}
        </p>
        <p data-testid="byo-coming" className="mt-3 text-[13px] text-faint"><span className={`${mono} text-[10px]`}>{COMING}:</span> {COMPUTE.byoComing}</p>
        <ul data-testid="compute-images" className="mt-6 flex flex-wrap gap-2">
          {COMPUTE.images.map((i) => (
            <li key={i.name} className={`rounded-full border px-3 py-1.5 font-mono text-[12px] ${imageLive(i) ? 'border-muted text-ink' : 'border-line text-faint'}`}>
              {i.name}
              {LIVE.compute && !i.ready && <span className="ml-2 text-[10px] uppercase tracking-[0.12em]">{COMING}</span>}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-faint">{COMPUTE.facts.join(' · ')}.</p>
      </Section>

      <Section id="install" n="17" label="Install" title="One line." aside={<Soon part="cli" />}>
        <div className="space-y-4">
          <div>
            <div className={`${mono} mb-2 text-faint`}>Mac · Linux</div>
            <Cmd text={LP_SH} />
          </div>
          <div>
            <div className={`${mono} mb-2 text-faint`}>Windows</div>
            <Cmd text={LP_PS1} prompt="PS>" />
          </div>
          <div data-testid="pypi">
            <div className={`${mono} mb-2 text-faint`}>
              Or from <a href={PYPI_URL} className="underline decoration-line underline-offset-2 hover:text-muted">PyPI</a>
            </div>
            <Cmd text={`${PIPX}   # or: ${UVX}`} />
          </div>
        </div>
      </Section>

      <Section id="status" n="18" label="Status" title="What is live.">
        <dl data-testid="status" className="divide-y divide-line border-y border-line text-[15px]">
          {STATUS_ROWS.map(([k, t]) => (
            <div key={k} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-muted">{t}</dt>
              <dd className={`${mono} text-[10px] ${LIVE[k] ? 'text-ink' : 'text-faint'}`}>{LIVE[k] ? 'Live' : COMING}</dd>
            </div>
          ))}
          <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
            <dt className="text-muted">
              Workspace app {CURRENT_VERSION}, earlier product ({OPEN_SOURCE.license}).{' '}
              <Link to={LINKS.download} className="underline decoration-line underline-offset-4 hover:text-ink">Download</Link>
            </dt>
            <dd className={`${mono} text-[10px] text-ink`}>Available</dd>
          </div>
        </dl>
      </Section>
    </LabShell>
  );
}
