import { useEffect, useState } from 'react';
import LabShell, { Label, mono, serif } from '../components/LabShell';

import { STATUS_URL } from '../computeNotice';

export const SERVICES = ['Registry (api.logicpacks.io)', 'Remote MCP connector (mcp.logicpacks.io)', 'Release downloads (lp.sh manifest)', 'PyPI package (logicpacks)', 'Workspaces (machines.techrealm.online)', 'Deployed apps (deploy.logicpacks.io)'];

// /status: live checks from /api/status (Cloudflare edge), refreshed every minute.
export default function Status() {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (typeof fetch === 'undefined' || typeof window === 'undefined' || navigator.userAgent.includes('jsdom')) return undefined;
    let alive = true;
    const load = () => fetch('/api/status').then((r) => r.json()).then((d) => alive && setData(d)).catch(() => {});
    load();
    const id = setInterval(load, 60000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  const by = Object.fromEntries((data?.services ?? []).map((s) => [s.name, s]));
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-24 pt-32 sm:px-8 md:pt-40">
        <Label>Status</Label>
        <h1 style={serif} className="mt-8 text-[48px] leading-none text-ink sm:text-[72px]">
          {data ? (data.ok ? 'All systems normal.' : 'Some checks are failing.') : 'Status.'}
        </h1>
        <p className="mt-6 max-w-[40rem] text-[16px] text-muted">
          Live checks of each public service, run from Cloudflare&rsquo;s edge. Raw results: <a href="/api/status" className="underline decoration-line underline-offset-4 hover:text-ink">/api/status</a>.
          Uptime history of the servers that run workspaces and deployed apps: <a href={STATUS_URL} className="underline decoration-line underline-offset-4 hover:text-ink">{STATUS_URL.replace('https://', '')}</a>.
        </p>
        <ul data-testid="services" className="mt-10 divide-y divide-line border-y border-line">
          {SERVICES.map((n) => {
            const s = by[n];
            return (
              <li key={n} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
                <span className="text-[15px] text-ink">{n}</span>
                <span className={`${mono} text-[10px] ${s ? (s.ok ? 'text-ink' : 'text-muted') : 'text-faint'}`}>
                  {s ? `${s.ok ? 'Operational' : 'Not responding'}${s.detail && s.ok ? ` · ${s.detail}` : ''} · ${s.ms} ms` : 'Checking'}
                </span>
              </li>
            );
          })}
        </ul>
        {data && <p className="mt-4 text-[12px] text-faint">Checked {data.checked}.</p>}
      </section>
    </LabShell>
  );
}
