import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { Inline } from './Course';
import { GUIDES, INSTALL, guideBySlug, guidePath } from '../install';
import NotFound from './NotFound';

// /install: beginner install guides (data in src/install.js, checked against each tool's official docs).
// Each guide is a page + markdown twin (/install/<slug>.md, written by scripts/prerender.mjs from this render).

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export function InstallIndex() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-10 pt-32 sm:px-8 md:pt-40">
        <Label>Install guides</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{`${INSTALL.title}.`}</h1>
        <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-ink">{INSTALL.lead}</p>
        <p className="mt-3 max-w-[42rem] text-[15px] leading-relaxed text-muted">{INSTALL.order}</p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-12 sm:px-8">
        <ol data-testid="guides" className="divide-y divide-line border-y border-line">
          {GUIDES.map((g, i) => (
            <li key={g.slug}>
              <Link to={guidePath(g)} className="group grid gap-1.5 py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-baseline sm:gap-4">
                <span className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0">
                  <span className="block text-[17px] text-ink group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">{g.h1}</span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-muted">{g.what.replace(/`|\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')}</span>
                </span>
                <span className={`${mono} text-[10px] text-faint`}>{g.platforms.map((p) => p.label.split(' ')[0]).join(' · ')}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <div className="max-w-[42rem]">
          <h2 className="text-[22px] text-ink">On a low-end machine</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted marker:text-faint">
            {INSTALL.lowEnd.map((t) => <li key={t}><Inline text={t} /></li>)}
          </ul>
          <p className="mt-8 text-[14px] leading-relaxed text-faint">
            Commands checked against each tool's official docs on {INSTALL.checked}. Next: the free <Link to="/learn" className={linkCls}>course</Link>, then <Link to="/build" className={linkCls}>what to build</Link>.
          </p>
        </div>
      </section>
    </LabShell>
  );
}

function Steps({ steps }) {
  return (
    <ol className="mt-4 list-decimal space-y-4 pl-5 text-[16px] leading-relaxed text-muted marker:text-faint">
      {steps.map((s, i) => (
        <li key={i}>
          <Inline text={s.text} />
          {s.cmds?.length > 0 && (
            <div className="mt-2 space-y-2">
              {s.cmds.map((c) => (
                <div key={c} data-cmd={c}>
                  <Cmd text={c} />
                </div>
              ))}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

export function Guide({ slug }) {
  const g = guideBySlug(slug);
  if (!g) return <NotFound />;
  const i = GUIDES.indexOf(g);
  const next = g.next ? guideBySlug(g.next) : null;
  return (
    <LabShell>
      <article className="mx-auto max-w-[46rem] px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label n={String(i + 1).padStart(2, '0')}>
          <Link to="/install" className="hover:text-ink">Install guides</Link> · {g.time}
        </Label>
        <h1 style={serif} className="mt-8 text-[36px] leading-[1.05] text-ink sm:text-[52px]">{g.h1}</h1>
        <p className="mt-6 text-[19px] leading-relaxed text-ink"><Inline text={g.what} /></p>
        <p lang="ur-Latn" className="mt-4 border-l border-line pl-4 text-[15px] italic leading-relaxed text-muted">
          <span className="not-italic text-faint">Roman Urdu: </span>{g.urdu}
        </p>
        <p data-testid="cost" className="mt-6 text-[15px] leading-relaxed text-muted"><strong className="font-medium text-ink">Cost: </strong><Inline text={g.cost} /></p>
        {g.platforms.length > 1 && (
          <nav aria-label="Jump to your system" className="mt-6 flex flex-wrap gap-2">
            {g.platforms.map((p, k) => (
              <a key={p.os} href={`#${p.os}`} data-sep={k} className={`${mono} lp-oschip rounded-full border border-line px-3 py-1.5 text-[10px] text-muted hover:border-muted hover:text-ink`}>{p.label}</a>
            )).flatMap((el, k) => (k ? [<span key={`s${k}`} className="sr-only"> · </span>, el] : [el]))}
          </nav>
        )}
        {g.platforms.map((p) => (
          <section key={p.os} id={p.os} className="mt-12 scroll-mt-24">
            <h2 className="text-[22px] text-ink">{p.label}</h2>
            <Steps steps={p.steps} />
          </section>
        ))}
        <section className="mt-12">
          <h2 className="text-[22px] text-ink">Check it worked</h2>
          {g.verify.cmds?.length > 0 && (
            <div className="mt-4 space-y-2">
              {g.verify.cmds.map((c) => <div key={c} data-cmd={c}><Cmd text={c} /></div>)}
            </div>
          )}
          <p className="mt-3 text-[15px] leading-relaxed text-muted"><Inline text={g.verify.expect} /></p>
        </section>
        <section className="mt-12">
          <h2 className="text-[22px] text-ink">Common errors</h2>
          <dl className="mt-4 space-y-4 text-[15px] leading-relaxed">
            {g.errors.map(([e, fix]) => (
              <div key={e}>
                <dt className="text-ink"><Inline text={e} /></dt>
                <dd className="mt-1 text-muted"><Inline text={fix} /></dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="mt-12">
          <h2 className="text-[22px] text-ink">Official docs</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-muted marker:text-faint">
            {g.official.map(([t, href]) => <li key={href}><a href={href} className={linkCls}>{t}</a></li>)}
          </ul>
          <p className="mt-4 text-[13px] text-faint">Checked against these pages on {INSTALL.checked}. Tools change: if a step differs, the official page wins.</p>
        </section>
        <nav aria-label="Guides" className="mt-14 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          <Link to="/install" className="text-[14px] text-muted hover:text-ink">
            <span className={`${mono} block text-[10px] text-faint`}>Install guides<span className="sr-only">: </span></span>
            All guides
          </Link>
          {next ? (
            <Link to={guidePath(next)} className="text-[14px] text-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Next<span className="sr-only">: </span></span>
              {next.h1}
            </Link>
          ) : (
            <Link to="/build" className="text-[14px] text-muted hover:text-ink sm:text-right">
              <span className={`${mono} block text-[10px] text-faint`}>Then<span className="sr-only">: </span></span>
              What to build
            </Link>
          )}
        </nav>
      </article>
    </LabShell>
  );
}
