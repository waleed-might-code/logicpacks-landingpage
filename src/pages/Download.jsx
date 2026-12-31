import { useEffect, useState } from 'react';
import LabShell, { Cmd, Copy, Label, mono, serif } from '../components/LabShell';
import SUMS from '../installSums.json';
import RELEASE from '../lpcRelease.json';

// /download: install lpc, the local CLI. One element: the install line for this computer (OS detected after load, so the
// prerendered page and the first client render agree), then what you get, the checksums and how to undo it.
// Scripts: public/install.sh, public/install.ps1 (source: install/ in the monorepo). Checksums: src/installSums.json
// (scripts/install-sums.mjs) and src/lpcRelease.json (scripts/lpc-release.mjs: PyPI files + the binaries manifest on
// GitHub Releases, both at build time).

const SITE = 'https://logicpacks.io';
export const LPC = {
  sh: `curl -fsSL ${SITE}/install.sh | sh`,
  ps: `irm ${SITE}/install.ps1 | iex`,
  brew: 'brew install tech-realm/tap/lpc',
  uv: 'uv tool install logicpacks',
  pipx: 'pipx install logicpacks',
  pip: 'pip install logicpacks',
  next: 'lpc .',
  unSh: `curl -fsSL ${SITE}/install.sh | sh -s -- --uninstall`,
  unPs: `$env:LPC_UNINSTALL=1; irm ${SITE}/install.ps1 | iex`,
  unBrew: 'brew uninstall lpc',
};

export const OSES = [
  { id: 'mac', name: 'macOS', line: LPC.sh, prompt: '$', more: [LPC.brew, LPC.uv, LPC.pipx], undo: [LPC.unSh, LPC.unBrew] },
  { id: 'linux', name: 'Linux', line: LPC.sh, prompt: '$', more: [LPC.brew, LPC.uv, LPC.pipx, LPC.pip], undo: [LPC.unSh] },
  { id: 'windows', name: 'Windows', line: LPC.ps, prompt: 'PS>', more: [LPC.uv, LPC.pipx, LPC.pip], undo: [LPC.unPs] },
];

export const WHAT = [
  ['lpc .', 'This folder in the hub: code, Creative Studio, terminal, notebooks.'],
  ['lpc code .', 'The code workspace, in your browser, on your computer.'],
  ['lpc creative .', 'Creative Studio: images and video.'],
  ['lpc gpu', 'A GPU on your own provider account, with a terminal on it.'],
  ['lpc deploy', 'Deploy to Cloudflare with your own login.'],
  ['lpc push', 'Push the folder to GitHub, creating the repo if it is missing.'],
  ['lpc share', 'A link for a friend, as viewer or developer.'],
];

// navigator.userAgentData.platform where there is one (Chromium), else navigator.platform / the user agent.
export function detectOs(nav = typeof navigator === 'undefined' ? null : navigator) {
  if (!nav) return 'mac';
  const p = `${nav.userAgentData?.platform ?? ''} ${nav.platform ?? ''} ${nav.userAgent ?? ''}`;
  if (/win/i.test(p)) return 'windows';
  if (/mac|iphone|ipad/i.test(p)) return 'mac';
  if (/linux|android|cros|x11|bsd/i.test(p)) return 'linux';
  return 'mac';
}

const box = 'rounded-2xl border border-line bg-[#141413]';

function Sum({ name, value, href }) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-t border-line py-2.5 first:border-t-0">
      <span className="w-[13rem] shrink-0 truncate font-mono text-[12px] text-muted">
        {href ? <a className="underline decoration-line underline-offset-4 hover:text-ink" href={href}>{name}</a> : name}
      </span>
      <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink" title={value}>{value}</code>
      <Copy text={value} />
    </div>
  );
}

