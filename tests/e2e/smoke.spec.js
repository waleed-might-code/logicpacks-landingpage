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

  for (const [path, heading] of [['/privacy', 'What we store'], ['/terms', 'Law']]) {
    test(`${path} is real HTML that reads without JavaScript`, async ({ request, browser }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('Al Jash Trading (Establishment), Abu Dhabi, UAE');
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
    ['/', '/index.md', 'use logicpacks.io to'],
    ['/learn', '/learn.md', 'Give your agent capabilities, not just tools.'],
    ['/thesis', '/thesis.md', 'An answer is not an outcome.'],
    ['/overview', '/overview.md', 'Agents and people, one workspace.'],
    ['/spaces', '/spaces-list.md', 'Spaces any agent can use.'],
    ['/story', '/story.md', 'Public beta'],
    ['/research', '/research.md', '139/139 passed'],
    ['/pricing', '/pricing.md', 'Free to access.'],
    ['/new', '/new.md', 'LogicPacks for Windows'],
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
    const top = md.split('\n').slice(0, 20).join('\n');
    for (const text of ['## LogicPacks in brief', 'Detail pages', 'TechRealm', 'Al Jash Trading', 'CN-1030597', 'https://logicpacks.io/setup.md', 'lp.sh', 'lp.ps1', 'sk-…243', 'https://logicpacks.io/keys.md', 'https://logicpacks.io/llms-full.txt']) {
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
    for (const text of ['Established 1994', 'CN-1030597', '## Status', 'lp run', 'Workspace app (earlier product)']) {
      expect(about).toContain(text);
    }
  });

  test('Spaces pages: home (rolling task), /learn, /spaces, /docs and a doc load with no console errors', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('The domain knowledge layer for AI');
    // The task types through several real tasks.
    const first = await page.getByTestId('task').textContent();
    await expect.poll(async () => page.getByTestId('task').textContent(), { timeout: 8000 }).not.toBe(first);
    await page.getByRole('link', { name: 'Learn more →' }).click();
    await expect(page).toHaveURL(/\/learn$/);
    await expect(page.locator('#keys')).toBeVisible();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Spaces' }).click();
    await expect(page).toHaveURL(/\/spaces$/);
    await expect(page.getByTestId('space-card').first()).toBeVisible();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs' }).click();
    await expect(page).toHaveURL(/\/docs$/);
    await page.getByRole('link', { name: /^keys\.md/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Keys' })).toBeVisible();
    await page.goto('/docs/setup');
    await expect(page.getByRole('heading', { level: 1, name: 'Set up LogicPacks (for AI agents)' })).toBeVisible();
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

  for (const path of ['/thesis', '/protocol', '/learn', '/spaces', '/docs', '/docs/keys', '/overview', '/download', '/new', '/story', '/research', '/pricing', '/whats-new']) {
    test(`${path} loads directly (SPA fallback)`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  for (const path of ['/', '/thesis', '/protocol', '/learn', '/spaces', '/docs', '/docs/setup', '/docs/keys', '/docs/mcp', '/overview', '/download', '/new', '/privacy', '/terms', '/story', '/research', '/pricing']) {
    test(`no horizontal scroll at phone width on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test('reduced motion keeps the home task still', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const first = await page.getByTestId('task').textContent();
  await page.waitForTimeout(3500);
  expect(await page.getByTestId('task').textContent()).toBe(first);
  await context.close();
});
