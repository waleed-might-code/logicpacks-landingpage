import Email from './Email';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { Sprite } from './Pixel';
import { COMPANY, LINKS } from '../site';
import { BUNDLE_LINE } from '../course';

// Shared chrome for the research-lab pages (/, /spaces, /docs): header, footer and
// small pieces (labels, status chips, copy blocks) in the same type and greys.

// Display face: Fraunces (variable, optical size follows the font size), slightly light and tight.
export const serif = { fontFamily: "'Fraunces', Georgia, serif", fontWeight: 380, letterSpacing: '-0.02em' };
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
// Production never labels a part "coming": parts that are not live are not shown at all (src/release.js LIVE).
export function Soon() {
  return null;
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
      className={`${mono} lp-copybtn shrink-0 rounded-full border border-line px-3 py-1.5 text-[10px] text-muted hover:border-muted hover:text-ink ${className}`}
    >
      {done ? 'Copied' : label}
    </button>
  );
}

export function Cmd({ text, prompt = '$' }) {
  return (
    // min-w-0: inside a grid a long command must scroll in its box, not widen the column (it pushed /start and /spaces
    // past the screen edge on phones).
    <div className="flex min-w-0 max-w-full items-center gap-3 rounded-xl border border-line bg-[#141413] py-3 pl-4 pr-3">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-ink">
        <span className="select-none text-faint">{prompt} </span>
        {text}
      </code>
      <Copy text={text} />
    </div>
  );
}

const NAV = [
  ['/packs', 'Packs'],
  ['/learn', 'Learn'],
  ['/grants', 'Grants'],
  ['/install', 'Install'],
  ['/protocol', 'Protocol'],
  ['/docs', 'Docs'],
];

// The home page (Waleed 2026-12-05 redesign): logo, Packs, Docs, Download; footer with legal links and contact only.
const NAV_MIN = [
  ['/packs', 'Packs'],
  ['/learn', 'Learn'],
  ['/grants', 'Grants'],
  ['/install', 'Install'],
  ['/docs', 'Docs'],
  ['/download', 'Download'],
];

