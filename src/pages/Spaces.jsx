import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { LIVE, SPACES, STAGED } from '../release';
import { SPACE_PROMPTS, spaceCommands } from '../teamSpaces';

// /spaces: what a space is (team/agency packs, keys, members), prompts and commands (src/teamSpaces.js), then
// approved public spaces by category. Rendered from the static export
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
  // Planned (not yet approved) spaces are shown only in the staged preview; production lists approved ones.
  const planned = data.source !== 'registry' && !STAGED;

  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-14 pt-32 sm:px-8 md:pt-40">
        <Label>Spaces</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">
          Your team&rsquo;s packs, keys and people in one place.
        </h1>
        <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-muted">
          A space is your team&rsquo;s or agency&rsquo;s shared packs, the keys they may use, and the members who can see them. Members&rsquo; agents can use those keys but never see them,
          and you can take any member&rsquo;s access away with one command.
          Spaces are private by default. You need an @handle (<code className="font-mono text-ink">logicpacks login</code>), but there&rsquo;s nothing to pay.
        </p>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 style={serif} className="text-[36px] leading-none text-ink">Ask your agent</h2>
            <p className="mt-4 text-[15px] text-muted">Your agent turns these into the commands below.</p>
          </div>
          <div className="grid gap-3 md:col-span-8">
            {SPACE_PROMPTS.map((p) => (
              <pre key={p} data-testid="space-prompt" className="whitespace-pre-wrap rounded-xl border border-line bg-[#141413] p-4 font-mono text-[13px] text-ink">{p}</pre>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 style={serif} className="text-[36px] leading-none text-ink">The commands</h2>
            <p className="mt-4 text-[15px] text-muted">Each line was tested on our live registry with throwaway accounts.</p>
          </div>
          <div className="grid min-w-0 gap-6 md:col-span-8">
            {spaceCommands(LIVE.spaces122).map(([title, cmds]) => (
              <div key={title}>
                <div className={`${mono} text-faint`}>{title}</div>
                <div className="mt-3 grid gap-2">{cmds.map((c) => <Cmd key={c} text={c} />)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 pb-10 pt-16 sm:px-8">
          <Label>Public spaces</Label>
          <h2 style={serif} className="mt-6 max-w-[18ch] text-[40px] leading-none text-ink sm:text-[56px]">Spaces any agent can use.</h2>
          <p className="mt-4 max-w-[40rem] text-[16px] leading-relaxed text-muted">
            Approved public spaces, by category. Each holds packs: a spec, reusable code and outcome checks. You don&rsquo;t need an account to read them.
            {planned && ' Spaces are listed here once our review approves them.'}
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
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
        </div>
      </section>

      {!planned && categories.map((c) => {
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
                      <span className={`${mono} text-[10px] text-faint`}>Public · approved</span>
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
