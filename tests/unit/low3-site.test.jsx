// Low-bug sweep round 2-5, site pages (e2e-swarm/triage/batches/site.tsv on low3/site). Each block names its bug file and fails on ff7e658.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { LEAD } from '../../src/handover';
import { BUYS, GIVES, TIME } from '../../src/hosted';
import { PAID_TIER_WAITLIST, PAID_TIER_NOTE } from '../../src/computeNotice';
import { TERMS as DEPLOY_TERMS } from '../../src/deployTerms';
import { MACHINES, MACHINE_DURABILITY } from '../../src/machines';
import { GPU_TERMS, IMAGES, SAFETY } from '../../src/gpu';
import { summarize } from '../../functions/_gpuPrices.js';
import { docMarkdown } from '../../src/docs';
import * as agent from '../../src/agent';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const file = (p) => readFileSync(p, 'utf8');
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('home page claims (landing/index.html)', () => {
  const home = file('landing/index.html');
  it('r2-site-home-gemini-cli-claim-vs-images: no Gemini CLI "installed and ready" claim', () => {
    expect(home).not.toMatch(/Gemini CLI/);   // the text claim and the chip
    expect(LEAD.what).not.toMatch(/Gemini CLI/);
  });
  it('r2-site-home-2s-claim-vs-research: the speed line matches the research figure', () => {
    expect(home).not.toMatch(/in about 2 seconds|under 2 seconds/);
    expect(home).toContain('about 2.5 seconds');
  });
  it('r5-site-home-gpu-on-request-vs-gpu: no "on request" label on GPU chips', () => {
    expect(home).not.toMatch(/<small>on request/);
  });
  it('r5-site-home-magi-deepseek-chips: no Magi chip', () => {
    expect(home).not.toMatch(/>Magi</);
  });
  it('r2-site-mobile-tap-targets-small: phone header and footer links are 44 px tall', () => {
    expect(home).toMatch(/@media\(max-width:640px\)\{[^\n]*\.nav nav a\{[^}]*min-height:44px/);
  });
});

describe('pricing, billing and waitlist words', () => {
  it('r5-billing-video-estimate-36-vs-31: a 5 second video is about 31 credits, the same on /pricing and the grants page', () => {
    expect(JSON.stringify([BUYS, GIVES])).not.toContain('about 36');
    expect(JSON.stringify(BUYS)).toContain('about 31');
    expect(file('landing/grants/index.html')).toContain('A 5 second video uses about 31.');
  });
  it('r2-billing-gpu-credit-rate-three-ways: no single dated GPU rate that disagrees with Billing', () => {
    const gpu = BUYS.find((r) => r[0] === 'GPU credits')[2];
    expect(gpu).not.toMatch(/about 47|about 8 \(/);
    expect(gpu).toMatch(/Billing show today's rate/);
  });
  it('r2-site-llms-txt-waitlist-vs-paid-offers: the waitlist is only the global servers; credits and the $1 plan are on sale', () => {
    expect(PAID_TIER_WAITLIST).not.toMatch(/^Paid tier/);
    expect(PAID_TIER_NOTE).toMatch(/credits and the \$1 plan are on \/pricing/);
    expect(agent.llmsTxt()).not.toMatch(/Paid tier on global servers/);
  });
  it('r3-site-deploy-waitlist-country-text: no "opens in your country"', () => {
    expect(JSON.stringify(DEPLOY_TERMS)).not.toMatch(/in your country/);
  });
  it('r2-billing-free-tier-wording-40h-missing: Free names its hours; grant time says it is plan time', () => {
    expect(TIME.free).toMatch(/^\d+ active hours a month on the Free plan/);
    expect(TIME.grant).toMatch(/plan time while the grant lasts/);
  });
  it('r2-site-invite-code-goes-to-paid-checkout: the pricing "get a plan" button opens the account page', () => {
    at('/pricing');
    expect(screen.getByTestId('get-plan')).toHaveAttribute('href', '/access/');
  });
  it('r2-site-grants-terms-contradictions: the GPU terms say their 24 h target is for the GPU form only; /grants keeps no fixed time', () => {
    expect(GPU_TERMS.join(' ')).toMatch(/GPU grant applications \(this form\) within 24 hours[^']*other grants on \/grants[^']*no fixed answer time/);
    expect(JSON.stringify(GIVES)).not.toMatch(/within \d+ hours/);
  });
  it('r2-site-mobile-waitlist-input-anchor: the waitlist field keeps a usable width and #paid clears the fixed header', () => {
    const { container } = at('/deploy');
    expect(container.querySelector('input[type="email"]').className).toMatch(/min-w-\[13rem\]/);
    expect(container.querySelector('#paid').className).toMatch(/scroll-mt-24/);
  });
});

describe('grants and research pages', () => {
  const grants = file('landing/grants/index.html');
  const research = file('landing/research/index.html');
  it('r2-site-grants-svg-use-mark-broken: the mark is referenced on the page itself (/grants/#mark), so it draws', () => {
    expect(grants).not.toContain('href="/grants#mark"');
    expect(grants).toContain('href="/grants/#mark"');
  });
  it('r3-site-small-copy-mistakes: the banner names what grants give today; the value page shows $19.99 as $19.99', () => {
    expect(grants).not.toMatch(/domains, AI keys, managed apps/);
    const line = file('landing/value/index.html').split('\n').find((l) => l.includes('const usd = v =>'));
    const usd = new Function(`${line.trim()} return usd;`)();
    expect(usd(19.99)).toBe('$19.99');
    expect(usd(239.88)).toBe('$239.88');
  });
  it('r3-site-nav-inconsistent-stale-download: grants footer GitHub is the CLI repo; research header has Pricing and Sign in', () => {
    expect(grants).not.toContain('href="https://github.com/Tech-Realm/logicpacks"');
    expect(research).toMatch(/<div class="top">[\s\S]*?href="\/pricing"[\s\S]*?href="\/access\/"[\s\S]*?<\/div>/);
  });
  it('r2-site-docs-titles-seo-og: /grants/ has a canonical, an og:image and a markdown alternate; research has its .md alternate', () => {
    expect(grants).toContain('<link rel="canonical" href="https://logicpacks.io/grants/">');
    expect(grants).toMatch(/property="og:image"/);
    expect(grants).toContain('href="https://logicpacks.io/grants.md"');
    expect(research).toContain('href="https://logicpacks.io/research.md"');
  });
  it('r2-site-sitemap-research-missing-grants-redirect: the sitemap lists /research/ and /grants/ (with the slash)', () => {
    const s = file('scripts/prerender.mjs');
    expect(s).toMatch(/existsSync\(`landing\$\{path\}\/index\.html`\)/);
    expect(s).toContain('/research/</loc>');
  });
  it('r2-site-research-cli-link-old-repo: the report links the CLI repo', () => {
    expect(file('research/lpws-report.md')).not.toMatch(/Tech-Realm\/logicpacks(?!-)/);
  });
  it('r4-site-research-cloud-coming-soon-copy: methodology no longer says the cloud host is coming soon', () => {
    expect(agent.researchMarkdown()).not.toMatch(/coming soon/i);
  });
  it('r4-site-research-figures-overflow-mobile: figures say they scroll on phones', () => {
    expect(research).toMatch(/\.figbox::before\{content:"Swipe sideways/);
  });
});

describe('site header, footer and titles', () => {
  it('r2-site-mobile-subpage-header-no-menu: Docs stays in the phone header (not md-only); the footer links Docs', () => {
    const { container } = at('/pricing');
    const nav = container.querySelector('header nav[aria-label="Main"]');
    const docs = [...nav.querySelectorAll('a')].find((a) => a.textContent === 'Docs');
    expect(docs.className).not.toMatch(/hidden/);
    expect([...container.querySelectorAll('footer a')].map((a) => a.textContent)).toContain('Docs');
  });
  it('r2-gpu-gpu-page-320-start-clipped: phones get a smaller Start pill and no wordmark in the header', () => {
    const css = file('src/index.css');
    expect(css).toMatch(/@media \(max-width: 479px\) \{[\s\S]*\.lp-brand span \{ display: none; \}[\s\S]*\.lp-bar__go \{ height: 36px;/);
  });
  it('r3-site-nav-inconsistent-stale-download: no Download (earlier app) link in the site header or footer', () => {
    const { container } = at('/how-we-host');
    expect([...container.querySelectorAll('header a, footer a')].filter((a) => a.getAttribute('href') === '/download')).toEqual([]);
    cleanup();
    const p = at('/pricing');
    expect([...p.container.querySelectorAll('footer a')].map((a) => a.textContent)).not.toContain('Workspace app');
  });
  it('r2-site-docs-titles-seo-og: a doc tab title is the doc title, not "<slug>.md"', () => {
    at('/docs/setup');
    expect(document.title).not.toMatch(/setup\.md/);
    expect(document.title).toMatch(/· LogicPacks docs$/);
  });
});

describe('GPU page', () => {
  it('r2-gpu-default-image-lp-undocumented: the default lp image is listed', () => {
    expect(IMAGES[0][0]).toBe('lp');
    expect(SAFETY.join(' ')).toMatch(/allowlist \(lp, pytorch/);
  });
  it('r2-site-gpu-vram-a100-h200-wrong: VRAM is the card size, not the provider median', () => {
    const offers = (gb) => gb.map((g, i) => ({ dph_total: 1 + i, gpu_ram: g * 1024 }));
    expect(summarize('H200', offers([140, 140])).vram_gb).toBe(141);
    expect(summarize('L40S', offers([45, 45])).vram_gb).toBe(48);
    expect(summarize('A100 SXM4', offers([80, 80, 40])).vram_gb).toBe(80);
    expect(summarize('RTX 3090', offers([24])).vram_gb).toBe(24);
  });
  it('r2-site-gpu-form-raw-fetch-error: a network failure shows plain words, not "Failed to fetch"', async () => {
    window.history.pushState({}, '', '/gpu#apply');
    at('/gpu');
    const form = await screen.findByTestId('grant-form');
    vi.stubGlobal('fetch', (u, o) => (o?.method === 'POST' ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve(new Response('{}', { status: 200 }))));
    fireEvent.change(document.querySelector('[name="idea"]'), { target: { value: 'A speech model for crop advice in Urdu, on open data.' } });
    fireEvent.change(document.querySelector('[name="github"]'), { target: { value: 'https://github.com/example/project' } });
    fireEvent.submit(form);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).not.toMatch(/Failed to fetch/);
    expect(alert.textContent).toMatch(/could not reach LogicPacks/);
    window.history.pushState({}, '', '/');
  });
  it('r2-gpu-gpu-html-stale-prices: the table says it is a snapshot and links the live /gpu.md', () => {
    const { container } = at('/gpu');
    expect(container.textContent).toMatch(/shows the prices of the time above/);
    expect(container.querySelector('a[href="/gpu.md"]')).not.toBeNull();
  });
});

describe('docs, machines, how-we-host, privacy', () => {
  it('r2-site-updating-md-404: setup links no missing updating.md', () => {
    expect(docMarkdown('setup')).not.toContain('updating.md');
  });
  it('r2-site-machines-storage-cost-contradiction: storage counts what is stored, a stopped workspace uses no compute credits', () => {
    const t = MACHINES.credits.join(' ');
    expect(t).not.toMatch(/a stopped workspace costs nothing/);
    expect(t).toMatch(/not the size of the disk/);
  });
  it('r2-site-machines-terms-literal-backticks: no markdown backticks in text shown as plain HTML', () => {
    expect(MACHINE_DURABILITY.join(' ')).not.toContain('`');
  });
  it('r2-site-uptime-howwehost-vs-status: how-we-host says why the status page figure differs', () => {
    const { container } = at('/how-we-host');
    if (container.querySelector('[data-testid="uptime-days"]')) expect(container.textContent).toMatch(/status page measures on its own/);
    expect(file('src/pages/HowWeHost.jsx')).toMatch(/status page measures on its own/);
  });
  it('r2-site-privacy-missing-cloudflare-rum: privacy discloses the page-load report', () => {
    const { container } = at('/privacy');
    expect(container.querySelector('#speed')).not.toBeNull();
    expect(container.textContent).toMatch(/cdn-cgi\/rum/);
  });
  it('r4-site-meta-pixel-optout-localstorage: Turn off removes what the pixel kept in storage', async () => {
    const MEASURE = JSON.parse(file('measure.config.json'));
    expect(file('scripts/measure/measure.js')).toMatch(/'multiFbc', 'lastExternalReferrer', 'lastExternalReferrerTime'/);
    if (!MEASURE.on) return;
    localStorage.setItem('multiFbc', 'fb.1.1.zzz'); localStorage.setItem('lastExternalReferrer', 'empty'); localStorage.setItem('lastExternalReferrerTime', '1');
    at('/privacy');
    fireEvent.click(await screen.findByRole('button', { name: 'Turn off' }));
    await waitFor(() => expect(localStorage.getItem('lp-ads')).toBe('no'));
    for (const k of ['multiFbc', 'lastExternalReferrer', 'lastExternalReferrerTime']) expect(localStorage.getItem(k), k).toBeNull();
    localStorage.clear();
  });
});

describe('space pages', () => {
  it('r2-packs-profile-md-json-404-jsonld-version: /u/<handle>.md and .json lead to the /@handle twins', async () => {
    const { spaceRoute } = await import('../../functions/_space.js');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 404 })));
    const env = { ASSETS: { fetch: async () => new Response('<html></html>', { status: 200 }) } };
    for (const ext of ['md', 'json']) {
      const r = await spaceRoute(new Request(`https://logicpacks.io/u/lpqa_x1.${ext}`, { headers: { Accept: 'text/html' } }), env);
      expect(r && r.status, ext).toBe(301);
      expect(r.headers.get('Location')).toBe(`https://logicpacks.io/@lpqa_x1.${ext}`);
    }
  });
  it('r5-packs-handle-page-empty-state-avatar-404: the avatar probe asks ?has=1 (no 404), and an empty space says so', async () => {
    const s = file('public/space/space.js');
    expect(s).not.toMatch(/fetch\('\/api\/avatar\/' \+ S\.handle, \{ method: 'HEAD'/);
    expect(s).toContain('has no public packs yet.');
    const { avatarRoute } = await import('../../functions/_avatar.js');
    const db = { prepare: () => ({ bind: () => ({ first: async () => null, run: async () => ({}) }), run: async () => ({}) }), exec: async () => ({}) };
    const r = await avatarRoute(new Request('https://logicpacks.io/api/avatar/lpqa_x1?has=1'), { EV_DB: db });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ has: false });
  });
});