export function MinimalShell({ children }) {
  // Home chrome, pixel theme (2026-12-05 v2). Header: NovaMotion navbar-gallery "Rig.dev" (one centred compact pill:
  // mark, a few links, one action), sticky. Footer: footer-design "Browserbase" + "Dot" (a dither band, then a giant
  // cut-off wordmark) with Annnimate "Dock Footer" spacing; the operator line and legal links stay.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="lp-home min-h-[100svh] overflow-x-clip bg-[#0b0d10] text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-page">
        Skip to content
      </a>
      <header className="lp-topbar fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3" data-scrolled={scrolled ? 'true' : 'false'}>
        <nav aria-label="Main" className="px-nav w-full max-w-[46rem]">
          <Link to="/" aria-label="LogicPacks home" className="mr-auto flex items-center gap-2">
            <Sprite name="bot" scale={2} />
            <span className="px-font text-[17px] text-[#ECE8DF]">LogicPacks</span>
          </Link>
          {NAV_MIN.map(([to, label]) => (
            <Link key={to} to={to} className={`px-nav__l ${to === '/install' || to === '/learn' || to === '/download' || to === '/grants' ? 'hidden sm:inline' : ''}`}>
              {label}
            </Link>
          ))}
          <span className="hidden sm:block"><Link to="/docs/setup" className="px-btn">Get started</Link></span>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="relative">
        <div className="px-dither px-dither--up" style={{ '--c': '#12151a' }} aria-hidden="true" />
        <div className="px-wordmark-wrap bg-[#12151a]">
          <div aria-hidden="true" className="px-wordmark pt-6">LOGICPACKS</div>
          <div className="lp-foot mx-auto max-w-site border-t border-[#2a2f38] px-5 py-7 font-mono text-[12px] text-[#8C8A85] sm:px-8">
            <p>&copy; LogicPacks, TechRealm, {COMPANY.name}, {COMPANY.city}<span className="mt-2 block sm:ml-4 sm:mt-0 sm:inline"><Email address="hello@logicpacks.io" className="hover:text-ink" /></span></p>
            <nav aria-label="Footer" className="lp-foot__links">
              <Link to="/learn" className="hover:text-ink">Learn</Link>
              <Link to="/install" className="hover:text-ink">Install</Link>
              <Link to="/build" className="hover:text-ink">Build</Link>
              <Link to="/grants" className="hover:text-ink">Grants</Link>
              <Link to="/about" className="hover:text-ink">About</Link>
              <Link to="/funding" className="hover:text-ink">Funding</Link>
              <Link to="/numbers" className="hover:text-ink">Numbers</Link>
              <Link to={LINKS.privacy} className="hover:text-ink">Privacy</Link>
              <Link to={LINKS.terms} className="hover:text-ink">Terms</Link>
              <Link to="/trust" className="hover:text-ink">Trust</Link>
              <a href={COMPANY.whatsappUrl} className="hover:text-ink">WhatsApp</a>
              <a href="/llms.txt" className="hover:text-ink">llms.txt</a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function LabShell({ children, bare = false }) {
  return (
    <div className={`overflow-x-clip bg-[#0f0f0e] text-ink ${bare ? 'flex min-h-[100svh] flex-col' : 'min-h-screen'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-page">
        Skip to content
      </a>
      <header className={`${bare ? 'absolute' : 'fixed border-b border-line/60 bg-[#0f0f0e]/80 backdrop-blur'} inset-x-0 top-0 z-40`}>
        <nav aria-label="Main" className="mx-auto flex h-14 max-w-site items-center gap-3 px-4 sm:gap-7 sm:px-8">
          <Link to="/" aria-label="LogicPacks home" className="mr-auto flex items-center">
            <Logo />
          </Link>
          {NAV.map(([to, label]) => (
            <Link key={to} to={to} aria-label={label} className={`whitespace-nowrap text-[13px] text-muted hover:text-ink sm:text-[14px]`}>
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main" className={bare ? 'flex flex-1 flex-col' : ''}>{children}</main>
      {bare ? null : <PhoneSubnav />}
      <footer className={bare ? '' : 'border-t border-line'}>
        <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-[12px] text-faint sm:px-8">
          <p><span style={serif} className="mr-3 block text-[15px] italic text-muted sm:inline">{BUNDLE_LINE}</span>© LogicPacks · TechRealm · {COMPANY.name}, {COMPANY.city}</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-4">
            <Link to="/learn" className="hover:text-ink">Learn</Link>
            <Link to="/install" className="hover:text-ink">Install</Link>
            <Link to="/build" className="hover:text-ink">Build</Link>
            <Link to="/grants" className="hover:text-ink">Grants</Link>
            <Link to="/about" className="hover:text-ink">About</Link>
              <Link to="/funding" className="hover:text-ink">Funding</Link>
              <Link to="/numbers" className="hover:text-ink">Numbers</Link>
            <Link to="/pricing" className="hover:text-ink">Pricing</Link>
            <Link to="/thesis" className="hover:text-ink">Thesis</Link>
            <Link to="/spaces" className="hover:text-ink">Spaces</Link>
            <a href="https://pypi.org/project/logicpacks/" className="hidden hover:text-ink sm:inline">PyPI</a>
            <a href="https://github.com/Tech-Realm/pack-protocol" className="hidden hover:text-ink sm:inline">Pack Protocol</a>
            <a href="/llms.txt" className="hover:text-ink">llms.txt</a>
            <Link to="/overview" className="hidden hover:text-ink sm:inline">Workspace app</Link>
            <Link to={LINKS.privacy} className="hover:text-ink">Privacy</Link>
            <Link to={LINKS.terms} className="hover:text-ink">Terms</Link>
            <Email address="hello@logicpacks.io" className="hover:text-ink" />
            <a href={COMPANY.whatsappUrl} className="hidden hover:text-ink sm:inline">WhatsApp</a>
            <Link to="/trust" className="hover:text-ink">Trust</Link>
            <Link to="/changelog" className="hidden hover:text-ink sm:inline">Changelog</Link>
            <Link to="/status" className="hidden hover:text-ink sm:inline">Status</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

// Phones (Waleed 2026-12-06: "many pages are too text heavy for mobile"): a long section body shows its first lines and
// a "Show more" button; the full text stays in the HTML (agents, search, the md twins). Desktop is unchanged.
export function More({ children, className = '' }) {
  const [open, setOpen] = useState(false);
  const [short, setShort] = useState(false);
  const body = useRef(null);
  useEffect(() => {
    const el = body.current;
    if (el && el.scrollHeight <= el.clientHeight + 24) setShort(true);
  }, []);
  return (
    <div className={`lp-more ${className}`} data-open={open ? 'true' : 'false'} data-short={short ? 'true' : 'false'} onFocusCapture={() => setOpen(true)}>
      <div ref={body} className="lp-more__body">{children}</div>
      <button type="button" className="lp-more__btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? 'Show less' : 'Show more'}
      </button>
    </div>
  );
}

export function Section({ id, n, label, title, aside, children }) {
  return (
    <section id={id} data-sublabel={label} className="lp-sec scroll-mt-28 border-t border-line">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-12 sm:px-8 sm:py-20 md:grid-cols-12 md:py-28">
        <div className="md:col-span-4">
          <Label n={n}>{label}</Label>
          <h2 style={serif} className="mt-4 text-[30px] leading-[1.05] text-ink sm:mt-6 sm:text-[52px]">
            {title}
          </h2>
          {aside && <div className="mt-6">{aside}</div>}
        </div>
        <div className="min-w-0 md:col-span-8 md:pt-10"><More>{children}</More></div>
      </div>
    </section>
  );
}

// Phones: a short sticky row of section chips for long pages (built from the page's sections after load; it is fixed,
// so it never moves the page).
export function PhoneSubnav() {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [cur, setCur] = useState('');
  const strip = useRef(null);
  useEffect(() => {
    const secs = [...document.querySelectorAll('main section[id][data-sublabel]')];
    if (secs.length < 4) return undefined;
    setItems(secs.map((s) => [s.id, s.dataset.sublabel]));
    const on = () => {
      setShow(window.scrollY > 420);
      let c = '';
      for (const s of secs) if (s.getBoundingClientRect().top < 140) c = s.id;
      setCur(c);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    const a = strip.current?.querySelector('[aria-current="true"]');
    if (a && strip.current.scrollTo) strip.current.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
  }, [cur]);
  if (!items.length) return null;
  return (
    <nav aria-label="Sections" className="lp-subnav" data-show={show ? 'true' : 'false'}>
      <div ref={strip} className="lp-chips">
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="lp-chip" aria-current={cur === id ? 'true' : undefined}>{label}</a>
        ))}
      </div>
    </nav>
  );
}
