import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Nav from './components/Nav';
import Download from './pages/Download';
import Landing from './pages/Landing';
import WhatsNew from './pages/WhatsNew';
import { Privacy, Terms } from './pages/Legal';
import LabShell from './components/LabShell';
import Pricing from './pages/Pricing';
import Story from './pages/Story';
import V2 from './pages/V2';
import Lab from './pages/Lab';
import Spaces from './pages/Spaces';
import Learn from './pages/Learn';
import About from './pages/About';
import Templates from './pages/Templates';
import { CourseIndex, Lesson, TrackIndex } from './pages/Course';
import { resolveLearn } from './tracks';
import { BuildIndex, Goal } from './pages/Build';
import { Guide, InstallIndex } from './pages/Install';
import Leaderboard from './pages/Leaderboard';
import { BOARD_PUBLIC } from './leaderboard';
import NumbersPage from './pages/NumbersPage';
import Contribute from './pages/Contribute';
import { goalBySlug } from './build';
import { DOCS } from './release';
import { guideBySlug } from './install';
import { lessonBySlug } from './course';
import Protocol from './pages/Protocol';
import DeployTerms from './pages/DeployTerms';
import Request from './pages/Request';
import Gpu, { GpuStatus, GpuTerms } from './pages/Gpu';
import Machines from './pages/Machines';
import HowWeHost from './pages/HowWeHost';
import Grants from './pages/Grants';
import PricingLab from './pages/PricingLab';
import Trust from './pages/Trust';
import Reviewers from './pages/Reviewers';
import ForEveryone from './pages/ForEveryone';
import NotFound from './pages/NotFound';
import Status from './pages/Status';
import Start from './pages/Start';
import Deploy from './pages/Deploy';
import Changelog from './pages/Changelog';
import { PackPage, PacksIndex } from './pages/Packs';
import { HERO } from './handover';

// Paths still served by the older layout; anything else unknown is a real 404 (dist/404.html).
// Where this document was loaded (null on the server).
const FIRST_PATH = typeof window === 'undefined' ? '/' : window.location.pathname;
// /research is the static report page (landing/research/index.html); an in-app link to it loads that page.
function ResearchHop() {
  useEffect(() => { window.location.replace('/research/'); }, []);
  return <div className="min-h-screen bg-white" />;
}
function HomeHop() {
  useEffect(() => { window.location.replace('/'); }, []);
  return <div className="min-h-screen bg-[#0f0f0e]" />;
}
const LEGACY = new Set(['/overview', '/new', '/privacy', '/terms', '/pricing-old', '/story', '/releases', '/whats-new']);
import Thesis from './pages/Thesis';
import { DocPage, DocsIndex } from './pages/Docs';

