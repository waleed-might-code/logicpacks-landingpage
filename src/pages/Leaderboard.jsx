import { useEffect, useState } from 'react';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { Inline } from './Course';
import { API, BOARD, BYS, HONEST, JOIN, PERIODS, PUSH_LIVE, PUSH_NOT_YET, SENT, TEAM_NOTE, TIERS, VIEWS, fmtTokens } from '../leaderboard';

// /leaderboard: live from the registry (/api/leaderboard proxies https://api.logicpacks.io/v1/leaderboard).
// The prerendered HTML carries the rules and the anti-cheat section; rows load in the browser. Copy in src/leaderboard.js.

const pill = (on) =>
  `${mono} rounded-full border px-3 py-1.5 text-[10px] ${on ? 'border-ink text-ink' : 'border-line text-muted hover:border-muted hover:text-ink'}`;

const BADGE = { verified: 'Verified', linked: 'Linked repo', reported: 'Reported' };

function Tabs({ items, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map(([k, t]) => (
        <button key={k} type="button" aria-pressed={value === k} className={pill(value === k)} onClick={() => onChange(k)}>
          {t}
        </button>
      ))}
    </div>
  );
}

async function report(target) {
  const reason = window.prompt(`Report ${target}: what looks wrong? (A moderator reads it; the action goes in the public audit log.)`);
  if (!reason) return;
  try {
    // text/plain keeps it a simple cross-origin request (no preflight); the registry reads the JSON body.
    const r = await fetch(`${API}/v1/leaderboard/report`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ target, reason }) });
    const d = await r.json().catch(() => ({}));
    window.alert(r.ok ? 'Thanks, reported.' : `Not sent: ${d.error || r.status}`);
  } catch {
    window.alert('Not sent: the registry is not reachable right now.');
  }
}

