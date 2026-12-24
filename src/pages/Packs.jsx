import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { marked } from 'marked';
import LabShell, { More, mono, serif } from '../components/LabShell';
import { FULL, PACKS, LEVEL_TEXT, TABS, fmtCount, installCmd, mcpCmd, rank, usageOf, weekly } from '../packsData';
import FEATURED from '../../content/featured.json';

// "Crazy packs" (packs lead, content/featured.json): shown first; every other pack sits behind "View more" (all rows stay in
// the HTML for agents and search). Rows from the live /api/packs have no featured field: missing means not featured.
const ALL_TABS = [...TABS, { id: 'featured', label: 'Featured', key: 'total', note: FEATURED.rule }];

// /packs: a plain directory in the style of skills.sh. One row per public pack; usage is the registry's real count.

// Live data in the browser: usage (and packs published after this build, e.g. from the GitHub converter).
function useLive() {
  const [usage, setUsage] = useState(PACKS.usage);
  const [extra, setExtra] = useState([]);
  useEffect(() => {
    let off = false;
    fetch('/api/usage').then((r) => (r.ok ? r.json() : null)).then((u) => { if (!off && u?.packs) setUsage(u); }).catch(() => {});
    fetch('/api/packs').then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (off || !d?.packs) return;
      const known = new Set(PACKS.packs.map((p) => p.id));
      setExtra(
        d.packs
          .filter((p) => p.visibility === 'public-approved' && !known.has(`${p.space}/${p.name}`))
          .map((p) => ({ id: `${p.space}/${p.name}`, space: p.space, name: p.name, version: p.version, category: p.category, summary: p.summary || '', level: p.verification || 'L0', env: p.env || [], tools: p.tools || [], routes: p.routes || [], repo: null, repoName: p.space, spec: null, files: null, fresh: true })),
      );
    }).catch(() => {});
    return () => { off = true; };
  }, []);
  return { usage, packs: useMemo(() => [...PACKS.packs, ...extra], [extra]) };
}

function Spark({ u }) {
  const w = weekly(u);
  const max = Math.max(1, ...w);
  return (
    <svg aria-hidden="true" width="64" height="18" viewBox="0 0 64 18" className="shrink-0">
      {w.map((n, i) => <rect key={i} x={i * 8} y={18 - Math.max(1, (n / max) * 18)} width="6" height={Math.max(1, (n / max) * 18)} className={n ? 'fill-[#d9d6cf]' : 'fill-[#2a2a28]'} />)}
    </svg>
  );
}

function CopyCmd({ text, label }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      title={text}
      onClick={(e) => {
        e.preventDefault();
        navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1400); }, () => {});
      }}
      className="lp-copy shrink-0 rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted hover:text-ink"
    >
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

