import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { BUNDLE_LINE, COURSE, LESSON_MINUTES, MISSION, tokens } from '../course';
import { decodeAll, encodeAll, nextLesson, useProgress } from '../courseProgress';
import { TRACKS, trackLessonPath, visibleTracks } from '../tracks';
import { ETHICS, MACHINES, embedUrl, labCheckCmd, launchUrl, machineName, newMachineCmd, sshCmd, webSignInCmd } from '../courseMachines';
import { FRONT } from '../machines';
import { LessonFigures, LessonPoster, LessonVideo, TrackTrailer } from '../components/CourseMedia';
import NotFound from './NotFound';

// /learn: the free course (Waleed 2026-12-05). Twelve short lessons in three modules, each a page with a markdown
// twin (/learn/<slug>.md, written by scripts/prerender.mjs from this render). Content lives in src/course.js.
// Course layout (Waleed: "a sidebar and proper modules, Coursera kind of effect"): sidebar with modules and check
// states, a progress bar, Mark as completed with auto-advance, arrow keys. Progress: src/courseProgress.js.
// Everything interactive carries data-md-skip, so the markdown twins stay the lesson text only.
// Tracks (src/tracks.js): /learn is the catalog plus Track 1; other tracks live at /learn/<track>[/<slug>], with
// lab lessons (goal, why, steps, a machine, Check my work, an ethics line). Progress is per track.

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
const idx = (track, slug) => track.lessons.findIndex((l) => l.slug === slug);
const bySlug = (track, slug) => track.lessons.find((l) => l.slug === slug);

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