function Board() {
  const [period, setPeriod] = useState('week');
  const [view, setView] = useState('default');
  const [by, setBy] = useState('person');
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let off = false;
    setErr(false);
    fetch(`/api/leaderboard?period=${period}&by=${by}&view=${view}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => !off && setData(d), () => !off && setErr(true));
    return () => {
      off = true;
    };
  }, [period, view, by]);
  const rows = data?.rows ?? [];
  return (
    <section aria-label="Leaderboard" className="mx-auto max-w-site px-4 pb-14 sm:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
        <Tabs label="Trust view" items={VIEWS} value={view} onChange={setView} />
        <Tabs label="Period" items={PERIODS} value={period} onChange={setPeriod} />
        <Tabs label="Group by" items={BYS} value={by} onChange={setBy} />
      </div>
      {view === 'default' && data?.reference?.length > 0 && (
        <ul data-testid="lb-reference" className="mt-6 space-y-2">
          {data.reference.map((r) => (
            <li key={r.handle} className="rounded-xl border border-line bg-[#141413]/60 px-4 py-3 text-[14px] text-muted">
              <span className={`${mono} mr-2 text-[10px] text-faint`}>Reference, not ranked here</span>
              <span className="text-ink">{r.display || r.handle}</span>: {fmtTokens(r.tokens)} tokens without cache reads ({fmtTokens(r.tokens_with_cache)} with). Our own agents' logs, self-reported, de-duplicated across our machines; ranked on the Reported tab.
            </li>
          ))}
        </ul>
      )}
      <div className="relative mt-6 overflow-x-auto">
        <table data-testid="lb-table" className="w-full border-collapse sm:min-w-[38rem] text-left text-[14px]">
          <thead>
            <tr className={`${mono} border-b border-line text-[10px] text-faint`}>
              <th className="py-2 pr-3 font-normal">#</th>
              <th className="py-2 pr-3 font-normal">{by === 'project' ? 'Project' : 'Person'}</th>
              <th className="py-2 pr-3 text-right font-normal">Tokens<span className="hidden sm:inline">, no cache reads</span></th>
              <th className="hidden py-2 pr-3 text-right font-normal sm:table-cell">With cache reads</th>
              <th className="py-2 pr-3 font-normal">Tier</th>
              <th className="hidden py-2 pr-3 text-right font-normal sm:table-cell">Days</th>
              <th className="py-2 font-normal"><span className="sr-only">Report</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const target = by === 'project' ? `${r.handle}/${r.project?.slug}` : `@${r.handle}`;
              return (
                <tr key={target} className="border-b border-line/60 align-top">
                  <td className="py-3 pr-3 text-faint">{r.rank}</td>
                  <td className="py-3 pr-3">
                    {by === 'project' ? (
                      <>
                        <span className="text-ink">{r.project?.name || r.project?.slug}</span>
                        <span className="block text-[12px] text-muted">
                          @{r.handle}
                          {r.project?.sdg ? <> · <a className="underline decoration-line underline-offset-4" href={`/build#sdg-${r.project.sdg}`}>SDG {r.project.sdg}</a></> : null}
                          {r.project?.repo ? <> · <a className="underline decoration-line underline-offset-4" href={r.project.repo} rel="nofollow ugc">repo</a></> : null}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-ink">{r.official ? r.display || r.handle : `@${r.handle}`}</span>
                        {r.official && <span className={`${mono} ml-2 text-[9px] text-faint`}>Official team · self-reported</span>}
                        {r.github && <span className="block text-[12px] text-muted">GitHub: {r.github}</span>}
                        {r.projects?.length > 0 && (
                          <span className="block text-[12px] text-muted">
                            {r.projects.map((p) => p.name + (p.sdg ? ` (SDG ${p.sdg})` : '')).join(', ')}
                          </span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-ink">{fmtTokens(r.tokens)}</td>
                  <td className="hidden py-3 pr-3 text-right font-mono text-muted sm:table-cell">{fmtTokens(r.tokens_with_cache)}</td>
                  <td className="py-3 pr-3"><span className={`${mono} text-[10px] text-muted`}>{BADGE[r.badge] || r.badge}</span></td>
                  <td className="hidden py-3 pr-3 text-right text-muted sm:table-cell">{r.days}</td>
                  <td className="py-3 text-right">
                    <button type="button" onClick={() => report(target)} className={`${mono} text-[10px] text-faint hover:text-ink`}>
                      Report
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p data-testid="lb-status" className="mt-4 text-[14px] text-muted">
          {err ? 'The registry is not reachable right now. Try again in a minute.' : !data ? 'Loading the board…' : rows.length === 0 ? (view === 'default' ? 'No Linked or Verified entries yet. Self-reported entries are on the Reported tab.' : 'No entries in this view yet.') : `${data.count} ranked. Days ${data.since} to ${data.to}, UTC.`}
        </p>
      </div>
    </section>
  );
}

export default function Leaderboard() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>Leaderboard</Label>
        <h1 style={serif} className="mt-8 max-w-[20ch] text-[40px] leading-[1.02] text-ink sm:text-[64px]">Tokens spent building with AI.</h1>
        <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-ink">{BOARD.lead}</p>
        <p className="mt-3 max-w-[42rem] text-[15px] leading-relaxed text-muted">{BOARD.rankLine} {BOARD.defaultLine}</p>
      </section>
      <Board />
      <section className="mx-auto max-w-site px-4 pb-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-[22px] text-ink">Join</h2>
            {!PUSH_LIVE && <p data-testid="push-not-yet" className="mt-3 text-[15px] leading-relaxed text-muted"><Inline text={PUSH_NOT_YET} /></p>}
            {PUSH_LIVE && <>
            <p className="mt-3 text-[15px] leading-relaxed text-muted"><Inline text={JOIN.intro} /></p>
            <div className="mt-4 space-y-2">{JOIN.cmds.map((c) => <div key={c} data-cmd={c}><Cmd text={c} /></div>)}</div>
            <p className="mt-4 text-[15px] leading-relaxed text-muted"><Inline text={JOIN.after} /></p>
            <div className="mt-4 space-y-2">{JOIN.link.map((c) => <div key={c} data-cmd={c}><Cmd text={c} /></div>)}</div>
            <p className="mt-4 text-[15px] leading-relaxed text-muted"><Inline text={JOIN.linkAfter} /></p>
            </>}
          </div>
          <div>
            <h2 className="text-[22px] text-ink">What a push sends</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted marker:text-faint">
              {SENT.map((s) => <li key={s}><Inline text={s} /></li>)}
            </ul>
            <h2 className="mt-10 text-[22px] text-ink">Trust tiers</h2>
            <dl className="mt-3 space-y-3 text-[15px] leading-relaxed">
              {TIERS.map(([t, d]) => (
                <div key={t}>
                  <dt className="text-ink">{t}</dt>
                  <dd className="text-muted">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <section data-testid="lb-honest" className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <div className="max-w-[46rem]">
          <h2 className="text-[22px] text-ink">{HONEST.title}</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-ink">{HONEST.lead}</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted marker:text-faint">
            {HONEST.checks.map((c) => <li key={c}><Inline text={c} /></li>)}
          </ul>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{TEAM_NOTE}</p>
          <p className="mt-6 text-[14px] text-faint">
            Data: <a className="underline decoration-line underline-offset-4" href="/leaderboard.json">leaderboard.json</a> · <a className="underline decoration-line underline-offset-4" href="/leaderboard.md">leaderboard.md</a> · <a className="underline decoration-line underline-offset-4" href={`${API}/v1/leaderboard/audit`}>audit log</a>
          </p>
        </div>
      </section>
    </LabShell>
  );
}