function Sums() {
  const bins = RELEASE.binaries ? Object.entries(RELEASE.binaries.files).sort(([a], [b]) => a.localeCompare(b)) : [];
  return (
    <div className="grid gap-6" data-testid="checksums">
      <div>
        <div className={`${mono} text-faint`}>Install scripts</div>
        <div className={`${box} mt-3 px-4 py-1`}>
          <Sum name="install.sh" href="/install.sh" value={SUMS['install.sh'].sha256} />
          <Sum name="install.ps1" href="/install.ps1" value={SUMS['install.ps1'].sha256} />
        </div>
      </div>
      <div>
        <div className={`${mono} text-faint`}>logicpacks {RELEASE.lpc} on PyPI</div>
        {RELEASE.pypi ? (
          <div className={`${box} mt-3 px-4 py-1`} data-testid="sums-pypi">
            {RELEASE.pypi.map((f) => <Sum key={f.name} name={f.name} href={f.url} value={f.sha256} />)}
          </div>
        ) : (
          <p className="mt-3 text-[14px] text-muted">Published here with the release.</p>
        )}
      </div>
      <div>
        <div className={`${mono} text-faint`}>
          Native parts{RELEASE.binaries ? ` ${RELEASE.binaries.version}` : ''}, fetched by lpc and checked against these
        </div>
        {bins.length ? (
          <div className={`${box} mt-3 px-4 py-1`} data-testid="sums-binaries">
            {bins.map(([k, f]) => <Sum key={k} name={k} href={f.url} value={f.sha256} />)}
          </div>
        ) : (
          <p className="mt-3 text-[14px] text-muted">Published here with the release.</p>
        )}
      </div>
    </div>
  );
}

export default function Download() {
  const [os, setOs] = useState('mac');
  useEffect(() => setOs(detectOs()), []);
  const cur = OSES.find((o) => o.id === os) ?? OSES[0];
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-12 pt-32 sm:px-8 md:pt-40">
        <Label>Download</Label>
        <h1 style={serif} className="mt-8 text-[48px] leading-[0.98] text-ink sm:text-[80px]">Install lpc.</h1>
        <p className="mt-6 max-w-[38rem] text-[18px] leading-relaxed text-muted">Open any folder in a workspace that runs on your own computer.</p>

        <div className="mt-10 max-w-[52rem]">
          <div role="tablist" aria-label="Your system" className="flex flex-wrap gap-2">
            {OSES.map((o) => (
              <button
                key={o.id}
                type="button"
                role="tab"
                id={`tab-${o.id}`}
                aria-selected={o.id === os}
                aria-controls="install-panel"
                onClick={() => setOs(o.id)}
                className={`${mono} rounded-full border px-4 py-2 ${o.id === os ? 'border-muted text-ink' : 'border-line text-faint hover:text-muted'}`}
              >
                {o.name}
              </button>
            ))}
          </div>
          <div id="install-panel" role="tabpanel" aria-labelledby={`tab-${cur.id}`} data-os={cur.id} className="mt-4 grid gap-3">
            <Cmd text={cur.line} prompt={cur.prompt} />
            <div className={`${mono} mt-2 text-faint`}>Then, in your project</div>
            <Cmd text={LPC.next} prompt={cur.prompt} />
            <div className={`${mono} mt-6 text-faint`}>Or</div>
            {cur.more.map((c) => <Cmd key={c} text={c} prompt={cur.prompt} />)}
          </div>
          <details className="mt-6 text-[14px] text-muted">
            <summary className={`${mono} cursor-pointer text-faint hover:text-muted`}>Every system</summary>
            <ul className="mt-3 grid gap-2 font-mono text-[13px] text-ink [overflow-wrap:anywhere]">
              {OSES.map((o) => <li key={o.id}><span className="text-faint">{o.name}: </span>{o.line}</li>)}
            </ul>
          </details>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <h2 style={serif} className="text-[36px] leading-none text-ink md:col-span-4">What you get</h2>
          <dl className="grid gap-x-6 gap-y-3 md:col-span-8 sm:grid-cols-[11rem_1fr]">
            {WHAT.map(([c, d]) => (
              <div key={c} className="contents">
                <dt className="font-mono text-[14px] text-ink">{c}</dt>
                <dd className="text-[15px] leading-relaxed text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 style={serif} className="text-[36px] leading-none text-ink">Checksums</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">The install line checks everything it downloads against SHA-256. No sudo or admin.</p>
          </div>
          <div className="min-w-0 md:col-span-8"><Sums /></div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <h2 style={serif} className="text-[36px] leading-none text-ink md:col-span-4">Uninstall</h2>
          <div className="grid min-w-0 gap-3 md:col-span-8">
            {cur.undo.map((c) => <Cmd key={c} text={c} prompt={cur.prompt} />)}
            <p className="text-[14px] text-muted">Your keys and settings in ~/.logicpacks stay until you delete that folder.</p>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-14 sm:px-8">
          <p data-testid="cloud-soon" className={`${mono} text-faint`}>Cloud coming soon</p>
        </div>
      </section>
    </LabShell>
  );
}