function Sidebar({ track, current, done, onPick }) {
  const others = visibleTracks().filter((t) => t.id !== track.id);
  return (
    <nav aria-label="Course" data-md-skip="true" className="text-[14px]">
      <Link to={COURSE.path} onClick={onPick} className={`${mono} block text-[10px] text-faint hover:text-ink`}>Free course</Link>
      <Link to={track.path} onClick={onPick} className="mt-2 block text-[15px] text-ink hover:underline hover:decoration-line hover:underline-offset-4">{track.id === 'agents' ? COURSE.title : track.title}</Link>
      {track.modules.map((m) => {
        const n = m.lessons.filter((s) => done.includes(s)).length;
        return (
          <div key={m.n} className="mt-7">
            <p className={`${mono} flex items-center justify-between gap-2 text-[10px] text-faint`}>
              <span>Module {m.n} · {m.title}</span>
              <span>{n}/{m.lessons.length}</span>
            </p>
            <ol className="mt-2 space-y-0.5">
              {m.lessons.map((slug) => {
                const l = bySlug(track, slug);
                const here = slug === current;
                const ok = done.includes(slug);
                return (
                  <li key={slug}>
                    <Link
                      to={trackLessonPath(track, l)}
                      onClick={onPick}
                      aria-current={here ? 'page' : undefined}
                      data-testid="side-lesson"
                      className={`group flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors ${here ? 'bg-[#1e1e1d] text-ink' : 'text-muted hover:bg-[#161615] hover:text-ink'}`}
                    >
                      <span className="mt-[1px]"><Check on={ok} /></span>
                      <span className="min-w-0 flex-1 leading-snug">
                        <span className="font-mono text-[11px] text-faint">{num(idx(track, slug))} </span>
                        {l.title}
                        <span className="block font-mono text-[10px] text-faint">{l.lab ? 'lab' : `${LESSON_MINUTES} min`}{ok ? ' · done' : ''}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
      {others.length > 0 && (
        <div className="mt-8">
          <p className={`${mono} text-[10px] text-faint`}>Other tracks</p>
          {others.map((t) => (
            <Link key={t.id} to={t.path} onClick={onPick} className="mt-2 block text-[13px] text-muted hover:text-ink">{t.title}</Link>
          ))}
        </div>
      )}
      <Link to={`${COURSE.path}#sync`} onClick={onPick} className="mt-8 block text-[12px] text-faint underline decoration-line underline-offset-4 hover:text-ink">
        Save progress across devices
      </Link>
    </nav>
  );
}

function ProgressLine({ track, done, ready }) {
  const pct = (done.length / track.lessons.length) * 100;
  return (
    <>
      <span data-testid="progress-text" className="font-mono text-[11px] text-muted">{ready ? `${done.length} of ${track.lessons.length} done` : `${track.lessons.length} lessons`}</span>
      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-line">
        <span className="lp-bar block h-full bg-ink" style={{ width: `${pct}%` }} />
      </span>
    </>
  );
}

function CourseLayout({ track, current, progress, children }) {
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
            <Link to={track.path} className="hidden text-[13px] text-muted hover:text-ink md:inline">{track.id === 'agents' ? COURSE.title : track.title}</Link>
            <span className="ml-auto" />
            <ProgressLine track={track} done={progress.done} ready={progress.ready} />
          </div>
        </div>
        <div className="mx-auto max-w-site px-4 sm:px-8 md:grid md:grid-cols-[16.5rem_minmax(0,1fr)] md:gap-12">
          <aside className="hidden md:block">
            <div className="sticky top-[6.25rem] max-h-[calc(100vh-6.75rem)] overflow-y-auto pb-10 pr-1 pt-8">
              <Sidebar track={track} current={current} done={progress.done} />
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
            <Sidebar track={track} current={current} done={progress.done} onPick={() => setOpen(false)} />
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

const shareLine = (track) =>
  track.id === 'agents'
    ? `I finished the free LogicPacks course: ${track.lessons.length} short lessons on AI coding agents, skills, MCP, packs and shipping safely. https://logicpacks.io/learn`
    : `I finished the free LogicPacks track "${track.title}": ${track.lessons.length} hands-on lessons. https://logicpacks.io${track.path}`;

function SyncBox({ progress }) {
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const mine = encodeAll(progress.all);
  const restore = (e) => {
    e.preventDefault();
    const got = decodeAll(code);
    if (!got) return setMsg('That code does not look right. It starts with LP2- (or LP1-).');
    let total = 0;
    for (const [id, slugs] of Object.entries(got)) {
      const merged = [...new Set([...(progress.all[id] ?? []), ...slugs])];
      total += progress.set(merged, id).length;
    }
    setCode('');
    setMsg(`Restored. ${total} lessons done on this device.`);
  };
  return (
    <section id="sync" data-md-skip="true" aria-labelledby="sync-title" className="scroll-mt-28 rounded-2xl border border-line p-5 sm:p-6">
      <h2 id="sync-title" className="text-[18px] text-ink">Save progress across devices</h2>
      <p className="mt-2 max-w-[40rem] text-[14px] leading-relaxed text-muted">
        Your progress is saved in this browser, with no account. To carry it to another device, copy your progress code and paste it there. It covers every track and only lists the lessons you finished; nothing is sent to us.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <code data-testid="progress-code" className="rounded-lg border border-line bg-[#141413] px-3 py-2 font-mono text-[14px] text-ink">{progress.ready ? mine : 'LP2-0'}</code>
        <CopyButton text={mine} label="Copy code" />
      </div>
      <form onSubmit={restore} className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="progress-code-in" className="sr-only">Progress code from another device</label>
        <input id="progress-code-in" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste a code, e.g. LP2-AF" autoComplete="off" spellCheck="false" className="w-full max-w-[16rem] rounded-lg border border-line bg-[#141413] px-3 py-2 font-mono text-[14px] text-ink placeholder:text-faint focus:border-muted focus:outline-none" />
        <button type="submit" className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-[#0f0f0e] hover:bg-white">Restore</button>
      </form>
      <p aria-live="polite" className="mt-2 min-h-[18px] text-[13px] text-muted">{msg}</p>
    </section>
  );
}

function ResumeOrDone({ track, progress }) {
  const { done, ready } = progress;
  const resume = nextLesson(track, done);
  if (ready && done.length === track.lessons.length) {
    const line = shareLine(track);
    return (
      <div data-testid="course-complete" className="w-full max-w-[40rem] rounded-2xl border border-ink/40 p-5">
        <p className="text-[20px] text-ink">{track.id === 'agents' ? 'Course complete' : 'Track complete'} 🎉</p>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">You finished all {track.lessons.length} lessons. Share it if you like:</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="min-w-0 flex-1 text-[14px] text-ink">{line}</p>
          <CopyButton text={line} />
        </div>
      </div>
    );
  }
  return (
    <>
      <Link data-testid="continue" to={trackLessonPath(track, resume ?? track.lessons[0])} className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-[#0f0f0e] transition-colors hover:bg-white">
        {ready && done.length ? 'Continue where you left off' : track.id === 'agents' ? 'Start the course' : 'Start the track'} <span aria-hidden="true" className="ml-2">→</span>
      </Link>
      {ready && done.length > 0 && resume && <span className="text-[13px] text-muted">Next up: {num(idx(track, resume.slug))} {resume.title}</span>}
    </>
  );
}

function Modules({ track, done }) {
  const cols = track.modules.length >= 3 ? 'lg:grid-cols-3' : track.modules.length === 2 ? 'lg:grid-cols-2' : '';
  return (
    <section data-testid="lessons" className={`grid gap-4 pb-12 ${cols}`}>
      {track.modules.map((m) => {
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
            <ol start={idx(track, m.lessons[0]) + 1} className="mt-4 divide-y divide-line border-t border-line">
              {m.lessons.map((slug) => {
                const l = bySlug(track, slug);
                return (
                  <li key={slug}>
                    <Link to={trackLessonPath(track, l)} className="group flex gap-3 py-3">
                      <span data-md-skip="true" className="mt-0.5"><Check on={done.includes(slug)} /></span>
                      <LessonPoster slug={slug} track={track.id} className="mt-0.5 hidden w-32 shrink-0 rounded-md sm:block" />
                      <span className="min-w-0">
                        <span className="block text-[15px] leading-snug text-ink group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
                          <span className="font-mono text-[11px] text-faint">{num(idx(track, slug))} </span>{l.title}
                        </span>
                        <span className="mt-1 block text-[13px] leading-relaxed text-muted">{tokens(l.lead).map((p) => p.v).join('')}</span>
                        <span className={`${mono} mt-1 block text-[10px] text-faint`}>{l.lab ? `Lab · ${l.lab.image} machine` : `${LESSON_MINUTES} min`}</span>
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
  );
}

// The catalog of tracks (only visible tracks; production shows Track 1 alone until Machines are live).
function Catalog({ all, ready }) {
  const tracks = visibleTracks();
  if (tracks.length < 2) return null;
  return (
    <section aria-labelledby="tracks-title" className="pb-12">
      <h2 id="tracks-title" className={`${mono} text-[10px] text-faint`}>Tracks</h2>
      <ul data-testid="tracks" className="mt-3 grid gap-4 lg:grid-cols-3">
        {tracks.map((t, i) => {
          const n = (all[t.id] ?? []).length;
          return (
            <li key={t.id}>
              <Link to={t.path} className="group flex h-full flex-col rounded-2xl border border-line bg-[#121211] p-5 transition-colors hover:border-muted">
                <span className={`${mono} text-[10px] text-faint`}>Track {i + 1}{t.live ? '' : ' · preview'}</span>
                <span className="mt-2 text-[18px] leading-snug text-ink">{t.title}</span>
                <span className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{t.lead}</span>
                <span data-md-skip="true" className="mt-4 flex items-center gap-3">
                  <Ring value={ready ? n : 0} total={t.lessons.length} size={30} />
                  <span className="font-mono text-[11px] text-muted">{ready ? `${n} of ${t.lessons.length} done` : `${t.lessons.length} lessons`}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CourseIndex() {
  const track = TRACKS[0];
  const progress = useProgress(track.id);
  return (
    <CourseLayout track={track} current={null} progress={progress}>
      <section className="lp-lesson-in pb-10 pt-10 md:pt-14">
        <Label>Free course</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[64px]">{`${COURSE.title}.`}</h1>
        <p className="mt-6 max-w-[40rem] text-[18px] leading-relaxed text-ink">{COURSE.lead}</p>
        <p data-testid="course-free" className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted">{COURSE.free}</p>
        <p data-testid="course-templates" className="mt-2 max-w-[40rem] text-[15px] leading-relaxed text-muted">Want a real app to practice on? <a href="/templates" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">Start from a template</a>: each one runs with one command, no keys.</p>
        <div data-md-skip="true" className="mt-7 flex flex-wrap items-center gap-3">
          <ResumeOrDone track={track} progress={progress} />
        </div>
        <TrackTrailer track={track.id} />
      </section>
      <Catalog all={progress.all} ready={progress.ready} />
      <Modules track={track} done={progress.done} />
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

export function TrackIndex({ track }) {
  const progress = useProgress(track.id);
  return (
    <CourseLayout track={track} current={null} progress={progress}>
      <section className="lp-lesson-in pb-10 pt-10 md:pt-14">
        <Label>
          <Link to={COURSE.path} className="hover:text-ink">Free course</Link> · Track {TRACKS.indexOf(track) + 1}
        </Label>
        <h1 style={serif} className="mt-8 max-w-[20ch] text-[40px] leading-[1.02] text-ink sm:text-[60px]">{`${track.title}.`}</h1>
        <p className="mt-6 max-w-[40rem] text-[18px] leading-relaxed text-ink">{track.lead}</p>
        <p className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted">Free. Each lab runs on a LogicPacks machine that is yours: it keeps your files between sessions.</p>
        {track.id === 'cyber' && <p data-testid="ethics" className="mt-4 max-w-[40rem] border-l border-muted pl-4 text-[14px] leading-relaxed text-ink">{ETHICS}</p>}
        <div data-md-skip="true" className="mt-7 flex flex-wrap items-center gap-3">
          <ResumeOrDone track={track} progress={progress} />
        </div>
        <TrackTrailer track={track.id} />
      </section>
      <Modules track={track} done={progress.done} />
      <div className="pb-24"><SyncBox progress={progress} /></div>
    </CourseLayout>
  );
}

// The machine for a lab: the embedded terminal (loads on click; same machine as over ssh) and the ssh commands.
function MachineBox({ lab }) {
  const [open, setOpen] = useState(false);
  return (
    <section data-testid="machine" aria-labelledby="machine-title" className="mt-12 overflow-hidden rounded-2xl border border-line bg-[#0b0b0a]">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
        <span aria-hidden="true" className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" /><span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" /><span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" /></span>
        <h2 id="machine-title" className="font-mono text-[12px] text-muted">Your machine · {machineName(lab.image)} · lab {lab.id}</h2>
      </div>
      {MACHINES.embedLive && (
        <div data-md-skip="true" className="border-b border-line">
          {open ? (
            <iframe title={`Your ${lab.image} machine`} src={embedUrl(lab.image, lab.id)} className="block h-[520px] w-full bg-black" allow="clipboard-read; clipboard-write" />
          ) : (
            <div className="flex flex-col items-start gap-3 p-4 sm:p-5">
              <button type="button" data-testid="open-machine" onClick={() => setOpen(true)} className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-[#0f0f0e] hover:bg-white">
                Open my machine here
              </button>
              <p className="text-[13px] leading-relaxed text-faint">A terminal on your own {lab.image} machine, right in this page. It keeps your files between lessons.</p>
            </div>
          )}
        </div>
      )}
      <div className="p-4 sm:p-5">
        {!MACHINES.live && <p data-testid="machines-soon" className="mb-3 text-[14px] text-ink">This track is a preview.</p>}
        <p className="text-[14px] leading-relaxed text-muted">First time? Connect once from any terminal (Mac, Linux and Windows 10+ all have ssh). Your ssh key is your login:</p>
        <div className="mt-3" data-cmd={FRONT}><Cmd text={FRONT} /></div>
        {MACHINES.embedLive && (
          <>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">To use the terminal in this page, sign this browser in: run this and open the link it prints.</p>
            <div className="mt-3" data-cmd={webSignInCmd}><Cmd text={webSignInCmd} /></div>
          </>
        )}
        <p className="mt-3 text-[14px] leading-relaxed text-muted">Or work over ssh. Make the course machine once, then come back to it any time:</p>
        <div className="mt-3 space-y-2">
          <div data-cmd={newMachineCmd(lab.image)}><Cmd text={newMachineCmd(lab.image)} /></div>
          <div data-cmd={sshCmd(lab.image)}><Cmd text={sshCmd(lab.image)} /></div>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-faint">
          {MACHINES.launcherLive && <>All your machines in the browser: <a href={launchUrl()} className={linkCls}>{launchUrl().replace('https://', '')}</a>. </>}
          A guest key gets one machine, and your first connect makes one: to swap it for the course machine, run <code className="font-mono text-[12px] text-muted">ssh -p 2200 m.logicpacks.io ls</code>, then <code className="font-mono text-[12px] text-muted">rm</code> it (or link a free account for up to 3). How machines work, credits and terms: <Link to="/machines" className={linkCls}>logicpacks.io/machines</Link>
        </p>
      </div>
    </section>
  );
}

function CheckWork({ lab }) {
  const [shown, setShown] = useState(false);
  const cmd = labCheckCmd(lab.id, lab.image);
  return (
    <section aria-labelledby="check-title" className="mt-8 rounded-2xl border border-line p-5">
      <h2 id="check-title" className="text-[18px] text-ink">Check my work</h2>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">Run this in your machine. It checks your work and prints PASS, or FAIL with a hint about what is missing.</p>
      <div className="mt-3" data-cmd={cmd}><Cmd text={cmd} /></div>
      <div data-md-skip="true" className="mt-3">
        <button type="button" data-testid="check-work" onClick={() => { navigator.clipboard?.writeText(cmd).catch(() => {}); setShown(true); }} className="rounded-full border border-line px-4 py-2 text-[13px] text-ink hover:border-muted">
          Check my work
        </button>
        <p aria-live="polite" className="mt-2 min-h-[18px] text-[13px] text-muted">{shown ? 'Copied. Paste it into your machine; when it passes, mark this lesson as completed.' : ''}</p>
      </div>
    </section>
  );
}

export function Lesson({ slug, track = TRACKS[0] }) {
  const i = idx(track, slug);
  if (i < 0) return <NotFound />;
  return <LessonBody key={`${track.id}/${slug}`} track={track} i={i} />;
}

function LessonBody({ track, i }) {
  const l = track.lessons[i];
  const prev = track.lessons[i - 1];
  const next = track.lessons[i + 1];
  const progress = useProgress(track.id);
  const navigate = useNavigate();
  const ok = progress.isDone(l.slug);
  const timer = useRef(null);
  const path = (x) => trackLessonPath(track, x);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Arrow keys move between lessons (not while typing or with a modifier held).
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === 'ArrowLeft' && prev) navigate(path(prev));
      else if (e.key === 'ArrowRight') navigate(next ? path(next) : track.path);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next, navigate]);
  const mark = () => {
    const on = progress.toggle(l.slug);
    clearTimeout(timer.current);
    if (on) timer.current = setTimeout(() => navigate(next ? path(next) : track.path), 700);
  };
  const back = track.id === 'agents' ? COURSE.path : track.path;
  return (
    <CourseLayout track={track} current={l.slug} progress={progress}>
      <article className="lp-lesson-in max-w-[46rem] pb-24 pt-10 md:pt-14">
        <Label n={num(i)}>
          <Link to={back} className="hover:text-ink">{track.id === 'agents' ? 'Free course' : track.title}</Link> · Lesson {i + 1} of {track.lessons.length} · {l.lab ? 'lab' : `${LESSON_MINUTES} min`}
        </Label>
        <h1 style={serif} className="mt-8 text-[36px] leading-[1.05] text-ink sm:text-[52px]">{l.title}</h1>
        <p className="mt-6 text-[19px] leading-relaxed text-ink"><Inline text={l.lead} /></p>
        <p data-testid="urdu" lang="ur-Latn" className="mt-4 border-l border-line pl-4 text-[15px] italic leading-relaxed text-muted">
          <span className="not-italic text-faint">Roman Urdu: </span>{l.urdu}
        </p>
        <LessonVideo slug={l.slug} track={track.id} />
        {l.lab ? (
          <>
            {track.id === 'cyber' && <p data-testid="ethics" className="mt-6 rounded-xl border border-line px-4 py-3 text-[14px] leading-relaxed text-ink"><span className="font-medium">Rules: </span>{ETHICS}</p>}
            <section className="mt-10">
              <h2 className="text-[22px] text-ink">Goal</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-muted"><Inline text={l.goal} /></p>
            </section>
            <section className="mt-10">
              <h2 className="text-[22px] text-ink">Why it matters</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-muted"><Inline text={l.why} /></p>
            </section>
            <MachineBox lab={l.lab} />
            <section data-testid="try-it" aria-labelledby="steps-title" className="mt-12">
              <h2 id="steps-title" className="text-[22px] text-ink">Step by step</h2>
              <ol className="mt-4 space-y-6">
                {l.steps.map(([text, cmds], k) => (
                  <li key={k} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2">
                    <span aria-hidden="true" className="font-mono text-[12px] leading-7 text-faint">{num(k)}</span>
                    <div className="min-w-0">
                      <p className="text-[16px] leading-relaxed text-muted"><Inline text={text} /></p>
                      {cmds.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {cmds.map((c) => <div key={c} data-cmd={c}><Cmd text={c} /></div>)}
                        </div>
                      )}
                      <LessonFigures slug={l.slug} track={track.id} after={k} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <CheckWork lab={l.lab} />
            <LessonFigures slug={l.slug} track={track.id} after="try" />
          </>
        ) : (
          <>
            {l.sections.map(([h, lines], k) => (
              <section key={h} className="mt-12">
                <h2 className="text-[22px] text-ink">{h}</h2>
                <Body lines={lines} />
                <LessonFigures slug={l.slug} track={track.id} after={k} />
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
            <LessonFigures slug={l.slug} track={track.id} after="try" />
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
          </>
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
            <Link to={path(prev)} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>Previous<span className="sr-only">: </span></span>
              {prev.title}
            </Link>
          ) : (
            <Link to={back} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>Course<span className="sr-only">: </span></span>
              All lessons
            </Link>
          )}
          {next ? (
            <Link to={path(next)} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Next<span className="sr-only">: </span></span>
              {next.title}
            </Link>
          ) : (
            <Link to={back} className="rounded-2xl border border-line px-4 py-3 text-[14px] text-muted transition-colors hover:border-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Done<span className="sr-only">: </span></span>
              Back to all lessons
            </Link>
          )}
        </nav>
      </article>
    </CourseLayout>
  );
}
