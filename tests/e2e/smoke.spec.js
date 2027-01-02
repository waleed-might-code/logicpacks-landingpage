import { test, expect } from '@playwright/test';
import { INFRA, hashedHits } from '../lib/hashed-words.js';

// Flip with EXPERT_PORTRAITS_READY in src/site.js.
const PORTRAITS = false; // portraits were removed with Request assistance (0.1.14)
const EXPERT_IDS = ['ingrid-solberg', 'tomas-reyes', 'anika-rao', 'jonas-weber', 'kofi-mensah', 'lea-moreau', 'yuna-park', 'karim-haddad'];

test.describe('LogicPacks landing: smoke', () => {
  // The registry proxy (functions/api) only runs on Cloudflare; locally answer with the live registry's current shape.
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/stats', (r) => r.fulfill({ json: { headline: { verified_outcomes_L2plus: 0, human_verified_L3plus: 0 } } }));
    await page.route('**/api/spaces**', (r) => r.fulfill({ json: { spaces: [] } }));
  });

  // The home page is the static landing (landing/index.html, scripts/landing-home.mjs) since 2026-12; /overview 301s to /how-it-works in production.
  test('home: the hero, the five workspace chapters, Research and Start, and nothing private in the text', async ({ page }) => {
    await page.goto('/');
    // The h1's visible words rotate; its accessible name stays fixed.
    await expect(page.getByRole('heading', { level: 1, name: 'Ready-to-use workspaces for the agentic era.' })).toBeVisible();
    // One chapter heading shows at a time; the chapter buttons name all five.
    await expect(page.locator('#inside .chap li button')).toHaveText(['Agentic coding', 'Collaborative', 'Frontier GPUs', 'Creative Studio', 'Access you control']);
    await expect(page.locator('main [data-start]')).toHaveAttribute('href', 'https://machines.techrealm.online/');
    await expect(page.locator('main a.btn.ghost')).toHaveAttribute('href', '/research/');
    await expect(page.locator('#bg')).toHaveAttribute('aria-hidden', 'true');
    // Public-text rules: no funders, own costs, spending limits, hardware or places.
    await expect(page.locator('body')).not.toContainText(/Pakistan|power cut|bare-metal|funded by|funder|our costs|spending limit/i);
    expect(hashedHits(await page.locator('body').innerText(), INFRA)).toEqual([]);   // no hardware model (tests/lib/hashed-words.js)
  });

  test('the films, posters and portraits are served', async ({ request }) => {
    const files = [
      ['/launch.mp4', 'video/mp4'],
      ['/launch.jpg', 'image/jpeg'],
      ['/together.mp4', 'video/mp4'],
      ['/together.jpg', 'image/jpeg'],
      ['/every-app.mp4', 'video/mp4'],
      ['/every-app.jpg', 'image/jpeg'],
      ['/bg/fluted.webm', 'video/webm'],
      ['/bg/fluted.mp4', 'video/mp4'],
      ['/bg/fluted.jpg', 'image/jpeg'],
      ['/bg/wave.webm', 'video/webm'],
      ['/bg/wave.mp4', 'video/mp4'],
      ['/bg/wave.jpg', 'image/jpeg'],
      ...(PORTRAITS ? EXPERT_IDS.map((id) => [`/experts/${id}.webp`, 'image/webp']) : []),
    ];
    for (const [path, type] of files) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type'], path).toContain(type);
    }
  });

  test('the agent docs and installers are served as text, not the SPA fallback', async ({ request }) => {
    for (const path of ['/setup.md', '/spaces.md', '/packs.md', '/keys.md', '/sharing.md', '/security.md', '/workspace-setup.md', '/workspace-safety.md', '/lp.sh', '/lp.ps1', '/spaces.json']) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(await response.text(), path).not.toContain('<!DOCTYPE html>');
    }
  });

  test('home: Copy gives the agent setup prompt', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await expect(page.locator('#agentPrompt')).toContainText('https://logicpacks.io/setup.md');
    await page.locator('#cpBtn').click();
    await expect(page.locator('#cpBtn')).toHaveText('Copied');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(/^Read https:\/\/logicpacks\.io\/setup\.md and set me up on LogicPacks/);
  });

  test('home: reduced motion keeps the background still and hides the Pause button', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Ready-to-use workspaces for the agentic era.' })).toBeVisible();
    await expect(page.locator('#bg')).not.toHaveAttribute('autoplay', /.*/);
    expect(await page.$eval('#bg', (v) => v.paused)).toBe(true);
    await expect(page.locator('#stillB')).toBeHidden();
    await context.close();
  });

  test('home: Pause motion stops the background and is kept for the next visit', async ({ page }) => {
    await page.goto('/');
    const b = page.locator('#stillB');
    await expect(b).toHaveAttribute('aria-pressed', 'false');
    await b.click();
    await expect(b).toHaveText('Play motion');
    await expect(page.locator('html')).toHaveClass(/\bstill\b/);
    expect(await page.$eval('#bg', (v) => v.paused)).toBe(true);
    await page.reload();
    await expect(page.locator('#stillB')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#stillB').click();
    await expect(page.locator('#stillB')).toHaveText('Pause motion');
  });

  for (const [path, heading] of [['/privacy', 'What the registry stores'], ['/terms', 'Law']]) {
    test(`${path} is real HTML that reads without JavaScript`, async ({ request, browser }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('Operated by Al Jash Trading (Establishment), Abu Dhabi, since 1994');
      expect(html).toContain('CN-1030597');
      expect(html).toContain(heading);
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await context.close();
    });
  }

  for (const [path, md, phrase] of [
    ['/how-it-works', '/how-it-works.md', 'Give your agent capabilities, not just tools.'],
    ['/learn', '/learn.md', 'Learn to build with AI agents.'],
    ['/learn/mcp', '/learn/mcp.md', 'What is MCP, and how do agents use tools?'],
    ['/about', '/about.md', "Why it's called LogicPacks"],
    ['/thesis', '/thesis.md', 'An answer is not an outcome.'],
    ['/pricing', '/pricing.md', 'Free to start.'],
    ['/protocol', '/protocol.md', 'Pack Protocol'],
  ]) {
    test(`${path} reads without JavaScript and has a markdown twin`, async ({ request, browser }) => {
      const html = await (await request.get(path)).text();
      expect(html).toContain(phrase);
      expect(html).toContain('CN-1030597');
      expect(html).toContain(`type="text/markdown" href="https://logicpacks.io${md}"`);
      expect(html).toContain('"foundingDate":"1994"');
      const twin = await (await request.get(md)).text();
      expect(twin).toContain(phrase);
      expect(twin).toContain('Al Jash Trading');
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await context.close();
    });
  }

  test('/ (the static landing) reads without JavaScript and points agents at its markdown twin', async ({ request, browser }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('aria-label="Ready-to-use workspaces for the agentic era."');
    expect(html).toContain('type="text/markdown" href="https://logicpacks.io/index.md"');
    expect(html).toContain('<link rel="canonical" href="https://logicpacks.io/">');
    const twin = await (await request.get('/index.md')).text();
    expect(twin).toContain('## LogicPacks in brief');
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' })).toBeVisible();
    await context.close();
  });

  // /spaces is the creators directory, answered by functions/_middleware.js on Cloudflare (no static page to test here); its twin is /spaces-list.md.

  // /v2 (the old workspace-app page) 301s to / in production (src/agent.js OLD_REDIRECTS); its e2e test was removed 2026-12-06.

  test('one fetch of the homepage (markdown) carries the Spaces facts first', async ({ request }) => {
    const md = await (await request.get('/index.md')).text();
    const top = md.split('\n').slice(0, 90).join('\n'); // 90: the lead and Who it is for come first (2026-12-06)
    for (const text of ['## LogicPacks in brief', 'Detail pages', 'TechRealm', 'Al Jash Trading', 'CN-1030597', 'https://logicpacks.io/setup.md', 'lp.sh', '…***', 'https://logicpacks.io/keys.md', 'https://logicpacks.io/llms-full.txt']) {
      expect(top).toContain(text);
    }
    expect(md).not.toMatch(/\]\(\/[^/]/);
  });

  test('llms.txt and about.md give agents the plain facts', async ({ request }) => {
    const llms = await (await request.get('/llms.txt')).text();
    expect(llms).toMatch(/^# LogicPacks\n\n(\*\*This is a preview build[^\n]*\n\n)?> /);
    expect(llms).toContain('[About LogicPacks](/about.md)');
    expect(llms).toContain('[Setup](/setup.md)');
    const about = await (await request.get('/about.md')).text();
    for (const text of ['since 1994', 'CN-1030597', '## What it includes', 'lp run', 'Workspace app (earlier product)']) {
      expect(about).toContain(text);
    }
  });

  test('home, /how-it-works, /learn, /docs and a doc load with no console errors', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Ready-to-use workspaces for the agentic era.' })).toBeVisible();
    await page.goto('/how-it-works');
    await expect(page.locator('#keys')).toBeVisible();
    await page.goto('/learn');
    await page.getByTestId('lessons').getByRole('link', { name: /What is an ADE/ }).click();
    await expect(page).toHaveURL(/\/learn\/ade-vs-ide$/);
    await expect(page.getByTestId('try-it')).toBeVisible();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs' }).first().click();
    await expect(page).toHaveURL(/\/docs$/);
    await page.getByRole('link', { name: /^keys\.md/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Keys' })).toBeVisible();
    await page.goto('/docs/setup');
    await expect(page.getByRole('heading', { level: 1, name: 'LogicPacks setup guide' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('the maintainers\' posts on /how-it-works load X embeds lazily', async ({ page }) => {
    await page.goto('/how-it-works');
    expect(await page.locator('script[src*="platform.twitter.com"]').count()).toBe(0);
    await page.locator('#flood').scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator('script[src*="platform.twitter.com"]').count()).toBeGreaterThan(0);
  });





  test('/how-we-host: host-neutral uptime page, pixel charts, no overflow on a phone', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/how-we-host');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hosted by LogicPacks.');
    await expect(page.getByTestId('host-stamp')).toContainText('Uptime data:');
    await expect(page.getByTestId('uptime-days').locator('svg rect').first()).toBeAttached();
    // A tap on a chart shows that day's value.
    await page.getByTestId('uptime-days').locator('svg').tap({ position: { x: 300, y: 40 } });
    await expect(page.getByTestId('uptime-days')).toContainText(/up .* h|no record/);
    await expect(page.locator('body')).not.toContainText(/Pakistan|power cut|bare-metal|gateway/i);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // Loaded directly it hydrates the prerendered page with no mismatch.
    expect(errors.filter((e) => /#418|#423|#425|Hydration/i.test(e))).toEqual([]);
    await ctx.close();
  });

  // /grants is the landing folder page (landing/grants/index.html) since 2026-12-18; Pages serves it for /grants, vite preview for /grants/.
  test('/grants: how grants work, what you get, apply links, on a phone with no overflow', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/grants/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveTitle(/LogicPacks grants/);
    await expect(page.getByRole('heading', { level: 2, name: 'How grants work.' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'What you get' })).toBeVisible();
    await expect(page.locator('#grants').getByRole('link', { name: 'Apply for a grant' })).toHaveAttribute('href', '/access');
    await expect(page.locator('body')).toContainText('We never ask for a payment method for a grant.');
    await expect(page.locator('body')).not.toContainText(/Pakistan|power cut|bare-metal|funded by|funder|our costs/i);
    expect(hashedHits(await page.locator('body').innerText(), INFRA)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
    expect((await page.request.get('/grants.md')).status()).toBe(200);
    await ctx.close();
  });

  // No public packs since 24 Dec 2026 (the old packs were archived): /packs is one calm block.
  test('/packs: packs are coming back, links to workspaces and docs; an old pack address gets a note', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/packs');
    const empty = page.getByTestId('packs-empty');
    await expect(empty.getByRole('heading', { level: 1 })).toHaveText('Packs');
    await expect(empty).toContainText('Packs are coming back soon.');
    await expect(empty.getByRole('link', { name: 'Open your workspaces' })).toHaveAttribute('href', 'https://machines.techrealm.online/');
    await expect(page.getByTestId('pack-row')).toHaveCount(0);
    await page.goto('/packs?gone=cloudflare/tunnel-quick');
    await expect(empty).toContainText('The pack cloudflare/tunnel-quick is no longer listed.');
    await empty.getByRole('link', { name: 'Read the docs' }).click();
    await expect(page).toHaveURL(/\/docs$/);
    expect(errors).toEqual([]);
  });

  test('the home footer names LogicPacks by TechRealm and links privacy and terms', async ({ page }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText('LogicPacks by TechRealm');
    for (const [name, href] of [['Start', 'https://machines.techrealm.online/'], ['Sign in', '/access/'], ['Pricing', '/pricing'], ['Docs', '/docs'], ['Grants', '/grants/'], ['Research', '/research/'], ['Terms', '/terms']]) {
      await expect(footer.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
    }
    await footer.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  });

  test('the download page: install lpc, the line for this system, copy, checksums, and the scripts it names', async ({ page, context, request }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/download');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Install lpc.');
    await expect(page).toHaveTitle('Install lpc · LogicPacks');
    // the system is detected after load (Playwright's Desktop Chrome sends a Windows user agent)
    await expect(page.getByRole('tabpanel')).toHaveAttribute('data-os', 'windows');
    await expect(page.getByRole('tab', { name: 'Windows' })).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab', { name: 'Linux' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('curl -fsSL https://logicpacks.io/install.sh | sh');
    await page.getByRole('tab', { name: 'Windows' }).click();
    const win = page.getByRole('tabpanel');
    await expect(win).toContainText('irm https://logicpacks.io/install.ps1 | iex');
    await win.getByRole('button', { name: 'Copy' }).first().click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('irm https://logicpacks.io/install.ps1 | iex');
    await page.getByRole('tab', { name: 'macOS' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('brew install tech-realm/tap/lpc');
    await expect(page.getByTestId('cloud-soon')).toHaveText('Cloud coming soon');
    // the checksums on the page are the files served next to them
    const sh = await (await request.get('/install.sh')).text();
    expect(sh.startsWith('#!/bin/sh')).toBe(true);
    const sum = (await (await request.get('/install.sh.sha256')).text()).split(' ')[0];
    await expect(page.getByTestId('checksums')).toContainText(sum);
    const ps = await request.get('/install.ps1');
    expect(ps.ok()).toBe(true);
    expect(await ps.text()).toContain('uv tool install');
  });

  for (const path of ['/build', '/build/clean-energy', '/install', '/install/git', '/thesis', '/protocol', '/learn', '/learn/share-safely', '/about', '/how-it-works', '/spaces', '/docs', '/docs/keys', '/overview', '/download', '/new', '/story', '/research', '/pricing', '/whats-new']) {
    test(`${path} loads directly (SPA fallback)`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  for (const path of ['/', '/numbers', '/packs/contribute', '/machines/terms', '/build', '/build/clean-energy', '/install', '/install/git', '/install/claude-code', '/thesis', '/protocol', '/learn', '/learn/skills', '/learn/share-safely', '/learn/remix', '/about', '/how-it-works', '/spaces', '/docs', '/docs/setup', '/docs/keys', '/docs/mcp', '/overview', '/download', '/new', '/privacy', '/terms', '/story', '/research', '/pricing']) {
    test(`no horizontal scroll at phone width on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

