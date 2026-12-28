import { test, expect } from '@playwright/test';

// Home (fresh-eyes 23 Dec): a way to start and to sign in, a footer, no waitlist. Free = compute only; AI with the $1 plan.
for (const width of [375, 1440]) {
  test('homepage start and sign in at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('/', {waitUntil: 'domcontentloaded'});
    await expect(page.getByText(/waitlist/i)).toHaveCount(0);
    await expect(page.locator('[data-join]')).toHaveCount(0);
    const start = page.locator('main [data-start]');
    await expect(start).toHaveText('Start');
    await expect(start).toHaveAttribute('href', 'https://machines.techrealm.online/');
    await expect(page.locator('main a.btn.ghost')).toHaveAttribute('href', '/access/');
    const nav = page.locator('header nav');
    await expect(nav.getByRole('link', {name: 'Sign in'})).toBeVisible();
    await expect(nav.locator('a[href="/research/"]')).toHaveCount(1);   // phones hide it (hide-s), as before 24 Dec
    if (width >= 900) await expect(nav.getByRole('link', {name: 'Research'})).toBeVisible();
    await expect(nav.locator('a.nstart')).toHaveCount(0);   // Waleed 28 Dec: the header is Research ... Sign in, no green Start
    const foot = page.locator('footer.foot');
    for (const name of ['Pricing', 'Docs', 'Terms', 'Privacy']) await expect(foot.getByRole('link', {name})).toBeVisible();
    await expect(page.locator('main .free')).toHaveCount(0);   // Waleed 28 Dec: no plans line on the home page
  });
}