const TITLES = {
  '/': `LogicPacks: ${HERO.category.charAt(0).toLowerCase()}${HERO.category.slice(1).replace(/\.$/, '')}`,
  '/packs': 'Packs · LogicPacks',
  '/learn': 'Free course: learn to build with AI agents · LogicPacks',
  '/how-it-works': 'How LogicPacks works',
  '/about': 'About · LogicPacks',
  '/build': 'What to build: project ideas for the UN SDGs · LogicPacks',
  '/install': 'Install guides: git, Python, Node, agents · LogicPacks',
  '/leaderboard': 'Leaderboard: tokens spent building with AI · LogicPacks',
  '/templates': 'Starter templates · LogicPacks',
  '/protocol': 'Pack Protocol · LogicPacks',
  '/thesis': 'Thesis · LogicPacks',
  '/spaces/all': 'Spaces for teams and agencies · LogicPacks',
  '/docs': 'Docs · LogicPacks',
  '/overview': 'LogicPacks workspace app',
  '/download': 'Install lpc · LogicPacks',
  '/new': 'What\'s new in LogicPacks',
  '/privacy': 'Privacy · LogicPacks by TechRealm',
  '/terms': 'Terms · LogicPacks by TechRealm',
  '/pricing': 'Pricing · LogicPacks',
  '/deploy/terms': 'Terms for deploy · LogicPacks',
  '/gpu': 'GPUs for builders: live prices and grants · LogicPacks',
  '/gpu/status': 'GPU grant status · LogicPacks',
  '/request': 'Your grant request · LogicPacks',
  '/gpu/terms': 'Terms for GPUs · LogicPacks',
  '/machines': 'Workspaces: a Linux computer in the cloud, over plain ssh · LogicPacks',
  '/machines/terms': 'Terms for workspaces · LogicPacks',
  '/how-we-host': 'How we host: hosted by LogicPacks, with uptime · LogicPacks',
  '/grants': 'Grants: compute for your idea · LogicPacks',
  '/trust': 'Why trust it · LogicPacks',
  '/reviewers': 'Review with us · LogicPacks',
  '/numbers': 'Numbers · LogicPacks',
  '/packs/contribute': 'Write one of the first 30 packs · LogicPacks',
  '/status': 'Status · LogicPacks',
  '/start': 'Start on any repo with AI · LogicPacks',
  '/deploy': 'Deploy · LogicPacks',
  '/changelog': 'Changelog · LogicPacks',
  '/for-everyone': 'What happens when you say it · LogicPacks',
  '/research': 'Research · LogicPacks by TechRealm',
  '/story': 'Our story · LogicPacks by TechRealm',
  '/v2': 'The best way for teams and AI agents to work together · LogicPacks by TechRealm',
};

// /docs/<slug>: the doc's own title, the same as the prerendered page ('API and keys · LogicPacks docs'), not '<slug>.md'
// (r2-site-docs-titles-seo-og); an unknown slug is the 404 page.
const docTitle = (slug) => { const d = DOCS.find((x) => x.slug === slug.replace(/\/$/, '')); return d ? `${d.title} · LogicPacks docs` : 'Not found · LogicPacks'; };
// Start each page at the top and give it its own tab title.
function useRouteChrome() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] ?? (pathname.startsWith('/build/') && goalBySlug(pathname.slice(7)) ? `Goal ${goalBySlug(pathname.slice(7)).n}: ${goalBySlug(pathname.slice(7)).name} · What to build · LogicPacks` : pathname.startsWith('/install/') && guideBySlug(pathname.slice(9)) ? `${guideBySlug(pathname.slice(9)).h1} · LogicPacks install guides` : pathname.startsWith('/learn/') && resolveLearn(pathname) ? `${(resolveLearn(pathname).lesson ?? resolveLearn(pathname).track).title} · LogicPacks free course` : pathname.startsWith('/packs/') ? `${pathname.slice(7)} · LogicPacks packs` : pathname.startsWith('/docs/') ? docTitle(pathname.slice(6)) : TITLES['/']);
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
}

