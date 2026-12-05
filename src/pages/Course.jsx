import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { BUNDLE_LINE, COURSE, LESSONS, LESSON_MINUTES, MISSION, MODULES, lessonBySlug, lessonIndex, lessonPath, tokens } from '../course';
import { decodeProgress, encodeProgress, nextLesson, useProgress } from '../courseProgress';
import { LessonFigures, LessonPoster, LessonVideo, TrackTrailer } from '../components/CourseMedia';
import NotFound from './NotFound';

// /learn: the free course (Waleed 2026-12-05). Twelve short lessons in three modules, each a page with a markdown
// twin (/learn/<slug>.md, written by scripts/prerender.mjs from this render). Content lives in src/course.js.
// Course layout (Waleed: "a sidebar and proper modules, Coursera kind of effect"): sidebar with modules and check
// states, a progress bar, Mark as completed with auto-advance, arrow keys. Progress: src/courseProgress.js.
// Everything interactive carries data-md-skip, so the markdown twins stay the lesson text only.

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export function Inline({ text }) {
  return tokens(text).map((p, i) => {
    if (p.t === 'code') return <code key={i} className="break-words rounded bg-[#1a1a19] px-1.5 py-0.5 font-mono text-[0.9em] text-ink">{p.v}</code>;
    if (p.t === 'b') return <strong key={i} className="font-medium text-ink">{p.v}</strong>;
    if (p.t === 'link') {
      return p.href.startsWith('/') && !p.href.includes('/', 1) ? (
        <Link key={i} to={p.href} className={linkCls}>{p.v}</Link>
      ) : (
        <a key={i} href={p.href} className={linkCls}>{p.v}</a>
      );
    }
    return p.v;
  });
}

// A section body: lines starting with "- " become one list; others are paragraphs.
function Body({ lines }) {
  const out = [];
  let list = null;
  lines.forEach((line, i) => {
    if (line.startsWith('- ')) {
      if (!list) out.push((list = { list: [] }));
      list.list.push(line.slice(2));
    } else {
      list = null;
      out.push({ p: line, i });
    }
  });
  return out.map((b, i) =>
    b.list ? (
      <ul key={i} className="mt-4 list-disc space-y-2 pl-5 text-[16px] leading-relaxed text-muted marker:text-faint">
        {b.list.map((x) => <li key={x}><Inline text={x} /></li>)}
      </ul>
    ) : (
      <p key={i} className="mt-4 text-[16px] leading-relaxed text-muted"><Inline text={b.p} /></p>
    ),
  );
}

const num = (i) => String(i + 1).padStart(2, '0');

function Check({ on, size = 18 }) {
  return (
    <span aria-hidden="true" data-on={on ? 'true' : 'false'} className="lp-check inline-flex shrink-0 items-center justify-center rounded-full border" style={{ width: size, height: size }}>
      <svg viewBox="0 0 16 16" width={size * 0.62} height={size * 0.62} fill="none">
        <path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Ring({ value, total, size = 44 }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const pct = total ? value / total : 0;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2c2c2c" strokeWidth="3" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ececea" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} className="lp-ring" />
    </svg>
  );
}

