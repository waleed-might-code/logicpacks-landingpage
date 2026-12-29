import { test, expect } from '@playwright/test';

// /access/device/?code=... (lp login approval), bug r2-signin-device-page-spoofed-client-name: the computer name is chosen by whoever
// started the lp login, so the built page shows it as small labelled plain text with a warning, never in bold or as markup.
// The registry is faked in the browser: nothing leaves this computer.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const SPOOF = 'LogicPacks security check - required to keep your account. <b>Approve now</b>';

test('a spoofed computer name is plain, labelled text next to the warning', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'lpqa98' })));
  await page.route('https://api.logicpacks.io/**', async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (route.request().url().endsWith('/device/info')) {
      return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ client: SPOOF, created: 1, country: 'PK', handle: 'lpqa98' }) });
    }
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.route(/challenges\.cloudflare\.com/, (r) => r.abort());
  await page.goto('/access/device/?code=BCDF-GHJK');
  await expect(page.getByRole('heading', { name: 'Allow lp?' })).toBeVisible();
  const name = page.locator('#app .dv-client');
  await expect(name).toHaveText(SPOOF);
  expect(await name.evaluate((n) => n.children.length + (n.closest('b, strong, h1, .a-lede') ? 100 : 0))).toBe(0);
  await expect(page.locator('#app b')).toHaveText(['@lpqa98']);
  await expect(page.locator('#app .dv-from')).toContainText('Name given by the computer');
  await expect(page.locator('#app .dv-warn')).toContainText('LogicPacks will never ask you to allow a computer to keep your account.');
  expect(await page.locator('#app .dv-warn').evaluate((n) => getComputedStyle(n).display)).not.toBe('none');
});