export default function App() {
  useRouteChrome();
  // /v2 is the quiet landing being compared with /: its own header and footer.
  const { pathname } = useLocation();
  // logicpacks.io/ is A/B tested (functions/_middleware.js marks <html data-variant>).
    // The home page is the research-lab page (Spaces + Packs); the old A/B pages stay at /v2 and /overview.
  // The real home page is the static landing (scripts/landing-home.mjs). A client-side move to "/" (a logo, a Home link, a
  // Navigate) would render the old home inside the app, so it loads "/" from the server instead. Only a document that was
  // itself served at "/" (prerender, tests, or LANDING_HOME=0) renders the old home here; /home-classic keeps it for rollback.
  if (pathname === '/' && FIRST_PATH !== '/') return <HomeHop />;
  if (pathname === '/' || pathname === '/home-classic') return <Lab />;
  if (pathname === '/packs' || pathname === '/packs/') return <PacksIndex />;
  if (pathname === '/packs/contribute' || pathname === '/packs/contribute/') return <Contribute />;
  if (pathname.startsWith('/packs/')) return <PackPage id={decodeURIComponent(pathname.slice(7).replace(/\/$/, ''))} />;
  if (pathname === '/learn' || pathname === '/learn/') return <CourseIndex />;
  if (pathname.startsWith('/learn/')) {
    const r = resolveLearn(pathname);
    if (!r) return <NotFound />;
    return r.lesson ? <Lesson slug={r.lesson.slug} track={r.track} /> : <TrackIndex track={r.track} />;
  }
  if (pathname === '/build' || pathname === '/build/') return <BuildIndex />;
  if (pathname.startsWith('/build/')) return <Goal slug={pathname.slice(7).replace(/\/$/, '')} />;
  if (pathname === '/install' || pathname === '/install/') return <InstallIndex />;
  if (pathname.startsWith('/install/')) return <Guide slug={pathname.slice(9).replace(/\/$/, '')} />;
  if (BOARD_PUBLIC && (pathname === '/leaderboard' || pathname === '/leaderboard/')) return <Leaderboard />;
  if (pathname === '/how-it-works') return <Learn />;
  if (pathname === '/about') return <About />;
  if (pathname === '/templates') return <Templates />;
  if (pathname === '/protocol') return <Protocol />;
  if (pathname === '/pricing') return <PricingLab />;
  if (pathname === '/deploy/terms') return <DeployTerms />;
  if (pathname === '/gpu' || pathname === '/gpu/') return <Gpu />;
  if (pathname === '/gpu/status') return <GpuStatus />;
  if (pathname === '/request') return <Request />;
  if (pathname === '/gpu/terms') return <GpuTerms />;
  if (pathname === '/machines') return <Machines />;
  if (pathname === '/machines/terms') return <Machines termsOnly />;
  if (pathname === '/how-we-host') return <HowWeHost />;
  if (pathname === '/grants') return <Grants />;
  if (pathname === '/trust') return <Trust />;
  if (pathname === '/reviewers') return <Reviewers />;
  if (pathname === '/numbers') return <NumbersPage />;
  if (pathname === '/for-everyone') return <ForEveryone />;
  if (pathname === '/status') return <Status />;
  if (pathname === '/start') return <Start />;
  if (pathname === '/download' || pathname === '/download/') return <Download />;
  if (pathname === '/deploy') return <Deploy />;
  if (pathname === '/changelog') return <Changelog />;
  if (pathname === '/thesis') return <Thesis />;
  if (pathname === '/spaces/all') return <Spaces />;   // /spaces is the creators directory (functions/_directory.js)
  if (pathname === '/docs') return <DocsIndex />;
  if (pathname.startsWith('/docs/')) return <DocPage slug={pathname.slice(6).replace(/\/$/, '')} />;
  if (pathname === '/v2') return <V2 />;
  // /terms and /privacy wear the site's one header and footer (Workspaces, Pricing, Docs, Grants, Sign in), not the old workspace app's
  // (e2e r2-site-terms-privacy-old-app-header: its Docs, Getting started and Open source led to the earlier product).
  if (pathname === '/terms' || pathname === '/terms/') return <LabShell><div className="pt-16"><Terms /></div></LabShell>;
  if (pathname === '/privacy' || pathname === '/privacy/') return <LabShell><div className="pt-16"><Privacy /></div></LabShell>;
  if (!LEGACY.has(pathname.replace(/\/$/, '') || '/')) return <NotFound />;
  return (
    <div className="min-h-screen overflow-x-clip bg-page text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-page"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" className="pt-[72px]">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/overview" element={<Landing />} />
          <Route path="/new" element={<WhatsNew />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/research" element={<ResearchHop />} />
          <Route path="/story" element={<Story />} />
          <Route path="/releases" element={<Navigate to="/new" replace />} />
          <Route path="/whats-new" element={<Navigate to="/new" replace />} />
          {/* The old marketplace routes are gone; send any deep link home. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
