import { Link, useParams } from 'react-router-dom';
import LabShell, { Label, mono, serif } from '../components/LabShell';
import { DOCS, docBySlug, docHtml } from '../docs';
import { DOCS_GUIDE } from '../release';
import { LP_SH, PIPX, PYPI_URL, UVX } from '../release';

// Phones (Waleed 2026-12-06: pages too text heavy): each h2 part becomes a section that shows its first lines and a
// "Show more" button, with a sticky row of section chips (LabShell PhoneSubnav); tables read as stacked cards; every
// code block gets a Copy button. All text stays in the HTML; desktop looks as before; the .md twins are untouched.
const slugify = (t) => t.replace(/<[^>]+>/g, '').toLowerCase().replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'part';
const plain = (t) => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
export function phoneDoc(html) {
  // Tables: label each cell with its column heading.
  html = html.replace(/<table>([\s\S]*?)<\/table>/g, (all, inner) => {
    const heads = [...(inner.match(/<thead>[\s\S]*?<\/thead>/)?.[0] || '').matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => plain(m[1]).replace(/"/g, '&quot;'));
    const body = inner.replace(/<tbody>([\s\S]*?)<\/tbody>/, (b) => b.replace(/<tr>([\s\S]*?)<\/tr>/g, (r, cells) => {
      let i = 0;
      return `<tr>${cells.replace(/<td([^>]*)>/g, (m, attrs) => `<td${attrs} data-label="${heads[i++] || ''}">`)}</tr>`;
    }));
    return `<div class="lp-stack lp-doc-table"><table>${body}</table></div>`;
  });
  // Code blocks: a Copy button (handled by the article's click handler).
  html = html.replace(/<pre>([\s\S]*?)<\/pre>/g, (m) => `<div class="lp-pre">${m}<button type="button" class="lp-pre__copy" aria-label="Copy this command">Copy</button></div>`);
  // Sections: everything from one h2 to the next.
  // The lead before the first h2 is split at its h3s the same way (the setup guide's lead runs to several screens).
  const [lead, ...rest] = html.split(/(?=<h2[ >])/);
  const parts = [...lead.split(/(?=<h3[ >])/), ...rest];
  const used = new Set();
  return parts.map((part, i) => {
    const m = part.match(/^<(h[23])([^>]*)>([\s\S]*?)<\/\1>/);
    if (!m) return part;
    const [, tag, attrs, title] = m;
    let id = attrs.match(/id="([^"]+)"/)?.[1] || slugify(title);
    while (used.has(id)) id += '-2';
    used.add(id);
    const label = plain(title).replace(/"/g, '&quot;');
    return `<section class="lp-docsec" id="${id}" data-sublabel="${label.length > 28 ? `${label.slice(0, 26)}…` : label}" data-open="false"><${tag}>${title}</${tag}><div class="lp-docsec__body">${part.slice(m[0].length)}</div><button type="button" class="lp-more__btn lp-docsec__btn" aria-expanded="false">Show more</button></section>`;
  }).join('');
}

function onDocClick(e) {
  const copy = e.target.closest('.lp-pre__copy');
  if (copy) {
    const text = copy.parentElement.querySelector('pre')?.innerText.replace(/^\$ /gm, '') || '';
    navigator.clipboard?.writeText(text).then(() => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 1400); }, () => {});
    return;
  }
  const more = e.target.closest('.lp-docsec__btn');
  if (more) {
    const sec = more.closest('.lp-docsec');
    const open = sec.dataset.open !== 'true';
    sec.dataset.open = open ? 'true' : 'false';
    more.setAttribute('aria-expanded', open ? 'true' : 'false');
    more.textContent = open ? 'Show less' : 'Show more';
    if (!open) sec.scrollIntoView({ block: 'start' });
  }
}

// /docs and /docs/<slug>: the agent docs, rendered for people. The same files are
// served raw at /<slug>.md for agents.

function DocsNav({ active }) {
  return (
    <nav aria-label="Docs" className="min-w-0 md:sticky md:top-20">
      <div className={`${mono} text-faint`}>Docs</div>
      <ul className="lp-docnav mt-4 flex flex-wrap gap-2 md:block md:space-y-1">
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
      <ul className="lp-docnav-agents mt-3 space-y-1 text-[13px]">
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
        <div className="min-w-0 md:col-span-3"><DocsNav /></div>
        <div className="min-w-0 md:col-span-9">
          <Label>Documentation</Label>
          <h1 style={serif} className="mt-6 text-[48px] leading-none text-ink sm:text-[72px]">Docs</h1>
          <p className="mt-6 max-w-[38rem] text-[17px] leading-relaxed text-muted">
            For people and agents. Each page is also a plain markdown file at /&lt;page&gt;.md, so an agent can read{' '}
            <a href="/setup.md" className="underline decoration-line underline-offset-4 hover:text-ink">/setup.md</a> and take it from there.
          </p>
          <p data-testid="docs-install" className="mt-4 max-w-[38rem] text-[14px] leading-relaxed text-faint">
            Install: <code className="font-mono text-muted">{LP_SH}</code>. Or from <a href={PYPI_URL} className="underline decoration-line underline-offset-2 hover:text-muted">PyPI</a>: <code className="font-mono text-muted">{PIPX}</code> or <code className="font-mono text-muted">{UVX}</code>.
          </p>
          <h2 className="mt-12 text-[20px] text-ink">Where to start</h2>
          <ul data-testid="docs-guide" className="mt-4 grid gap-2 sm:grid-cols-2">
            {DOCS_GUIDE.map(([q, slug]) => (
              <li key={slug}>
                <Link to={`/docs/${slug}`} className="flex h-full items-baseline justify-between gap-4 rounded-xl border border-line px-4 py-3 text-[15px] text-muted hover:border-muted hover:text-ink">
                  <span>{q}</span><span className="shrink-0 font-mono text-[13px] text-faint">{slug}.md</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] text-muted">GPUs on your own provider key: <Link to="/docs/gpu" className="underline decoration-line underline-offset-4 hover:text-ink">Modal (free monthly allowance), Vast.ai, RunPod, Lambda</Link>.</p>
          <h2 className="mt-12 text-[20px] text-ink">All pages</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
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
        <div className="min-w-0 md:col-span-3"><DocsNav active={slug} /></div>
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
        <article className="lp-doc min-w-0 md:col-span-9" onClick={onDocClick} dangerouslySetInnerHTML={{ __html: phoneDoc(docHtml(slug)) }} />
      </div>
    </LabShell>
  );
}
