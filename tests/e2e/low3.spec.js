import { test, expect } from '@playwright/test';

// Low-bug sweep (low3/site): phone layouts. The registry is faked in the browser: nothing leaves this computer.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
async function fake(page) {
  await page.route('https://api.logicpacks.io/**', (route) => (route.request().method() === 'OPTIONS'
    ? route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } })
    : route.fulfill({ status: 401, headers: CORS, body: '{"error":"expired"}' })));
  await page.route(/challenges\.cloudflare\.com/, (r) => r.abort());
}
const sw = (page) => page.evaluate(() => document.documentElement.scrollWidth);

// e2e-swarm/bugs/r2-signin-form-overflow-320px.md, r5-billing-mobile-320-pricing-access.md (access half)
test('320 px: the sign-in page (and ?credits=1) has no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await fake(page);
  for (const path of ['/access/', '/access/?credits=1']) {
    await page.goto(path);
    await expect(page.locator('form.code, input[type="email"]').first()).toBeVisible();
    expect(await sw(page), path).toBeLessThanOrEqual(320);
  }
});

// r2-gpu-gpu-page-320-start-clipped.md, r2-site-mobile-subpage-header-no-menu.md, r5-billing-mobile-320-pricing-access.md (pricing half)
for (const width of [320, 360, 375]) {
  test(`${width} px: subpage headers keep Docs, Pricing, Sign in and the whole Start pill`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    for (const path of ['/gpu', '/pricing']) {
      await page.goto(path);
      const header = page.locator('header').first();
      for (const name of ['Docs', 'Pricing', 'Sign in', 'Start']) {
        const a = header.getByRole('link', { name, exact: true });
        await expect(a, `${path} ${name}`).toBeVisible();
        const box = await a.boundingBox();
        expect(box.x + box.width, `${path} ${name}`).toBeLessThanOrEqual(width);
      }
    }
  });
}

// r2-site-mobile-tap-targets-small.md
test('375 px: home header links are at least 44 px tall', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  for (const a of await page.locator('.nav nav a:visible').all()) expect((await a.boundingBox()).height).toBeGreaterThanOrEqual(44);
});

// r2-site-mobile-waitlist-input-anchor.md
test('320 px: the deploy waitlist email field is wide enough to type in', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/deploy');
  const box = await page.locator('input[type="email"]').first().boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(200);
});

// r2-site-grants-svg-use-mark-broken.md: <use href="/grants#mark"> on /grants/ points at another document and draws nothing
test('/grants/: the header mark draws', async ({ page }) => {
  await page.goto('/grants/');
  const w = await page.locator('.brand svg use').first().evaluate((u) => u.getBBox().width);
  expect(w).toBeGreaterThan(0);
});
