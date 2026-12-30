import { test, expect } from '@playwright/test';

// /access/confirm/ (a code typed by hand), bug r3-keys-logout-all-signing-key-survives: a computer that "sign out on every device" ended asks
// back in with lp login --handle. That sign-out is often for a lost computer, so the registry sends again + warning (registry confirm.py AGAIN)
// and the page shows it first, in the device page's warning style. A new computer's code (no warning) looks as before.
// The registry is faked in the browser: nothing leaves this computer.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const WARN = 'Only approve this if you just ran lp login on your own computer. If you signed out everywhere because a computer was lost, do not approve it.';

async function open(page, info) {
  await page.addInitScript(() => localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'lpqa98' })));
  await page.route('https://api.logicpacks.io/**', async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (route.request().url().endsWith('/confirm/code')) return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify(info) });
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.route(/challenges\.cloudflare\.com/, (r) => r.abort());
  await page.goto('/access/confirm/');
  await page.getByLabel('Code').fill('1234-5678');
  await page.getByRole('button', { name: 'Next' }).click();
}

const BASE = { handle: 'lpqa98', action: 'device', code: '1234-5678', asked: 1767096000, exp: 1767096900, c: 'x'.repeat(32) };

test('a signed-out computer asking back in shows the lost-computer warning first', async ({ page }) => {
  await open(page, { ...BASE, again: true, warning: WARN });
  await expect(page.getByRole('heading', { name: 'Let a signed-out computer back in?' })).toBeVisible();
  const warn = page.locator('#app .dv-warn');
  await expect(warn).toHaveText(WARN);
  await expect(warn).toHaveAttribute('role', 'note');
  expect(await warn.evaluate((n) => getComputedStyle(n).display)).not.toBe('none');
  expect(await warn.evaluate((n) => n.compareDocumentPosition(document.querySelector('#app .a-lede')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
  await expect(page.getByRole('button', { name: 'Let it in' })).toBeVisible();
});

test('a new computer code shows no such warning', async ({ page }) => {
  await open(page, BASE);
  await expect(page.getByRole('heading', { name: 'Let in a new key?' })).toBeVisible();
  await expect(page.locator('#app .dv-warn')).toHaveCount(0);
});
