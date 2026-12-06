import { useState } from 'react';
import { Link } from 'react-router-dom';
import LabShell, { Copy, Label, mono, serif } from '../components/LabShell';
import { Inline } from './Course';
import { BUILD, FOCUS, REALITIES, SDGS, goalBySlug, goalPath } from '../build';
import NotFound from './NotFound';
import { PUSH_LIVE, SHARE, SHIPPED, SHIPPED_EMPTY } from '../leaderboard';

// /build: what to build, mapped to the UN Sustainable Development Goals (data in src/build.js).
// Each focus goal is a page + markdown twin (/build/<slug>.md, written by scripts/prerender.mjs from this render).

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export function BuildIndex() {
  const [allGoals, setAllGoals] = useState(false);
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>What to build</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{`${BUILD.title}.`}</h1>
        <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-ink"><Inline text={BUILD.lead} /></p>
        <p className="mt-3 max-w-[42rem] text-[15px] leading-relaxed text-muted"><Inline text={BUILD.note} /></p>
        <p className="mt-3 max-w-[42rem] text-[14px] leading-relaxed text-faint">
          The 17 goals are the United Nations' <a href={BUILD.sdgSource} className={linkCls}>Sustainable Development Goals</a>. Each focus goal below has project ideas you can start this weekend.
        </p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-16 sm:px-8">
        {/* Phones: the goals with project ideas first (each card is one big tap target), the rest behind "Show all 17";
            all 17 stay in the HTML. */}
        <ol data-testid="sdgs" data-all={allGoals ? 'true' : 'false'} className="lp-sdgs grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {SDGS.map((g) => (
            <li key={g.n} id={`sdg-${g.n}`} data-focus={g.focus ? 'true' : 'false'} className="relative bg-page p-5">
              <div className={`${mono} flex items-center justify-between text-faint`}>
                <span>Goal {g.n}</span>
                {g.focus && <span className="text-muted">{g.ideas.length} ideas</span>}
              </div>
              <h2 className="mt-3 text-[18px] text-ink">
                {g.focus ? <Link to={goalPath(g)} className="after:absolute after:inset-0 after:content-[''] hover:underline hover:decoration-line hover:underline-offset-4">{g.name}</Link> : g.name}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-muted"><Inline text={g.line} /></p>
              <p className="mt-3 text-[13px]">
                {g.focus && <><Link to={goalPath(g)} className={linkCls}>Project ideas</Link><span className="text-faint"> · </span></>}
                <a href={g.un} className="relative z-10 text-muted underline decoration-line underline-offset-4 hover:text-ink">UN goal {g.n}</a>
              </p>
            </li>
          ))}
        </ol>
        {!allGoals ? (
          <button type="button" className="lp-sdgs__all" onClick={() => setAllGoals(true)}>Show all {SDGS.length} goals</button>
        ) : null}
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <div className="max-w-[42rem] border-l border-muted pl-4 text-[15px] leading-relaxed text-muted">
          New to this? Set up your computer with the <Link to="/install" className={linkCls}>install guides</Link> and take the free <Link to="/learn" className={linkCls}>course</Link>. Building one? Share it below.
        </div>
        <ShareSection />
        <p className="mt-6 text-[13px] text-faint">Ideas and tools checked on {BUILD.checked}. Free tiers change: check each provider's pricing page before you rely on it.</p>
      </section>
    </LabShell>
  );
}

