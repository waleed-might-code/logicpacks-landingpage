import { test, expect } from '@playwright/test';

// The $1 plan is invite-only (founder codes). public/access/access.js; the registry is faked in the browser.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const SIGNED = () => { localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'sara' })); };
const PAID = (o = {}) => ({ on: true, state: 'none', invite_only: true, invited: false, price: { price: '1.00', fee: '0.38', total: '1.38' }, items: {}, ...o });
const ME = (paid) => ({ handle: 'sara', onboarded: true, building: 'a salon page', state: 'active', tier: 'signed', support_id: 'LP-7K3Q', links: [], google: true,
  plan: { state: 'none', items: { compute_credits: 30 } }, paid, credits: {} });

async function fake(page, routes) {
  await page.route('https://api.logicpacks.io/**', async (route) => {
    const u = route.request().url();
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    for (const [end, f] of Object.entries(routes)) if (u.includes(end)) { const [st, d] = f(route.request()); return route.fulfill({ status: st, headers: CORS, body: JSON.stringify(d) }); }
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.route(/challenges\.cloudflare\.com|machines\.techrealm\.online/, (r) => r.abort());
}

test('the $1 plan page says invite-only before sign-in', async ({ page }) => {
  await fake(page, { '/v1/web/access/price': () => [200, { price: '1.00', fee: '0.38', total: '1.38', on: true }] });
  await page.goto('/access/?plan=1');
  await expect(page.getByText("You're getting the $1 plan.")).toBeVisible();
  await expect(page.locator('.a-lede')).toContainText('invite-only during launch');
  await expect(page.locator('.a-lede')).toContainText('enter your founder code');
});

test('a founder code before sign-in says what it is', async ({ page }) => {
  await fake(page, { '/v1/web/access/check-code/': () => [200, { valid: true, kind: 'founder', from: null }] });
  await page.goto('/access/');
  await page.getByPlaceholder('Credits or invite code').fill('ABCD-EFGH');
  await page.getByPlaceholder('Credits or invite code').press('Enter');
  await expect(page.getByText('$1 plan invite. Sign in to use it.')).toBeVisible();
});

for (const [name, vp] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  test('a founder code in the code box opens the $1 plan, never "full access" (' + name + ')', async ({ page }) => {
    await page.setViewportSize(vp);
    await page.addInitScript(SIGNED);
    let me = ME(PAID());
    await fake(page, {
      '/v1/web/access/me': () => [200, me],
      '/v1/web/access/code': () => { me = ME(PAID({ invited: true })); return [200, { redeemed: { code: 'ABCD-EFGH', invited: true }, profile: me }]; },
    });
    await page.goto('/access/');
    await expect(page.getByText('LP-7K3Q').first()).toBeVisible();
    const box = page.getByPlaceholder('Credits or invite code').first();
    await box.fill('ABCD-EFGH'); await box.press('Enter');
    await expect(page.getByText('$1 plan invite accepted. Get the $1 plan below.')).toBeVisible();
    await expect(page.getByText('You have full access')).toHaveCount(0);
    await expect(page.locator('dialog.paydlg')).toBeVisible();
    await expect(page.locator('dialog.paydlg')).toContainText('Pay $1.38');
  });
}
