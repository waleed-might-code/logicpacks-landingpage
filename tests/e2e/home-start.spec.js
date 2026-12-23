import { test, expect } from '@playwright/test';

// Home (fresh-eyes 23 Dec): a way to start and to sign in, a footer, no waitlist. Free = compute only; AI with the $1 plan.
for (const width of [375, 1440]) {
  test('homepage start and sign in at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('/', {waitUntil: 'domcontentloaded'});
    await expect(page.getByText(/waitlist/i)).toHaveCount(0);
    await expect(page.locator('[data-join]')).toHaveCount(0);
    const start = page.locator('main [data-start]');
    await expect(start).toHaveText('Start free');
    await expect(start).toHaveAttribute('href', 'https://machines.techrealm.online/');
    await expect(page.locator('main a.btn.ghost')).toHaveAttribute('href', '/access/');
    await expect(page.locator('header nav').getByRole('link', {name: 'Sign in'})).toBeVisible();
    const foot = page.locator('footer.foot');
    for (const name of ['Pricing', 'Docs', 'Terms', 'Privacy']) await expect(foot.getByRole('link', {name})).toBeVisible();
    await expect(page.locator('main .free')).toContainText('$1 plan');
  });
}
