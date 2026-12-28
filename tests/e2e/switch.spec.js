import { test, expect } from '@playwright/test';

// /access/#t=<token> while signed in to another account asks "Switch accounts?" with Stay here first (e2e 28 Dec, login CSRF;
// the launcher asks the same for ?lp= links). The registry is faked in the browser: nothing leaves this computer.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const ME = (handle) => ({ handle, onboarded: true, building: 'x', state: 'active', tier: 'signed', support_id: 'LP-1', links: [], plan: { state: 'none', items: {} }, credits: {} });
const WHO = { lpw_victim: 'victim', lpw_other: 'lpqa98', lpw_new: 'victim' };

async function fake(page) {
  await page.route('https://api.logicpacks.io/**', async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (req.url().endsWith('/v1/web/access/me')) {
      const h = WHO[JSON.parse(req.postData() || '{}').token];
      return route.fulfill({ status: h ? 200 : 401, headers: CORS, body: JSON.stringify(h ? ME(h) : { error: 'expired' }) });
    }
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.route(/challenges\.cloudflare\.com/, (r) => r.abort());
}
const session = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('lp-review-session') || 'null'));

test('signed in as @victim: a link for @lpqa98 asks, Stay here is first and keeps @victim', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_victim', handle: 'victim' })); } });
  await fake(page);
  await page.goto('/access/#t=lpw_other');
  const d = page.getByRole('dialog');
  await expect(d.getByRole('heading', { name: 'Switch accounts?' })).toBeVisible();
  await expect(d.getByRole('button').first()).toHaveText('Stay here');
  await expect(d.getByRole('button', { name: 'Stay here' })).toBeFocused();
  await d.getByRole('button', { name: 'Stay here' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await session(page)).token).toBe('lpw_victim');
});

test('your own link (same account) goes straight in', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_victim', handle: 'victim' })); } });
  await fake(page);
  await page.goto('/access/#t=lpw_new');
  await expect.poll(async () => (await session(page))?.token).toBe('lpw_new');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
