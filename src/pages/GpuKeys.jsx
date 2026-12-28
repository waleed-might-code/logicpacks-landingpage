import { Link } from 'react-router-dom';
import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { Inline } from './Course';
import { GPU_KEYS_ADD, GPU_KEYS_BILLING, GPU_KEYS_LEAD, GPU_KEYS_MANAGE, GPU_KEYS_STATUS, GPU_KEYS_YES, GPU_PROVIDERS, gpuKeyCmds, gpuKeyPath, gpuProvider } from '../gpuKeys';
import NotFound from './NotFound';

// /docs/gpu and /docs/gpu/<provider>: get a provider key, add it to lp, launch. Data in src/gpuKeys.js;
// markdown twins at /docs/gpu.md and /docs/gpu/<provider>.md (scripts/prerender.mjs).

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export function GpuKeysIndex() {
  return (
    <LabShell>
      <section className="mx-auto max-w-[46rem] px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label><Link to="/docs" className="hover:text-ink">Docs</Link> · GPU</Label>
        <h1 style={serif} className="mt-8 text-[40px] leading-[1.05] text-ink sm:text-[56px]">Your own GPU key</h1>
        <p className="mt-6 text-[18px] leading-relaxed text-muted">{GPU_KEYS_LEAD}</p>
        <ol data-testid="gpu-providers" className="mt-10 divide-y divide-line border-y border-line">
          {GPU_PROVIDERS.map((p) => (
            <li key={p.slug}>
              <Link to={gpuKeyPath(p)} className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-5">
                <span className="text-[18px] text-ink group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">{p.name}</span>
                {p.free && <span className={`${mono} text-[10px] text-[#9fd88a]`}>Free monthly allowance</span>}
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[14px] leading-relaxed text-faint">{GPU_KEYS_BILLING}</p>
      </section>
    </LabShell>
  );
}

function Shot({ s }) {
  return (
    <figure className="mt-4">
      <a href={`/gpu-keys/${s.img}`} aria-label={`${s.alt} (full size)`}><img src={`/gpu-keys/${s.img}`} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" className="h-auto w-full max-w-full rounded-xl border border-line" style={{ maxWidth: `${s.w}px` }} /></a>
      {s.from && <figcaption className="mt-2 text-[12px] text-faint">Picture: {s.from}</figcaption>}
    </figure>
  );
}

export function GpuKeyGuide({ slug }) {
  const p = gpuProvider(slug);
  if (!p) return <NotFound />;
  const c = gpuKeyCmds(p);
  const others = GPU_PROVIDERS.filter((x) => x !== p);
  return (
    <LabShell>
      <article className="mx-auto max-w-[46rem] px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label><Link to="/docs/gpu" className="hover:text-ink">Your own GPU key</Link></Label>
        <h1 style={serif} className="mt-8 text-[40px] leading-[1.05] text-ink sm:text-[56px]">{p.name}</h1>
        {p.free && (
          <p data-testid="free" className="mt-6 border-l-2 border-[#9fd88a] pl-4 text-[17px] leading-relaxed text-ink">
            {p.free} <span className="text-muted">{p.freeMore}</span>
          </p>
        )}

        <section className="mt-12">
          <h2 className="text-[22px] text-ink">Get your API key in 3 steps</h2>
          <ol className="mt-6 space-y-10">
            {p.steps.map((s, i) => (
              <li key={i} className="grid grid-cols-[2rem_1fr] gap-x-2">
                <span className={`${mono} pt-1 text-faint`}>{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-[16px] leading-relaxed text-ink"><Inline text={s.text} /></p>
                  {s.img && <Shot s={s} />}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="text-[22px] text-ink">Add it to lp</h2>
          <div className="mt-4 space-y-2"><Cmd text={c.add} /></div>
          <p className="mt-3 text-[15px] leading-relaxed text-muted"><Inline text={`${p.add ?? GPU_KEYS_ADD} ${GPU_KEYS_MANAGE}`} /></p>
        </section>

        <section className="mt-14">
          <h2 className="text-[22px] text-ink">First launch</h2>
          <div className="mt-4 space-y-2">{c.launch.map((t) => <Cmd key={t} text={t} />)}</div>
          <p className="mt-3 text-[15px] leading-relaxed text-muted"><strong className="font-medium text-ink"><Inline text={GPU_KEYS_YES} /></strong> <Inline text={`${c.launchNote} ${GPU_KEYS_STATUS}`} /></p>
          <div className="mt-4 space-y-2">{c.sdk.map((t) => <Cmd key={t} text={t} prompt=">>>" />)}</div>
          <p className="mt-3 text-[15px] leading-relaxed text-muted"><Inline text={c.sdkNote} /></p>
          <p data-testid="billing" className="mt-4 text-[15px] leading-relaxed text-muted"><Inline text={GPU_KEYS_BILLING} /></p>
        </section>

        <p className="mt-14 text-[14px] leading-relaxed text-faint">
          {p.docs.map(([t, href], i) => <span key={href}>{i ? ' · ' : ''}<a href={href} className={linkCls}>{t}</a></span>)}
          <br />Other providers: {others.map((x, i) => <span key={x.slug}>{i ? ', ' : ''}<Link to={gpuKeyPath(x)} className={linkCls}>{x.name}</Link></span>)}. Markdown: <a href={`${gpuKeyPath(p)}.md`} className={linkCls}>{`${p.slug}.md`}</a>
        </p>
      </article>
    </LabShell>
  );
}
