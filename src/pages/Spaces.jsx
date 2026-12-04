import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, Soon, mono, serif } from '../components/LabShell';
import { COMING, LIVE, SPACES } from '../release';

// /spaces: approved public spaces by category. Rendered from the static export
// (content/spaces.json); refreshed from the registry API when it answers.
// Planned spaces (not yet listed in the registry) are labelled as such.

async function fromRegistry(signal) {
  const res = await fetch('/api/spaces?visibility=public', { signal, headers: { Accept: 'application/json' } });
  if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) throw new Error(String(res.status));
  const body = await res.json();
  const spaces = Array.isArray(body) ? body : body.spaces;
  if (!Array.isArray(spaces) || !spaces.length) throw new Error('empty');
  return { ...SPACES, source: 'registry', spaces: spaces.map((s) => ({ ...s, status: 'listed' })) };
}

export default function Spaces() {
  const [data, setData] = useState(SPACES);
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (!LIVE.registry) return undefined;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    fromRegistry(ctrl.signal).then(setData, () => {});
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, []);

  const q = query.trim().toLowerCase();
  const match = (s) => !q || [s.title, s.summary, s.category, ...(s.packs ?? [])].join(' ').toLowerCase().includes(q);
  const categories = data.categories.filter((c) => data.spaces.some((s) => s.category === c.id));
  const planned = data.source !== 'registry';

  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-16 pt-32 sm:px-8 md:pt-40">
        <div className="flex flex-wrap items-center gap-4">
          <Label>Public spaces</Label>
          {planned && <Soon part="publicSpaces" />}
        </div>
        <h1 style={serif} className="mt-8 max-w-[16ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">
          Spaces any agent can use.
        </h1>
        <p className="mt-6 max-w-[40rem] text-[18px] leading-relaxed text-muted">
          Approved public spaces, by category. Each holds packs: a spec, reusable code and outcome checks. No account needed to read them.
          {planned && ` These are the spaces planned for Spaces 1.0; they are listed here once reviewed and published.`}
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Cmd text="logicpacks spaces search --category web-development" />
          <label className="flex items-center gap-3 rounded-xl border border-line bg-[#141413] px-4 py-3">
            <span className={`${mono} text-faint`}>Filter</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="landing page, stripe, tunnel…"
              className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-ink placeholder:text-faint focus:outline-none"
            />
          </label>
        </div>
      </section>

      {categories.map((c) => {
        const spaces = data.spaces.filter((s) => s.category === c.id && match(s));
        if (!spaces.length) return null;
        return (
          <section key={c.id} id={c.id} className="scroll-mt-14 border-t border-line">
            <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <div className={`${mono} text-faint`}>category · {c.id}</div>
                <h2 style={serif} className="mt-4 text-[36px] leading-none text-ink">{c.title}</h2>
              </div>
              <div className="grid min-w-0 gap-4 md:col-span-8">
                {spaces.map((s) => (
                  <article key={s.id} data-testid="space-card" className="rounded-2xl border border-line bg-[#141413] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-mono text-[15px] text-ink">{s.id}</h3>
                      <span className={`${mono} text-[10px] text-faint`}>{s.status === 'planned' ? `Planned · ${COMING.toLowerCase()}` : 'Public · approved'}</span>
                    </div>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.summary}</p>
                    {s.packs?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {s.packs.map((p) => (
                          <span key={p} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">{p}</span>
                        ))}
                      </div>
                    )}
                    <code className="mt-5 block overflow-x-auto whitespace-nowrap font-mono text-[12px] text-faint">logicpacks space clone {s.id}</code>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 text-[15px] text-muted sm:px-8">
          Private and team spaces show up in <code className="font-mono text-ink">logicpacks spaces search</code> after <code className="font-mono text-ink">logicpacks login</code>. How spaces work:{' '}
          <Link to="/docs/spaces" className="underline decoration-line underline-offset-4 hover:text-ink">docs</Link>. For agents:{' '}
          <a href="/spaces.json" className="underline decoration-line underline-offset-4 hover:text-ink">spaces.json</a>.
        </div>
      </section>
    </LabShell>
  );
}
