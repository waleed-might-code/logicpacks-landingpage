import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { BUNDLE_LINE, COURSE, LESSONS, MISSION, lessonIndex, lessonPath, tokens } from '../course';
import NotFound from './NotFound';

// /learn: the free course (Waleed 2026-12-05). Twelve short lessons, each a page with a markdown twin
// (/learn/<slug>.md, written by scripts/prerender.mjs from this render). Content lives in src/course.js.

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

export function CourseIndex() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-12 pt-32 sm:px-8 md:pt-40">
        <Label>Free course</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{`${COURSE.title}.`}</h1>
        <p className="mt-6 max-w-[40rem] text-[18px] leading-relaxed text-ink">{COURSE.lead}</p>
        <p data-testid="course-free" className="mt-3 max-w-[40rem] text-[15px] leading-relaxed text-muted">{COURSE.free}</p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-16 sm:px-8">
        <ol data-testid="lessons" className="divide-y divide-line border-y border-line">
          {LESSONS.map((l, i) => (
            <li key={l.slug}>
              <Link to={lessonPath(l)} className="group grid gap-1.5 py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-baseline sm:gap-4">
                <span className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0">
                  <span className="block text-[17px] text-ink group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">{l.title}</span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-muted">{tokens(l.lead).map((p) => p.v).join('')}</span>
                </span>
                <span className={`${mono} text-[10px] text-faint`}>5 min</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <div className="max-w-[40rem] border-l border-muted pl-4">
          <h2 className="text-[18px] text-ink">{MISSION.title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{MISSION.lead} {BUNDLE_LINE} <Link to="/about" className={linkCls}>About LogicPacks</Link></p>
        </div>
        <p className="mt-8 max-w-[40rem] text-[14px] leading-relaxed text-faint">
          Want the product details instead? <Link to="/how-it-works" className={linkCls}>How LogicPacks works</Link>, <Link to="/for-everyone" className={linkCls}>what happens when you say it</Link> and the <Link to="/docs" className={linkCls}>docs</Link>.
        </p>
      </section>
    </LabShell>
  );
}

export function Lesson({ slug }) {
  const i = lessonIndex(slug);
  if (i < 0) return <NotFound />;
  const l = LESSONS[i];
  const prev = LESSONS[i - 1];
  const next = LESSONS[i + 1];
  return (
    <LabShell>
      <article className="mx-auto max-w-[46rem] px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label n={String(i + 1).padStart(2, '0')}>
          <Link to={COURSE.path} className="hover:text-ink">Free course</Link> · Lesson {i + 1} of {LESSONS.length} · 5 min
        </Label>
        <h1 style={serif} className="mt-8 text-[36px] leading-[1.05] text-ink sm:text-[52px]">{l.title}</h1>
        <p className="mt-6 text-[19px] leading-relaxed text-ink"><Inline text={l.lead} /></p>
        <p data-testid="urdu" lang="ur-Latn" className="mt-4 border-l border-line pl-4 text-[15px] italic leading-relaxed text-muted">
          <span className="not-italic text-faint">Roman Urdu: </span>{l.urdu}
        </p>
        {l.sections.map(([h, lines]) => (
          <section key={h} className="mt-12">
            <h2 className="text-[22px] text-ink">{h}</h2>
            <Body lines={lines} />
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
        <nav aria-label="Lessons" className="mt-14 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <Link to={lessonPath(prev)} className="text-[14px] text-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>Previous<span className="sr-only">: </span></span>
              {prev.title}
            </Link>
          ) : (
            <Link to={COURSE.path} className="text-[14px] text-muted hover:text-ink">
              <span className={`${mono} block text-[10px] text-faint`}>Course<span className="sr-only">: </span></span>
              All lessons
            </Link>
          )}
          {next ? (
            <Link to={lessonPath(next)} className="text-[14px] text-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Next<span className="sr-only">: </span></span>
              {next.title}
            </Link>
          ) : (
            <Link to={COURSE.path} className="text-[14px] text-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Done<span className="sr-only">: </span></span>
              Back to all lessons
            </Link>
          )}
        </nav>
      </article>
    </LabShell>
  );
}