function Sidebar({ current, done, onPick }) {
  return (
    <nav aria-label="Course" data-md-skip="true" className="text-[14px]">
      <Link to={COURSE.path} onClick={onPick} className={`${mono} block text-[10px] text-faint hover:text-ink`}>Free course</Link>
      <p className="mt-2 text-[15px] text-ink">{COURSE.title}</p>
      {MODULES.map((m) => {
        const n = m.lessons.filter((s) => done.includes(s)).length;
        return (
          <div key={m.n} className="mt-7">
            <p className={`${mono} flex items-center justify-between text-[10px] text-faint`}>
              <span>Module {m.n} · {m.title}</span>
              <span>{n}/{m.lessons.length}</span>
            </p>
            <ol className="mt-2 space-y-0.5">
              {m.lessons.map((slug) => {
                const l = lessonBySlug(slug);
                const i = lessonIndex(slug);
                const here = slug === current;
                const ok = done.includes(slug);
                return (
                  <li key={slug}>
                    <Link
                      to={lessonPath(l)}
                      onClick={onPick}
                      aria-current={here ? 'page' : undefined}
                      data-testid="side-lesson"
                      className={`group flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors ${here ? 'bg-[#1e1e1d] text-ink' : 'text-muted hover:bg-[#161615] hover:text-ink'}`}
                    >
                      <span className="mt-[1px]"><Check on={ok} /></span>
                      <span className="min-w-0 flex-1 leading-snug">
                        <span className="font-mono text-[11px] text-faint">{num(i)} </span>
                        {l.title}
                        <span className="block font-mono text-[10px] text-faint">{LESSON_MINUTES} min{ok ? ' · done' : ''}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
      <Link to={`${COURSE.path}#sync`} onClick={onPick} className="mt-8 block text-[12px] text-faint underline decoration-line underline-offset-4 hover:text-ink">
        Save progress across devices
      </Link>
    </nav>
  );
}

function ProgressLine({ done, ready }) {
  const pct = (done.length / LESSONS.length) * 100;
  return (
    <>
      <span data-testid="progress-text" className="font-mono text-[11px] text-muted">{ready ? `${done.length} of ${LESSONS.length} done` : `${LESSONS.length} lessons`}</span>
      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-line">
        <span className="lp-bar block h-full bg-ink" style={{ width: `${pct}%` }} />
      </span>
    </>
  );
}

function CourseLayout({ current, progress, children }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const panel = useRef(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    panel.current?.querySelector('a')?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <LabShell>
      <div className="pt-14">
        <div data-md-skip="true" className="sticky top-14 z-30 border-b border-line bg-[#0f0f0e]/90 backdrop-blur">
          <div className="relative mx-auto flex h-11 max-w-site items-center gap-3 px-4 sm:px-8">
            <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="course-drawer" className={`${mono} rounded-full border border-line px-3 py-1 text-[10px] text-muted hover:text-ink md:hidden`}>
              Lessons
            </button>
            <Link to={COURSE.path} className="hidden text-[13px] text-muted hover:text-ink md:inline">{COURSE.title}</Link>
            <span className="ml-auto" />
            <ProgressLine done={progress.done} ready={progress.ready} />
          </div>
        </div>
        <div className="mx-auto max-w-site px-4 sm:px-8 md:grid md:grid-cols-[16.5rem_minmax(0,1fr)] md:gap-12">
          <aside className="hidden md:block">
            <div className="sticky top-[6.25rem] max-h-[calc(100vh-6.75rem)] overflow-y-auto pb-10 pr-1 pt-8">
              <Sidebar current={current} done={progress.done} />
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
      {open && (
        <div id="course-drawer" data-md-skip="true" className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Lessons">
          <button type="button" aria-label="Close lessons" onClick={() => setOpen(false)} className="lp-fade-in absolute inset-0 bg-black/60" />
          <div ref={panel} className="lp-drawer-in absolute inset-y-0 left-0 w-[86vw] max-w-[21rem] overflow-y-auto border-r border-line bg-[#0f0f0e] px-4 pb-10 pt-5">
            <button type="button" onClick={() => setOpen(false)} className={`${mono} mb-4 rounded-full border border-line px-3 py-1 text-[10px] text-muted hover:text-ink`}>Close</button>
            <Sidebar current={current} done={progress.done} onPick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </LabShell>
  );
}

function CopyButton({ text, label = 'Copy' }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }, () => {})}
      className={`${mono} shrink-0 rounded-full border border-line px-3 py-1.5 text-[10px] text-muted hover:border-muted hover:text-ink`}
    >
      {ok ? 'Copied' : label}
    </button>
  );
}

const SHARE_LINE = `I finished the free LogicPacks course: ${LESSONS.length} short lessons on AI coding agents, skills, MCP, packs and shipping safely. https://logicpacks.io/learn`;

function SyncBox({ progress }) {
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const mine = encodeProgress(progress.done);
  const restore = (e) => {
    e.preventDefault();
    const got = decodeProgress(code);
    if (!got) return setMsg('That code does not look right. It starts with LP1-.');
    const merged = [...new Set([...progress.done, ...got])];
    progress.set(merged);
    setCode('');
    setMsg(`Restored. ${merged.length} of ${LESSONS.length} lessons done on this device.`);
  };
  return (
    <section id="sync" data-md-skip="true" aria-labelledby="sync-title" className="scroll-mt-28 rounded-2xl border border-line p-5 sm:p-6">
      <h2 id="sync-title" className="text-[18px] text-ink">Save progress across devices</h2>
      <p className="mt-2 max-w-[40rem] text-[14px] leading-relaxed text-muted">
        Your progress is saved in this browser, with no account. To carry it to another device, copy your progress code and paste it there. It only lists the lessons you finished; nothing is sent to us.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <code data-testid="progress-code" className="rounded-lg border border-line bg-[#141413] px-3 py-2 font-mono text-[14px] text-ink">{progress.ready ? mine : 'LP1-0'}</code>
        <CopyButton text={mine} label="Copy code" />
      </div>
      <form onSubmit={restore} className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="progress-code-in" className="sr-only">Progress code from another device</label>
        <input id="progress-code-in" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste a code, e.g. LP1-F" autoComplete="off" spellCheck="false" className="w-full max-w-[16rem] rounded-lg border border-line bg-[#141413] px-3 py-2 font-mono text-[14px] text-ink placeholder:text-faint focus:border-muted focus:outline-none" />
        <button type="submit" className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-[#0f0f0e] hover:bg-white">Restore</button>
      </form>
      <p aria-live="polite" className="mt-2 min-h-[18px] text-[13px] text-muted">{msg}</p>
    </section>
  );
}

export function CourseIndex() {
  const progress = useProgress();
  const { done, ready } = progress;
  const resume = nextLesson(done);
  const complete = ready && done.length === LESSONS.length;
  return (
    <CourseLayout current={null} progress={progress}>
      <section className="lp-lesson-in pb-10 pt-10 md:pt-14">
        <Label>Free course</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[64px]">{`${COURSE.title}.`}</h1>
        <p className="mt-6 max-w-[40rem] text-[18px] leading-relaxed text-ink">{COURSE.lead}</p>
        <p data-testid="course-free" className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted">{COURSE.free}</p>
        <p data-testid="course-templates" className="mt-2 max-w-[40rem] text-[15px] leading-relaxed text-muted">Want a real app to practice on? <a href="/templates" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">Start from a template</a>: each one runs with one command, no keys.</p>
        <div data-md-skip="true" className="mt-7 flex flex-wrap items-center gap-3">
          {complete ? (
            <div data-testid="course-complete" className="w-full max-w-[40rem] rounded-2xl border border-ink/40 p-5">
              <p className="text-[20px] text-ink">Course complete 🎉</p>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">You finished all {LESSONS.length} lessons. Share it if you like:</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <p className="min-w-0 flex-1 text-[14px] text-ink">{SHARE_LINE}</p>
                <CopyButton text={SHARE_LINE} />
              </div>
            </div>
          ) : (
            <>
              <Link data-testid="continue" to={lessonPath(resume ?? LESSONS[0])} className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-[#0f0f0e] transition-colors hover:bg-white">
                {ready && done.length ? 'Continue where you left off' : 'Start the course'} <span aria-hidden="true" className="ml-2">→</span>
              </Link>
              {ready && done.length > 0 && resume && <span className="text-[13px] text-muted">Next up: {num(lessonIndex(resume.slug))} {resume.title}</span>}
            </>
          )}
        </div>
        <TrackTrailer track="agents" />
      </section>
      <section data-testid="lessons" className="grid gap-4 pb-12 lg:grid-cols-3">
        {MODULES.map((m) => {
          const n = m.lessons.filter((s) => done.includes(s)).length;
          return (
            <div key={m.n} data-testid="module" className="flex flex-col rounded-2xl border border-line bg-[#121211] p-5">
              <div className="flex items-center gap-4">
                <span data-md-skip="true" className="relative inline-flex">
                  <Ring value={n} total={m.lessons.length} />
                  <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] text-ink">{n}/{m.lessons.length}</span>
                </span>
                <h2 className="leading-tight">
                  <span className={`${mono} block text-[10px] text-faint`}>Module {m.n}</span>
                  <span className="text-[18px] text-ink">{m.title}</span>
                </h2>
              </div>
              <ol start={lessonIndex(m.lessons[0]) + 1} className="mt-4 divide-y divide-line border-t border-line">
                {m.lessons.map((slug) => {
                  const l = lessonBySlug(slug);
                  return (
                    <li key={slug}>
                      <Link to={lessonPath(l)} className="group flex gap-3 py-3">
                        <span data-md-skip="true" className="mt-0.5"><Check on={done.includes(slug)} /></span>
                        <LessonPoster slug={slug} track="agents" className="mt-0.5 hidden w-24 shrink-0 rounded-md sm:block" />
                        <span className="min-w-0">
                          <span className="block text-[15px] leading-snug text-ink group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
                            <span className="font-mono text-[11px] text-faint">{num(lessonIndex(slug))} </span>{l.title}
                          </span>
                          <span className="mt-1 block text-[13px] leading-relaxed text-muted">{tokens(l.lead).map((p) => p.v).join('')}</span>
                          <span className={`${mono} mt-1 block text-[10px] text-faint`}>{LESSON_MINUTES} min</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </section>
      <div className="pb-12"><SyncBox progress={progress} /></div>
      <section className="pb-24">
        <div className="max-w-[40rem] border-l border-muted pl-4">
          <h2 className="text-[18px] text-ink">{MISSION.title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{MISSION.lead} {BUNDLE_LINE} <Link to="/about" className={linkCls}>About LogicPacks</Link></p>
        </div>
        <ul data-testid="course-more" className="mt-8 max-w-[40rem] space-y-2 text-[15px] leading-relaxed text-muted">
          <li><Link to="/install" className={linkCls}>Install guides</Link>: set up git, Python + uv, Node, VS Code, an AI agent and LogicPacks, step by step for Windows, macOS and Linux.</li>
          <li><Link to="/build" className={linkCls}>What to build</Link>: project ideas mapped to the UN Sustainable Development Goals, each with a weekend version and a starter prompt.</li>
          <li><Link to="/leaderboard" className={linkCls}>Leaderboard</Link>: tokens people spend building with AI, pushed from their own agent logs.</li>
        </ul>
        <p className="mt-8 max-w-[40rem] text-[14px] leading-relaxed text-faint">
          Want the product details instead? <Link to="/how-it-works" className={linkCls}>How LogicPacks works</Link>, <Link to="/for-everyone" className={linkCls}>what happens when you say it</Link> and the <Link to="/docs" className={linkCls}>docs</Link>.
        </p>
      </section>
    </CourseLayout>
  );
}

export function Lesson({ slug }) {
  const i = lessonIndex(slug);
  if (i < 0) return <NotFound />;
  const l = LESSONS[i];
  const prev = LESSONS[i - 1];
  const next = LESSONS[i + 1];
  return <LessonBody key={slug} i={i} l={l} prev={prev} next={next} />;
}

function LessonBody({ i, l, prev, next }) {
  const progress = useProgress();
  const navigate = useNavigate();
  const ok = progress.isDone(l.slug);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Arrow keys move between lessons (not while typing or with a modifier held).
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === 'ArrowLeft' && prev) navigate(lessonPath(prev));
      else if (e.key === 'ArrowRight') navigate(next ? lessonPath(next) : COURSE.path);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next, navigate]);
  const mark = () => {
    const on = progress.toggle(l.slug);
    clearTimeout(timer.current);
    if (on) timer.current = setTimeout(() => navigate(next ? lessonPath(next) : COURSE.path), 700);
  };
  return (
    <CourseLayout current={l.slug} progress={progress}>
      <article className="lp-lesson-in max-w-[46rem] pb-24 pt-10 md:pt-14">
        <Label n={String(i + 1).padStart(2, '0')}>
          <Link to={COURSE.path} className="hover:text-ink">Free course</Link> · Lesson {i + 1} of {LESSONS.length} · 5 min
        </Label>
        <h1 style={serif} className="mt-8 text-[36px] leading-[1.05] text-ink sm:text-[52px]">{l.title}</h1>
        <p className="mt-6 text-[19px] leading-relaxed text-ink"><Inline text={l.lead} /></p>
        <p data-testid="urdu" lang="ur-Latn" className="mt-4 border-l border-line pl-4 text-[15px] italic leading-relaxed text-muted">
          <span className="not-italic text-faint">Roman Urdu: </span>{l.urdu}
        </p>
        <LessonVideo slug={l.slug} track="agents" />
        {l.sections.map(([h, lines], k) => (
          <section key={h} className="mt-12">
            <h2 className="text-[22px] text-ink">{h}</h2>
            <Body lines={lines} />
            <LessonFigures slug={l.slug} track="agents" after={k} />
          </section>
        ))}
        <section data-testid="try-it" aria-labelledby="try-it" className="mt-14 rounded-2xl border border-line bg-[#141413]/60 p-5 sm:p-6">
          <h2 id="try-it" className="text-[20px] text-ink">Try it</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted"><Inline text={l.tryIt.intro} /></p>
          <div className="mt-4 space-y-2">
            {l.tryIt.cmds.map((c) => (
              <div key={c} data-cmd={c}>
                <Cmd text={c} />
              </div>
            ))}
          </div>
          {l.tryIt.after && <p className="mt-4 text-[15px] leading-relaxed text-muted"><Inline text={l.tryIt.after} /></p>}
        </section>
        <LessonFigures slug={l.slug} track="agents" after="try" />
        {l.more && (
          <p className="mt-8 text-[15px] text-muted">
            More:{' '}
            {l.more.map(([t, href], k) => (
              <span key={href}>
                {k > 0 && ' · '}
                <Link to={href} className={linkCls}>{t}</Link>
              </span>
            ))}
          </p>
        )}
        <div data-md-skip="true" className="mt-14 flex flex-col items-start gap-3 border-t border-line pt-8 sm:flex-row sm:items-center">
          <button
            type="button"
            data-testid="complete"
            aria-pressed={ok}
            onClick={mark}
            className={`inline-flex h-12 items-center gap-3 rounded-full px-6 text-[15px] font-medium transition-colors ${ok ? 'border border-ink/40 text-ink hover:border-ink' : 'bg-ink text-[#0f0f0e] hover:bg-white'}`}
          >
            <Check on={ok} size={22} />
            {ok ? 'Completed' : 'Mark as completed'}
          </button>
          <span className="text-[13px] text-faint">{ok ? (next ? 'Saved. Moving to the next lesson.' : 'Saved.') : 'Saved in this browser. Use ← and → to move between lessons.'}</span>
        </div>
        <nav aria-label="Lessons" className="mt-8 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <Link to={lessonPath(prev)} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>Previous<span className="sr-only">: </span></span>
              {prev.title}
            </Link>
          ) : (
            <Link to={COURSE.path} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>Course<span className="sr-only">: </span></span>
              All lessons
            </Link>
          )}
          {next ? (
            <Link to={lessonPath(next)} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Next<span className="sr-only">: </span></span>
              {next.title}
            </Link>
          ) : (
            <Link to={COURSE.path} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Done<span className="sr-only">: </span></span>
              Back to all lessons
            </Link>
          )}
        </nav>
      </article>
    </CourseLayout>
  );
}