const Level = ({ l }) => (
  <span title={LEVEL_TEXT[l]} className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${l === 'L2' ? 'bg-[#23301f] text-[#b9d8a8]' : 'bg-[#262624] text-muted'}`}>{l}</span>
);

const Uses = ({ u, k }) => {
  const n = u ? (k === 'hot' ? Math.max(0, (u['7d'] || 0) - (u.prev_7d || 0)) : u[k] || 0) : 0;
  return u && u.total ? <span className="font-mono text-[13px] text-ink">{k === 'hot' && n > 0 ? '+' : ''}{fmtCount(n)}</span> : <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">new</span>;
};

export function PacksIndex({ initialTab = 'all' }) {
  const { usage, packs } = useLive();
  const [tab, setTab] = useState(initialTab);
  const [q, setQ] = useState('');
  const [repo, setRepo] = useState('');
  const [all, setAll] = useState(false); // phones show the top 20 until asked (the full list stays in the HTML)
  const repos = useMemo(() => [...new Set(packs.map((p) => p.repoName))].sort(), [packs]);
  const [more, setMore] = useState(false);
  const featured = packs.filter((p) => p.featured === true);
  const ranked = rank(packs, usage, { tab: tab === 'featured' ? 'all' : tab, q, repo });
  const rows = tab === 'featured' ? ranked.filter((p) => p.featured === true) : ranked;
  const key = (ALL_TABS.find((t) => t.id === tab) || TABS[0]).key;
  const open = more || !!q || !!repo || tab !== initialTab || !featured.length;
  const totalUses = Object.values(usage?.packs || {}).reduce((s, u) => s + (u.total || 0), 0);
  if (!packs.length) return <PacksEmpty />;
  return (
    <LabShell>
      <section className="mx-auto w-full max-w-[64rem] px-4 pb-24 pt-28 sm:px-8">
        <h1 style={serif} className="text-[40px] leading-none text-ink sm:text-[64px]">Packs</h1>
        <p className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted sm:mt-4 sm:text-[16px]">
          Everything the next agent or developer needs to work on a codebase safely. {packs.length} public packs in {new Set(packs.map((p) => p.space)).size} spaces, free. Install one with a single command:
        </p>
        <code className="mt-4 inline-block rounded-xl border border-line bg-[#141413] px-4 py-2 font-mono text-[14px] text-ink">$ logicpacks pack use &lt;space/pack&gt;</code>

        {featured.length ? (
          <section aria-labelledby="crazy-title" data-testid="crazy-packs" className="mt-10">
            <h2 id="crazy-title" className="flex items-center gap-2 text-[22px] text-ink sm:text-[26px]"><span aria-hidden="true" className="text-[#efb548]">&#9733;</span>{FEATURED.label}</h2>
            <p className="mt-2 max-w-[44rem] text-[13px] leading-relaxed text-faint">{FEATURED.rule}</p>
            <ul className="mt-5 grid gap-3 md:grid-cols-3">
              {featured.map((p) => (
                <li key={p.id} data-testid="crazy-pack" className="relative flex min-w-0 flex-col rounded-2xl border border-[#efb548]/40 bg-[#141310] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-label="Featured" role="img" className="text-[#efb548]">&#9733;</span>
                      <Link to={`/packs/${p.id}`} className="truncate text-[16px] text-ink after:absolute after:inset-0 after:content-[''] hover:underline">{p.name}</Link>
                    </span>
                    <Level l={p.level} />
                  </div>
                  {p.saves ? <p className="mt-3 text-[15px] leading-snug text-ink"><span className="text-[#efb548]">Saves: </span>{p.saves}</p> : null}
                  {p.insight ? <p className="mt-2 text-[13px] leading-relaxed text-muted">{p.insight}</p> : null}
                  <div className="relative z-10 mt-auto flex items-center gap-2 pt-4">
                    <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-faint">{installCmd(p.id)}</code>
                    <CopyCmd text={installCmd(p.id)} label={`Copy the install command for ${p.name}`} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="lp-packs-bar mt-8 sm:mt-10">
        <div className="flex items-center gap-2 sm:gap-3">
          <input
            type="search"
            aria-label="Search packs"
            placeholder="Search packs..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-line bg-[#141413] px-4 py-2 text-[15px] text-ink placeholder:text-faint focus:border-muted min-h-[44px] focus:outline-none"
          />
          <select aria-label="Filter by repository" value={repo} onChange={(e) => setRepo(e.target.value)} className="max-w-[8.5rem] rounded-xl border border-line bg-[#141413] px-3 py-2 text-[14px] text-muted sm:max-w-[18rem]">
            <option value="">All repositories</option>
            {repos.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div role="tablist" aria-label="Sort" className="mt-4 flex gap-5 border-b border-line text-[14px] sm:mt-6">
          {ALL_TABS.map((t) => (
            <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} title={t.note} onClick={() => setTab(t.id)} className={`-mb-px border-b-2 pb-2 ${tab === t.id ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`}>
              {t.label}{t.id === 'all' && totalUses ? ` (${fmtCount(totalUses)})` : ''}
            </button>
          ))}
        </div>
        </div>

        {!open ? (
          <button type="button" data-testid="packs-more" className="lp-viewmore" onClick={() => setMore(true)}>View more: all {packs.length} packs</button>
        ) : null}
        <ol data-testid="packs-list" className="lp-packs divide-y divide-line" data-open={open ? 'true' : 'false'} data-all={all || q || repo ? 'true' : 'false'}>
          <li aria-hidden="true" className="hidden grid-cols-[2.5rem_1fr_4rem_5rem_4.5rem] gap-3 py-2 text-[11px] text-faint sm:grid">
            <span>#</span><span>Pack</span><span>Level</span><span>8W</span><span className="text-right">Uses</span>
          </li>
          {rows.map((p, i) => (
            <li key={p.id} data-testid="pack-row" className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 py-3 sm:grid-cols-[2.5rem_1fr_4rem_5rem_4.5rem]">
              <span className="font-mono text-[12px] text-faint">{i + 1}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <Link to={`/packs/${p.id}`} className="text-[15px] text-ink hover:underline">{p.name}</Link>
                  {p.repo ? <a href={p.repo} className="truncate text-[12px] text-faint hover:text-muted">{p.repoName}</a> : <span className="text-[12px] text-faint">{p.space}</span>}
                </div>
                <p className="mt-0.5 truncate text-[13px] text-muted" title={p.summary}>{p.summary}</p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="lp-packs__cmd truncate font-mono text-[11px] text-faint">{installCmd(p.id)}</code>
                  <CopyCmd text={installCmd(p.id)} label={`Copy the install command for ${p.name}`} />
                </div>
              </div>
              <span className="hidden sm:block"><Level l={p.level} /></span>
              <span className="hidden sm:block"><Spark u={p.u} /></span>
              <span className="text-right"><span className="mr-2 sm:hidden"><Level l={p.level} /></span><Uses u={p.u} k={key} /></span>
            </li>
          ))}
        </ol>
        {open && !rows.length ? <p className="py-10 text-center text-muted">No pack matches.</p> : null}
        {open && rows.length > 20 && !(all || q || repo) ? (
          <button type="button" className="lp-packs__all" onClick={() => setAll(true)}>Show all {rows.length} packs</button>
        ) : null}
        <p className="mt-8 text-[12px] leading-relaxed text-faint">
          Levels are what the registry reports: L1 executed, L2 its checks passed 3 of 3 runs. Uses: {usage?.rules || 'counted by the registry'}{usage?.since ? `, since ${usage.since}` : ''}. &ldquo;new&rdquo; means no recorded use yet. Machine-readable: <a href="/packs.json" className="underline decoration-line underline-offset-2">packs.json</a>, <a href="/packs.md" className="underline decoration-line underline-offset-2">packs.md</a>.
        </p>
      </section>
    </LabShell>
  );
}

// No public packs (Waleed, 24 Dec 2026: the old packs were archived). One calm block, no empty tables or install lines.
// ?gone=<space/pack>: an old pack address sent here by functions/_middleware.js.
export function PacksEmpty() {
  // read after hydration: the prerendered /packs has no note, so the first client render must not have one either
  const [gone, setGone] = useState(null);
  useEffect(() => { setGone(new URLSearchParams(window.location.search).get('gone')); }, []);
  return (
    <LabShell>
      <section data-testid="packs-empty" className="mx-auto w-full max-w-[44rem] px-4 pb-24 pt-28 sm:px-8">
        <h1 style={serif} className="text-[40px] leading-none text-ink sm:text-[64px]">Packs</h1>
        {gone ? <p className="mt-6 text-[15px] text-muted">The pack <code className="font-mono text-[13px] text-ink">{gone}</code> is no longer listed.</p> : null}
        <p className="mt-6 text-[20px] leading-snug text-ink sm:text-[24px]">Packs are coming back soon.</p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">Meanwhile, your workspaces have a Spaces beta: turn it on in Settings, Beta features.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="https://machines.techrealm.online/" className="rounded-full bg-ink px-5 py-2 text-[14px] text-[#141413]">Open your workspaces</a>
          <Link to="/docs" className="rounded-full border border-line px-5 py-2 text-[14px] text-ink hover:border-muted">Read the docs</Link>
        </div>
      </section>
    </LabShell>
  );
}

function Section({ title, children }) {
  return (
    <section className="mt-10">
      <h2 className={`${mono} text-[10px] text-faint`}>{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

// The README/purpose comes from the pack's own spec/SPEC.md, rendered without its title (shown above).
const specHtml = (md) => marked.parse(String(md).replace(/^# .*\n+/, ''), { async: false });

// Spec and file list: from the prerender on the server, fetched from /packs/<id>.json in the browser.
function useFull(id) {
  const [full, setFull] = useState(FULL[id] ?? null);
  useEffect(() => {
    if (FULL[id]) return undefined;
    let off = false;
    fetch(`/packs/${id}.json`).then((r) => (r.ok ? r.json() : null)).then((d) => { if (!off && d) setFull(d); }).catch(() => {});
    return () => { off = true; };
  }, [id]);
  return full;
}

export function PackPage({ id }) {
  const { usage, packs } = useLive();
  const full = useFull(id);
  const base = packs.find((x) => x.id === id);
  const p = base ? { ...base, ...(full || {}) } : null;
  if (!p) {
    return (
      <LabShell>
        <section className="mx-auto max-w-[48rem] px-4 pb-24 pt-32 sm:px-8">
          <h1 style={serif} className="text-[40px] text-ink">{id}</h1>
          <p className="mt-4 text-muted">{packs.length ? 'Looking this pack up in the registry. If it does not appear, it is not public.' : 'This pack is no longer listed. Packs are coming back soon.'} <Link to="/packs" className="underline">Packs</Link></p>
        </section>
      </LabShell>
    );
  }
  const u = usageOf(usage, p.id);
  const w = weekly(u);
  const code = (p.files || []).filter((f) => f.startsWith('code/'));
  return (
    <LabShell>
      <article data-testid="pack-page" className="mx-auto w-full max-w-[52rem] px-4 pb-24 pt-28 sm:px-8">
        <p className="text-[13px] text-faint"><Link to="/packs" className="hover:text-muted">Packs</Link> / {p.space}</p>
        <h1 style={serif} className="mt-3 break-words text-[40px] leading-[1.05] text-ink sm:text-[56px]">{p.name}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">{p.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-[13px] text-faint">
          <Level l={p.level} /> <span>{LEVEL_TEXT[p.level]}</span>
          {p.version ? <span>v{p.version}</span> : null}
          {p.repo ? <a href={`${p.repo}/tree/main/${p.path}`} className="underline decoration-line underline-offset-2 hover:text-muted">{p.repoName}</a> : null}
        </div>

        <Section title="Install">
          <div className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl border border-line bg-[#141413] px-4 py-2"><code className="min-w-0 flex-1 break-all font-mono text-[13px] text-ink">{installCmd(p.id)}</code><CopyCmd text={installCmd(p.id)} label="Copy the install command" /></div>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-[#141413] px-4 py-2"><code className="min-w-0 flex-1 break-all font-mono text-[13px] text-muted">{mcpCmd(p.id)}</code><CopyCmd text={mcpCmd(p.id)} label="Copy the MCP tool call" /></div>
            <p className="text-[12px] text-faint">The second line is the MCP tool call for the LogicPacks connector (Claude Code, Codex, Claude.ai and others). The first run of a pack someone else wrote asks for your yes.</p>
          </div>
        </Section>

        <Section title="Keys it needs (names only)">
          {p.env?.length ? <ul className="flex flex-wrap gap-2">{p.env.map((e) => <li key={e} className="rounded bg-[#1c1c1a] px-2 py-1 font-mono text-[12px] text-ink">{e}</li>)}</ul> : <p className="text-[14px] text-muted">None.</p>}
        </Section>

        <Section title="Playbooks included">
          <ul className="space-y-1 text-[14px] text-muted">
            <li>Spec: <code className="font-mono text-[12px]">spec/SPEC.md</code> (goal, steps, edge cases, don&rsquo;ts)</li>
            {p.routes?.length ? <li>Routes: {p.routes.map((r) => <code key={r} className="mr-2 font-mono text-[12px] text-ink">{r}</code>)}</li> : null}
            {p.checks != null ? <li>Checks: {p.checks} in <code className="font-mono text-[12px]">outcome/checks.yaml</code></li> : null}
            {code.length ? <li>Code: {code.map((f) => <code key={f} className="mr-2 font-mono text-[12px] text-ink">{f.slice(5)}</code>)}</li> : null}
            {p.tools?.length ? <li>Tools: {p.tools.join(', ')}</li> : null}
          </ul>
        </Section>

        <Section title="Usage, last 8 weeks">
          {u && u.total ? (
            <div className="flex items-end gap-6">
              <svg aria-label={`Weekly uses: ${w.join(', ')}`} width="240" height="60" viewBox="0 0 240 60">
                {w.map((n, i) => { const h = Math.max(2, (n / Math.max(1, ...w)) * 60); return <rect key={i} x={i * 30} y={60 - h} width="24" height={h} className="fill-[#d9d6cf]" />; })}
              </svg>
              <p className="text-[13px] text-muted">{u.total} all time · {u['24h']} in 24h · {u['7d']} in 7 days</p>
            </div>
          ) : (
            <p className="text-[14px] text-muted">New: no recorded use yet.</p>
          )}
        </Section>

        <Section title="Purpose (from spec/SPEC.md)">
          {p.spec ? <More><div data-testid="pack-spec" className="lp-prose text-[15px] leading-relaxed text-muted" dangerouslySetInnerHTML={{ __html: specHtml(p.spec) }} /></More> : <p className="text-[14px] text-muted">{p.summary}</p>}
        </Section>
      </article>
    </LabShell>
  );
}
