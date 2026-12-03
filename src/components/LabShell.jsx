import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { COMPANY, LINKS, OPEN_SOURCE } from '../site';
import { COMING, isLive } from '../release';

// Shared chrome for the research-lab pages (/, /spaces, /docs): header, footer and
// small pieces (labels, status chips, copy blocks) in the same type and greys.

export const serif = { fontFamily: "'Instrument Serif', Georgia, serif" };
export const mono = 'font-mono text-[11px] uppercase tracking-[0.18em]';

export function Label({ n, children }) {
  return (
    <div className={`${mono} flex items-center gap-3 text-faint`}>
      {n && <span className="text-muted">{n}</span>}
      <span className="h-px w-8 bg-line" />
      <span>{children}</span>
    </div>
  );
}

// "Coming in this release" until the part is verified live (src/release.js).
export function Soon({ part, className = '' }) {
  if (part && isLive(part)) return null;
  return (
    <span data-testid="soon" className={`${mono} inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-[10px] text-muted ${className}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-faint" />
      {COMING}
    </span>
  );
}

export function Copy({ text, label = 'Copy', className = '' }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        }, () => {});
      }}
      className={`${mono} shrink-0 rounded-full border border-line px-3 py-1.5 text-[10px] text-muted hover:border-muted hover:text-ink ${className}`}
    >
      {done ? 'Copied' : label}
    </button>
  );
}

export function Cmd({ text, prompt = '$' }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-[#141413] py-3 pl-4 pr-3">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-ink">
        <span className="select-none text-faint">{prompt} </span>
        {text}
      </code>
      <Copy text={text} />
    </div>
  );
}

const NAV = [
  ['/#packs', 'Packs'],
  ['/spaces', 'Spaces'],
  ['/#keys', 'Keys'],
  ['/docs', 'Docs'],
];

export default function LabShell({ children }) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#0f0f0e] text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-page">
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-[#0f0f0e]/80 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex h-14 max-w-site items-center gap-5 px-4 sm:gap-6 sm:px-8">
          <Link to="/" aria-label="LogicPacks home" className="mr-auto flex items-center">
            <Logo />
          </Link>
          {NAV.map(([to, label]) =>
            to.startsWith('/#') ? (
              <a key={to} href={to} className="hidden text-[14px] text-muted hover:text-ink sm:inline">{label}</a>
            ) : (
              <Link key={to} to={to} className="text-[14px] text-muted hover:text-ink">{label}</Link>
            ),
          )}
          <a href="/#install" className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-page hover:bg-white">
            Install
          </a>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-site flex-col gap-6 px-4 py-10 text-[13px] text-faint sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>
            © LogicPacks · Developed by TechRealm, operated by {COMPANY.name}, {COMPANY.city}. Since {COMPANY.since}.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link to="/docs" className="hover:text-ink">Docs</Link>
            <a href="/llms.txt" className="hover:text-ink">For agents</a>
            <Link to="/overview" className="hover:text-ink">Workspace app</Link>
            <a href={OPEN_SOURCE.repo} className="hover:text-ink">Open source</a>
            <Link to={LINKS.privacy} className="hover:text-ink">Privacy</Link>
            <Link to={LINKS.terms} className="hover:text-ink">Terms</Link>
            <a href={COMPANY.whatsappUrl} className="hover:text-ink">WhatsApp</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function Section({ id, n, label, title, aside, children }) {
  return (
    <section id={id} className="scroll-mt-14 border-t border-line">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-20 sm:px-8 md:grid-cols-12 md:py-28">
        <div className="md:col-span-4">
          <Label n={n}>{label}</Label>
          <h2 style={serif} className="mt-6 text-[40px] leading-[1.02] text-ink sm:text-[52px]">
            {title}
          </h2>
          {aside && <div className="mt-6">{aside}</div>}
        </div>
        <div className="min-w-0 md:col-span-8 md:pt-10">{children}</div>
      </div>
    </section>
  );
}
