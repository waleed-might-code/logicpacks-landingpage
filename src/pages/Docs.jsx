import { Link, useParams } from 'react-router-dom';
import LabShell, { Label, mono, serif } from '../components/LabShell';
import { DOCS, docBySlug, docHtml } from '../docs';
import { LP_SH, PIPX, PYPI_URL, UVX } from '../release';

// /docs and /docs/<slug>: the agent docs, rendered for people. The same files are
// served raw at /<slug>.md for agents.

function DocsNav({ active }) {
  return (
    <nav aria-label="Docs" className="md:sticky md:top-20">
      <div className={`${mono} text-faint`}>Docs</div>
      <ul className="mt-4 flex flex-wrap gap-2 md:block md:space-y-1">
        {DOCS.map((d) => (
          <li key={d.slug}>
            <Link
              to={`/docs/${d.slug}`}
              aria-current={active === d.slug ? 'page' : undefined}
              className={`block rounded-lg px-3 py-1.5 text-[14px] ${active === d.slug ? 'bg-[#1a1a19] text-ink' : 'text-muted hover:text-ink'}`}
            >
              {d.title}
            </Link>
          </li>
        ))}
      </ul>
      <div className={`${mono} mt-8 text-faint`}>For agents</div>
      <ul className="mt-3 space-y-1 text-[13px]">
        <li><a className="text-muted hover:text-ink" href="/llms.txt">llms.txt</a></li>
        <li><a className="text-muted hover:text-ink" href="/llms-full.txt">llms-full.txt</a></li>
        {active && <li><a className="text-muted hover:text-ink" href={`/${active}.md`}>{active}.md</a></li>}
      </ul>
    </nav>
  );
}

export function DocsIndex() {
  return (
    <LabShell>
      <div className="mx-auto grid max-w-site gap-10 px-4 pb-24 pt-32 sm:px-8 md:grid-cols-12 md:pt-40">
        <div className="md:col-span-3"><DocsNav /></div>
        <div className="min-w-0 md:col-span-9">
          <Label>Documentation</Label>
          <h1 style={serif} className="mt-6 text-[48px] leading-none text-ink sm:text-[72px]">Docs</h1>
          <p className="mt-6 max-w-[38rem] text-[17px] leading-relaxed text-muted">
            Written for agents first. Each page is also a plain markdown file, so an agent told to “use logicpacks.io” can read{' '}
            <a href="/setup.md" className="underline decoration-line underline-offset-4 hover:text-ink">/setup.md</a> and take it from there.
          </p>
          <p data-testid="docs-install" className="mt-4 max-w-[38rem] text-[14px] leading-relaxed text-faint">
            Install: <code className="font-mono text-muted">{LP_SH}</code>. Or from <a href={PYPI_URL} className="underline decoration-line underline-offset-2 hover:text-muted">PyPI</a>: <code className="font-mono text-muted">{PIPX}</code> or <code className="font-mono text-muted">{UVX}</code>.
          </p>
          <ul className="mt-12 divide-y divide-line border-y border-line">
            {DOCS.map((d) => (
              <li key={d.slug}>
                <Link to={`/docs/${d.slug}`} className="grid gap-2 py-6 hover:bg-[#141413] sm:grid-cols-[10rem_1fr]">
                  <span className="font-mono text-[14px] text-ink">{`${d.slug}.md`}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{d.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LabShell>
  );
}

export function DocPage({ slug: fixed }) {
  const params = useParams();
  const slug = fixed ?? params.slug;
  const doc = docBySlug(slug);
  if (!doc) return <DocsIndex />;
  return (
    <LabShell>
      <div className="mx-auto grid max-w-site gap-10 px-4 pb-24 pt-32 sm:px-8 md:grid-cols-12 md:pt-40">
        <div className="md:col-span-3"><DocsNav active={slug} /></div>
        <article className="lp-doc min-w-0 md:col-span-9" dangerouslySetInnerHTML={{ __html: docHtml(slug) }} />
      </div>
    </LabShell>
  );
}
