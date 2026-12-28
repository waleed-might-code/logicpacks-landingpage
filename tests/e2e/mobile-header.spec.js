import { test, expect } from '@playwright/test';

// e2e-swarm/bugs/r1-site-mobile-header-no-menu.md: at phone width the home header showed only the logo and Sign in (Docs and Pricing
// were only in the footer), and /grants only the logo and Start. Now Docs and Pricing stay in the header, with no menu button.
for (const width of [375, 390]) {
  test(`phone ${width}px: the home and /grants headers keep Pricing, Docs and Sign in, with no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/', '/grants/']) {
      await page.goto(path);
      const header = page.locator('header').first();
      for (const name of ['Pricing', 'Docs', 'Sign in']) {
        const a = header.getByRole('link', { name, exact: true });
        await expect(a).toBeVisible();
        const box = await a.boundingBox();
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}
