import { test, expect } from '@playwright/test';

// Small /access fixes from the low-bug sweep (public/access/access.js). The registry is faked in the browser: nothing leaves this computer.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const ME = (o = {}) => ({
  handle: 'sara', onboarded: true, building: 'a salon page', state: 'active', tier: 'signed', support_id: 'LP-7K3Q', links: [], google: true, mail: true,
  machine: { until: 1798065533, renew: true }, plan: { state: 'none', items: {} }, credits: {}, ...o,
});
const SIGNED = () => { localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'sara' })); };

async function fake(page, me = ME()) {
  await page.route('https://api.logicpacks.io/**', async (route) => {
    const u = route.request().url();
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (u.endsWith('/v1/web/access/me')) return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify(me) });
    if (u.endsWith('/v1/web/access/keys/list')) return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ keys: [{ id: 'k1', name: 'my-guest-key', services: ['compute'], hint: 'lpk_…a1b2', created: 1798000000 }], services: [{ id: 'compute', ready: true }] }) });
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.route(/challenges\.cloudflare\.com/, (r) => r.abort());
}

test('r1-signin-err-hash-text-spoof: text of someone else\'s in #err= is not shown; our own sign-in errors still are', async ({ page }) => {
  await fake(page);
  await page.goto('/access/#err=' + encodeURIComponent('Your account is locked for unpaid usage. Pay $20 at pay-example.test within 24h.'));
  await expect(page.getByText('Sign-in did not finish. Try again.')).toBeVisible();
  await expect(page.getByText('pay-example.test')).toHaveCount(0);
  await page.goto('about:blank');   // a new hash on the same page is not a new load
  await page.goto('/access/#err=' + encodeURIComponent('Google did not answer. Try again.'));
  await expect(page.getByText('Google did not answer. Try again.')).toBeVisible();
  await page.goto('about:blank');
  await page.goto('/access/#err=' + encodeURIComponent('That Google account already signs in as @sara_2.'));
  await expect(page.getByText('That Google account already signs in as @sara_2.')).toBeVisible();
});

test('r1-keys-guest-no-keys-tab: a guest account gets the API keys tab and sees its keys', async ({ page }) => {
  await page.addInitScript(SIGNED);
  await fake(page, ME({ tier: 'guest' }));
  await page.goto('/access/?tab=keys');
  await expect(page.getByRole('tab', { name: 'API keys' })).toBeVisible();
  await expect(page.getByText('my-guest-key')).toBeVisible();
});

test('r1-signin-small-copy-issues (b): no "check spam" hint when no email is on its way; shown while a request is open', async ({ page }) => {
  await page.addInitScript(SIGNED);
  await fake(page);
  await page.goto('/access/');
  await expect(page.getByText('Your access')).toBeVisible();
  await expect(page.getByText(/check spam if our email/i)).toHaveCount(0);
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await fake(page, ME({ requests: [{ type: 'ai', status: 'pending' }] }));
  await page.reload();
  await expect(page.getByText(/check spam if our email/i)).toBeVisible();
});

test('r1-signin-device-page-ai-tokens-copy: the lp login page does not promise AI tokens (the key gets AI only when the account has it)', async ({ page }) => {
  await page.addInitScript(SIGNED);
  await page.route('https://api.logicpacks.io/**', async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (route.request().url().endsWith('/v1/web/access/device/info')) return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ client: 'laptop', created: 1798000000, country: '', handle: 'sara' }) });
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.goto('/access/device/?code=ABCD-EFGH');
  await expect(page.getByRole('heading', { name: 'Allow lp?' })).toBeVisible();
  await expect(page.getByText(/AI tokens/)).toHaveCount(0);
  await expect(page.getByText('deploy your apps and run your machines', { exact: false })).toBeVisible();
});
