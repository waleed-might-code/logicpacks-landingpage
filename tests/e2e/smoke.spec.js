import { test, expect } from '@playwright/test';

// Flip with EXPERT_PORTRAITS_READY in src/site.js.
const PORTRAITS = false; // portraits were removed with Request assistance (0.1.14)
const EXPERT_IDS = ['ingrid-solberg', 'tomas-reyes', 'anika-rao', 'jonas-weber', 'kofi-mensah', 'lea-moreau', 'yuna-park', 'karim-haddad'];

test.describe('LogicPacks landing: smoke', () => {
  // The registry proxy (functions/api) only runs on Cloudflare; locally answer with the live registry's current shape.
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/stats', (r) => r.fulfill({ json: { headline: { verified_outcomes_L2plus: 0, human_verified_L3plus: 0 } } }));
    await page.route('**/api/spaces**', (r) => r.fulfill({ json: { spaces: [] } }));
  });

  test('/overview (workspace app) is the hero, the launch film, every-app, three rows and a closing line', async ({ page }) => {
    await page.goto('/overview');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Agents and people, one workspace.');
    // The launch film loads over its poster and offers its voiceover.
    await expect(page.getByTestId('media-video').first()).toHaveCSS('opacity', '1', { timeout: 15_000 });
    await expect(page.getByRole('button', { name: 'Play with sound' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Work together.',
      'How it compares. Built only for people and agents working together.',
      /Every app, every agent, one machine\./,
      'Delegate with guardrails.',
      'Works with your agent.',
      'Where it runs.',
      /Developed by TechRealm\. Operated by Al Jash Trading, Abu Dhabi\. Since 1994\./,
    ]);
    // Row 1 clip plays too.
    const together = page.locator('#together [data-testid="media-video"]');
    await together.scrollIntoViewIfNeeded();
    await expect(together).toHaveCSS('opacity', '1', { timeout: 15_000 });
    await expect(page.getByTestId('goal-diagram')).toBeVisible();
    await expect(page.getByTestId('agent-tile')).toHaveCount(19);
    await expect(page.locator('[data-testid="agent-tile"] svg')).toHaveCount(12);
    await expect(page.getByText(/Request assistance/i)).toHaveCount(0);
    await expect(page.getByTestId('expert-card')).toHaveCount(0);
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

  test('Connect your agent copies the setup prompt', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/overview');
    await page.getByRole('button', { name: 'Connect your agent' }).first().click();
    await expect(page.getByText(/Paste it into Claude Code/)).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('https://logicpacks.io/workspace-setup.md');
  });

  test('reduced motion shows everything without animation and keeps backgrounds still', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/overview');
    await page.locator('#closing-title').scrollIntoViewIfNeeded();
    await expect(page.locator('#closing-title')).toHaveCSS('opacity', '1');
    const playing = await page.$$eval('[data-testid="motion-bg"]', (vs) => vs.filter((v) => !v.paused).length);
    expect(playing).toBe(0);
    await context.close();
  });

  test('the header hides on the way down and returns on the way up', async ({ page }) => {
    await page.goto('/overview');
    const header = page.locator('header.lp-header');
    await page.mouse.wheel(0, 1600);
    await expect(header).toHaveAttribute('data-hidden', 'true');
    await page.mouse.wheel(0, -400);
    await expect(header).toHaveAttribute('data-hidden', 'false');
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
    ['/', '/index.md', 'Use logicpacks.io to'],
    ['/how-it-works', '/how-it-works.md', 'Give your agent capabilities, not just tools.'],
    ['/learn', '/learn.md', 'Learn to build with AI agents.'],
    ['/learn/mcp', '/learn/mcp.md', 'What is MCP, and how do agents use tools?'],
    ['/about', '/about.md', "Why it's called LogicPacks"],
    ['/thesis', '/thesis.md', 'An answer is not an outcome.'],
    ['/spaces', '/spaces-list.md', 'Spaces any agent can use.'],
    ['/pricing', '/pricing.md', 'Self-host free. Enterprise, talk to us.'],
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

  test('/v2: film, three lines, platform tabs, view more', async ({ page }) => {
    await page.goto('/v2');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('The best way for teams and AI agents to work together.');
    await expect(page.getByRole('link', { name: 'Download for Mac' })).toHaveAttribute('href', /LogicPacks-[\d.]+-arm64\.dmg/);
    await page.getByRole('tab', { name: 'Windows' }).click();
    await expect(page.getByRole('link', { name: 'Download for Windows' })).toHaveAttribute('href', /\/win\/LogicPacks-[\d.]+-x64\.exe/);
    await expect(page.getByText('irm https://logicpacks.io/install.ps1 | iex')).toBeVisible();
    await expect(page.getByText('irm https://logicpacks.io/helper.ps1 | iex')).toBeVisible();
    await page.getByRole('tab', { name: 'Linux' }).click();
    await expect(page.getByText('curl -fsSL https://logicpacks.io/install.sh | bash')).toBeVisible();
    await expect(page.getByText(/Linux app coming soon/)).toBeVisible();
    await page.getByRole('tab', { name: 'With your agent' }).click();
    await expect(page.getByText('Paste this into your agent:')).toBeVisible();
    await expect(page.getByRole('link', { name: /View more: how it works/ })).toHaveAttribute('href', '/overview');
    await expect(page.locator('footer')).toContainText('Operated by Al Jash Trading');
  });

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

  test('Spaces pages: home (rolling task), /learn, /spaces, /docs and a doc load with no console errors', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Skills, tools and compute for AI agents.');
    await page.goto('/how-it-works');
    await expect(page.locator('#keys')).toBeVisible();
    await page.goto('/learn');
    await page.getByTestId('lessons').getByRole('link', { name: /What is an ADE/ }).click();
    await expect(page).toHaveURL(/\/learn\/ade-vs-ide$/);
    await expect(page.getByTestId('try-it')).toBeVisible();
    await page.goto('/spaces');
    // /spaces h1 changed with the home redesign; "Spaces any agent can use." is now the section h2.
    await expect(page.getByRole('heading', { level: 1, name: /packs, keys and people in one place/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Spaces any agent can use.' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs' }).click();
    await expect(page).toHaveURL(/\/docs$/);
    await page.getByRole('link', { name: /^keys\.md/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Keys' })).toBeVisible();
    await page.goto('/docs/setup');
    await expect(page.getByRole('heading', { level: 1, name: 'LogicPacks setup guide' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('home: prompt bar types and pauses on hover, copy gives a full prompt; the flood on /how-it-works loads X embeds lazily', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await page.locator('[data-testid=pack-opening][data-ready=true]').waitFor({ state: 'attached' });
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveAttribute('data-open', /.*/, { timeout: 1500 });
    const bar = page.getByTestId('prompt-bar');
    await expect(bar).toContainText('Use logicpacks.io to');
    await bar.hover();
    const a = await page.getByTestId('prompt-text-row').getAttribute('data-shown');
    await page.waitForTimeout(1500);
    expect(await page.getByTestId('prompt-text-row').getAttribute('data-shown')).toBe(a);
    await bar.getByRole('button', { name: /Copy this example/ }).click();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toMatch(/^Use logicpacks\.io to .+\. Read https:\/\/logicpacks\.io\/setup\.md first\.$/);
    await page.goto('/how-it-works');
    expect(await page.locator('script[src*="platform.twitter.com"]').count()).toBe(0);
    await page.locator('#flood').scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator('script[src*="platform.twitter.com"]').count()).toBeGreaterThan(0);
  });

  test('home pack opening: drag tears it, cards settle into the hero, once per session; Esc skips; reduced motion gets a still frame', async ({ page, browser }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-open', '1');
    await expect(page.getByTestId('pack-opening')).toBeVisible();
    await page.locator('[data-testid=pack-opening][data-ready=true]').waitFor({ state: 'attached' });
    // The real h1 is painted under the overlay from the start.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Skills, tools and compute for AI agents.');
    const box = await page.locator('.px-pack').boundingBox();
    const y = box.y + box.height * 0.12;
    await page.mouse.move(box.x + 4, y);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + (box.width * i) / 10, y);
    await page.mouse.up();
    await expect(page.locator('html')).toHaveAttribute('data-open-stage', /open|settle/, { timeout: 2000 });
    await expect(page.locator('html')).not.toHaveAttribute('data-open', /.*/, { timeout: 6000 });
    await expect(page.locator('[data-slot="gpu"]')).toBeVisible();
    await page.reload();
    await expect(page.locator('html')).not.toHaveAttribute('data-open', /.*/);
    // A new tab session: Esc skips straight away.
    const c1 = await browser.newContext();
    const p1 = await c1.newPage();
    await p1.goto('/');
    await expect(p1.locator('html')).toHaveAttribute('data-open', '1');
    await p1.locator('[data-testid=pack-opening][data-ready=true]').waitFor({ state: 'attached' });
    await p1.keyboard.press('Escape');
    await expect(p1.locator('html')).not.toHaveAttribute('data-open', /.*/, { timeout: 1500 });
    await c1.close();
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const p2 = await ctx.newPage();
    await p2.goto('/');
    await expect(p2.locator('html')).not.toHaveAttribute('data-open', /.*/, { timeout: 3000 });
    await expect(p2.getByTestId('pack-opening')).toBeHidden();
    await ctx.close();
  });

  test('home numbers: the token total in full digits rolls up, requests count up and the bars grow in view', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-testid=pack-opening][data-ready=true]').waitFor({ state: 'attached' });
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveAttribute('data-open', /.*/, { timeout: 1500 });
    const full = (await page.getByTestId('stat-tokens').locator('.sr-only').textContent()).trim();
    expect(full).toMatch(/^\d{1,3}(,\d{3})+$/);
    await page.locator('#numbers').scrollIntoViewIfNeeded();
    // After the roll-up the tiles tick at the real 7-day rate: never below the measured total, and moving.
    const tiles = () => page.locator('.px-flap__d > span').evaluateAll((els) => els.map((e) => Math.round(-parseFloat(e.style.transform.match(/-?[\d.]+/)[0]) / 1.08)).join(''));
    await expect(page.getByTestId('stat-tokens')).toHaveAttribute('data-live', 'true', { timeout: 10000 });
    const a = Number(await tiles());
    expect(a).toBeGreaterThanOrEqual(Number(full.replace(/,/g, '')));
    await expect.poll(async () => Number(await tiles()), { timeout: 3000 }).toBeGreaterThan(a);
    await page.locator('#requests').scrollIntoViewIfNeeded();
    // The section is content-visibility:auto (it lays out as it nears the viewport): bring the bars themselves in.
    await page.getByTestId('requests-bars').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('requests-bars')).toHaveAttribute('data-in', 'true', { timeout: 8000 });
    await expect(page.getByTestId('stat-requests').locator('.sr-only').first()).toHaveText(/^\d+k$/);
    // No horizontal scroll.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test('home pop-up terminal: nothing loads before a click; dialog with command, full-tab link, Escape back to the card', async ({ page }) => {
    const tr = [];
    page.on('request', (r) => { if (/machines\.techrealm\.online/.test(r.url())) tr.push(r.url()); });
    await page.addInitScript(() => { sessionStorage.setItem('lp-open', '1'); localStorage.setItem('lp-popup-preview', '1'); });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(tr).toEqual([]);
    const card = page.locator('[data-slot=terminal] button');
    await card.click({ position: { x: 12, y: 40 } });
    const dlg = page.getByRole('dialog', { name: 'Terminal' });
    await expect(dlg).toBeVisible();
    await expect(dlg.getByTestId('term-fulltab')).toHaveAttribute('href', 'https://logicpacks.io/m?run=terminal');
    await expect.poll(() => tr.some((u) => u.endsWith('/embed.js'))).toBe(true);
    const box = await dlg.boundingBox();
    const vp = page.viewportSize();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1);
    await page.getByRole('button', { name: 'Close the terminal' }).focus();
    await page.keyboard.press('Escape');
    await expect(dlg).toHaveCount(0);
    await expect(card).toBeFocused();
  });

  test('phone deck (390): big centred card, arrows and counter, tap a peeking card to centre it, tap the centre to start', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => sessionStorage.setItem('lp-open', '1'));
    const page = await ctx.newPage();
    await page.goto('/');
    const deck = page.locator('ul.px-fan');
    await deck.scrollIntoViewIfNeeded();
    const first = await page.locator('[data-slot=opencode]').boundingBox();
    expect(first.width).toBeGreaterThan(390 * 0.65);
    await expect(page.getByTestId('deck-count')).toContainText('1 / 8');
    await page.getByRole('button', { name: 'Next card' }).tap();
    await expect(page.getByTestId('deck-count')).toContainText('2 / 8');
    // The third card peeks at the right edge: a tap centres it and does not start it.
    // (touchscreen.tap at the visible edge: locator.tap would scroll the card into view first.)
    await page.waitForTimeout(600); // let the smooth scroll settle (a tap on a moving scroller only stops it)
    const pb = await page.locator('[data-slot=codex]').boundingBox();
    expect(pb.x).toBeGreaterThan(390 * 0.75);
    await page.touchscreen.tap(Math.min(385, pb.x + 8), pb.y + 120);
    await expect(page.getByTestId('deck-count')).toContainText('3 / 8');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.locator('[data-slot=codex] button').tap();
    await expect(page.getByRole('dialog', { name: 'Codex' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await ctx.close();
  });

  test('/how-we-host: real data, pixel charts, photo frames, no overflow on a phone; the (i) on the home line goes there', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(() => sessionStorage.setItem('lp-open', '1'));
    await page.goto('/');
    const info = page.getByTestId('free-tier-line').getByTestId('host-info');
    await expect(info).toHaveAttribute('aria-label', /What\? Pakistan\? How did you do that\?/);
    const hit = await info.boundingBox();
    expect(hit.width).toBeGreaterThanOrEqual(24);
    await info.tap();
    await expect(page).toHaveURL(/\/how-we-host$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What? Pakistan? How did you do that?');
    await expect(page.getByTestId('host-stamp')).toContainText('Pakistan time');
    await expect(page.getByTestId('uptime-days').locator('svg rect').first()).toBeAttached();
    await expect(page.getByTestId('host-photo')).toHaveCount(2);
    // A tap on a chart shows that day's value.
    await page.getByTestId('grid-days').locator('svg').tap({ position: { x: 300, y: 40 } });
    await expect(page.getByTestId('grid-days')).toContainText(/without grid|no record/);
    // Support: a dialog with the email and a prefilled mail; Escape closes it.
    await page.getByTestId('support-open').click();
    await expect(page.getByRole('dialog')).toContainText('hello@logicpacks.io');
    await expect(page.getByTestId('support-mail')).toHaveAttribute('href', /^mailto:hello@logicpacks\.io\?subject=/);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    // Waitlist: the real POST is mocked here (tested once on prod by hand); it sends email + source "cluster".
    let sent = null;
    await page.route('https://deploy.logicpacks.io/v1/waitlist', (r) => { sent = r.request().postDataJSON(); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
    await page.getByTestId('cluster-waitlist').getByLabel('Email').fill('e2e@example.com');
    await page.getByTestId('cluster-waitlist').getByRole('button').click();
    await expect(page.getByTestId('cluster-waitlist-msg')).toContainText("You're on the list");
    expect(sent).toEqual({ email: 'e2e@example.com', source: 'cluster' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    for (const f of ['summary.json', 'daily.csv', 'hourly.csv', 'incidents.csv']) expect((await page.request.get(`/hosting/${f}`)).status()).toBe(200);
    // Loaded directly it hydrates the prerendered page with no mismatch.
    await page.goto('/how-we-host');
    await page.waitForLoadState('networkidle');
    expect(errors.filter((e) => /#418|#423|#425|Hydration/i.test(e))).toEqual([]);
    await ctx.close();
  });

  test('/grants: live compute first, program cards, lazy media, the form (mocked API) on a phone with no overflow', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    let posted = null;
    await page.route('https://deploy.logicpacks.io/v1/waitlist', async (route) => {
      posted = JSON.parse(route.request().postData());
      await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"ok":true}' });
    });
    const media = [];
    page.on('request', (r) => { if (/\/grants\/media\/.+\.(webm|mp4)$/.test(r.url())) media.push(r.url()); });
    await page.goto('/grants');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Free compute for everyone. Instant.');
    await expect(page.getByTestId('program-compute').getByTestId('badge-live')).toBeVisible();
    await expect(page.getByTestId('program-ads')).toContainText('Coming soon');
    // No video bytes before the visitor gets near the clips; on a phone without Wi-Fi they wait for a tap.
    expect(media).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByTestId('ask-media').tap();
    await expect(page.getByTestId('grant-program')).toHaveValue('media');
    await page.getByTestId('grant-email').fill('qa@example.com');
    await page.getByTestId('grant-note').fill('Short films for a school');
    await page.getByTestId('grant-submit').tap();
    await expect(page.getByTestId('grant-done')).toBeVisible();
    expect(posted).toEqual({ email: 'qa@example.com', source: 'grant-media', note: 'Short films for a school' });
    expect(errors.filter((e) => /#418|#423|#425|Hydration/i.test(e))).toEqual([]);
    expect((await page.request.get('/grants.md')).status()).toBe(200);
    await ctx.close();
  });

  test('/packs: search, tabs, repo filter, a pack page and the copy button', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/packs');
    const n = await page.getByTestId('pack-row').count();
    expect(n).toBeGreaterThan(200);
    await page.getByRole('searchbox', { name: 'Search packs' }).fill('blender');
    expect(await page.getByTestId('pack-row').count()).toBeLessThan(n);
    await page.getByRole('tab', { name: /Trending/ }).click();
    await expect(page.getByRole('tab', { name: /Trending/ })).toHaveAttribute('aria-selected', 'true');
    await page.getByTestId('pack-row').first().getByRole('button').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^logicpacks pack use \S+\/\S+$/);
    await page.getByTestId('pack-row').first().getByRole('link').first().click();
    await expect(page.getByTestId('pack-page')).toContainText('Playbooks included');
    await expect(page.getByTestId('pack-spec')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('the footer names the operator and links privacy and terms', async ({ page }) => {
    await page.goto('/overview');
    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText(/© \d{4} LogicPacks by Al Jash Trading, Abu Dhabi, UAE/);
    await footer.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  });

  test('Download for Mac opens the download page', async ({ page }) => {
    await page.goto('/overview');
    await page.getByRole('link', { name: 'Download for Mac' }).first().click();
    await expect(page).toHaveURL(/\/download$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Download LogicPacks.');
    await expect(page).toHaveTitle('Download LogicPacks');
  });

  for (const path of ['/build', '/build/clean-energy', '/install', '/install/git', '/leaderboard', '/thesis', '/protocol', '/learn', '/learn/share-safely', '/about', '/how-it-works', '/spaces', '/docs', '/docs/keys', '/overview', '/download', '/new', '/story', '/research', '/pricing', '/whats-new']) {
    test(`${path} loads directly (SPA fallback)`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  for (const path of ['/', '/build', '/build/clean-energy', '/install', '/install/git', '/install/claude-code', '/leaderboard', '/thesis', '/protocol', '/learn', '/learn/skills', '/learn/share-safely', '/learn/remix', '/about', '/how-it-works', '/spaces', '/docs', '/docs/setup', '/docs/keys', '/docs/mcp', '/overview', '/download', '/new', '/privacy', '/terms', '/story', '/research', '/pricing']) {
    test(`no horizontal scroll at phone width on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