// "Share your AI-for-good" (Waleed 2026-12-06): replaces the public leaderboard; /leaderboard 301s here (#share).
export function ShareSection() {
  return (
    <section id="share" data-testid="share" aria-labelledby="share-title" className="mt-12 max-w-[42rem] scroll-mt-24 border-t border-line pt-8">
      <h2 id="share-title" className="text-[24px] leading-tight text-ink">{SHARE.title}</h2>
      <p className="mt-3 text-[16px] leading-relaxed text-muted">{SHARE.post}</p>
      {PUSH_LIVE && (
        <>
          <p className="mt-3 text-[16px] leading-relaxed text-muted"><Inline text={SHARE.push} /></p>
          <div className="mt-4 space-y-2">
            {SHARE.cmds.map((c) => (
              <div key={c} className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-[#141413] py-3 pl-4 pr-3">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-ink">{c}</code>
                <Copy text={c} />
              </div>
            ))}
          </div>
        </>
      )}
      <h3 className="mt-8 text-[18px] text-ink">Shipped</h3>
      {SHIPPED.length ? (
        <ul data-testid="shipped" className="mt-3 space-y-2 text-[15px] text-muted">
          {SHIPPED.map((p) => <li key={p.repo}><a href={p.repo} className={linkCls}>{p.name}</a> (goal {p.sdg}, checked {p.checked})</li>)}
        </ul>
      ) : (
        <p data-testid="shipped" className="mt-3 text-[15px] leading-relaxed text-muted"><Inline text={SHIPPED_EMPTY} /></p>
      )}
    </section>
  );
}

function Idea({ idea, n }) {
  return (
    <section id={idea.slug} className="mt-14 scroll-mt-24 border-t border-line pt-8">
      <div className={`${mono} text-faint`}>Idea {n}</div>
      <h2 className="mt-3 text-[24px] leading-tight text-ink">{idea.title}</h2>
      {idea.realities?.length > 0 && (
        <p className="mt-3 flex flex-wrap gap-2" aria-label="Realities it is built for">
          {idea.realities.map((r) => (
            <span key={r} className={`${mono} rounded-full border border-line px-2.5 py-1 text-[9px] text-muted`}>{REALITIES[r] || r}</span>
          ))}
        </p>
      )}
      <dl className="mt-5 space-y-4 text-[16px] leading-relaxed">
        <div><dt className="text-ink">The problem</dt><dd className="mt-1 text-muted"><Inline text={idea.problem} /></dd></div>
        <div><dt className="text-ink">Who it helps</dt><dd className="mt-1 text-muted"><Inline text={idea.who} /></dd></div>
        <div><dt className="text-ink">Weekend version</dt><dd className="mt-1 text-muted"><Inline text={idea.mvp} /></dd></div>
        <div>
          <dt className="text-ink">Tools (free tier or local mock)</dt>
          <dd className="mt-1 text-muted">
            <ul className="list-disc space-y-1.5 pl-5 marker:text-faint">{idea.tools.map((t) => <li key={t}><Inline text={t} /></li>)}</ul>
          </dd>
        </div>
        <div>
          <dt className="text-ink">Data</dt>
          <dd className="mt-1 text-muted">
            <ul className="list-disc space-y-1.5 pl-5 marker:text-faint">{idea.data.map((t) => <li key={t}><Inline text={t} /></li>)}</ul>
          </dd>
        </div>
      </dl>
      <div data-starter-prompt="true" className="mt-6 rounded-2xl border border-line bg-[#141413]/60 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className={`${mono} text-faint`}>Starter prompt for your agent</span>
          <Copy text={idea.prompt} />
        </div>
        <pre className="mt-3 whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-ink"><code>{idea.prompt}</code></pre>
      </div>
    </section>
  );
}

export function Goal({ slug }) {
  const g = goalBySlug(slug);
  if (!g) return <NotFound />;
  const i = FOCUS.indexOf(g);
  const prev = FOCUS[i - 1];
  const next = FOCUS[i + 1];
  return (
    <LabShell>
      <article className="mx-auto max-w-[46rem] px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label n={`SDG ${g.n}`}>
          <Link to="/build" className="hover:text-ink">What to build</Link> · {g.ideas.length} ideas
        </Label>
        <h1 style={serif} className="mt-8 text-[36px] leading-[1.05] text-ink sm:text-[52px]">{`Goal ${g.n}: ${g.name}`}</h1>
        <p className="mt-6 text-[19px] leading-relaxed text-ink"><Inline text={g.line} /></p>
        <p className="mt-3 text-[16px] leading-relaxed text-muted"><Inline text={g.why} /></p>
        {g.urdu && (
          <p lang="ur-Latn" className="mt-4 border-l border-line pl-4 text-[15px] italic leading-relaxed text-muted">
            <span className="not-italic text-faint">Roman Urdu: </span>{g.urdu}
          </p>
        )}
        <p className="mt-4 text-[14px] text-muted">Official page: <a href={g.un} className={linkCls}>UN Sustainable Development Goal {g.n}</a></p>
        <nav aria-label="Ideas on this page" className="mt-8">
          <ol className="list-decimal space-y-1 pl-5 text-[15px] text-muted marker:text-faint">
            {g.ideas.map((x) => <li key={x.slug}><a href={`#${x.slug}`} className="hover:text-ink">{x.title}</a></li>)}
          </ol>
        </nav>
        {g.ideas.map((x, k) => <Idea key={x.slug} idea={x} n={k + 1} />)}
        <p className="mt-14 text-[15px] leading-relaxed text-muted">
          {PUSH_LIVE && <>Building one? Post it with #LogicPacks and <Link to="/build#share" className={linkCls}>share your usage</Link>, tagged with goal {g.n}: <code className="rounded bg-[#1a1a19] px-1.5 py-0.5 font-mono text-[0.9em] text-ink">{`logicpacks stats project add "name" --sdg ${g.n}`}</code>. </>}New to agents? Start with the <Link to="/install" className={linkCls}>install guides</Link>.
        </p>
        <nav aria-label="Goals" className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <Link to={goalPath(prev)} className="text-[14px] text-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>Previous<span className="sr-only">: </span></span>
              Goal {prev.n}: {prev.name}
            </Link>
          ) : (
            <Link to="/build" className="text-[14px] text-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>All goals<span className="sr-only">: </span></span>
              What to build
            </Link>
          )}
          {next ? (
            <Link to={goalPath(next)} className="text-[14px] text-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Next<span className="sr-only">: </span></span>
              Goal {next.n}: {next.name}
            </Link>
          ) : (
            <Link to="/build" className="text-[14px] text-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Done<span className="sr-only">: </span></span>
              Back to all goals
            </Link>
          )}
        </nav>
      </article>
    </LabShell>
  );
}
