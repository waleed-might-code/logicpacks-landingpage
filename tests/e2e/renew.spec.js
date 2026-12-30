import { test, expect } from '@playwright/test';

// /access/?renew=1&next=machines (logicpacks.io/access?... answers 308 to it, query kept), the launcher's "Renew licence (one click)" (public/access/access.js renewNow, Waleed 2026-12-28).
// Before: next=machines sent a signed-in person straight back to the launcher before anything was renewed (a loop with its 402).
// Now: signed in with the weekly workspace -> renew, then the launcher's hand-off; signed out -> sign in first; not renewable -> the
// page stays, says why, and sends nobody away. The registry and the launcher are faked in the browser: nothing leaves this computer.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const ME = (o = {}) => ({
  handle: 'sara', onboarded: true, building: 'a salon page', state: 'active', tier: 'signed', support_id: 'LP-7K3Q', links: [], google: true,
  machine: { until: 1798065533, renew: true }, plan: { state: 'none', items: {} }, credits: {}, ...o,
});
const SIGNED = () => { localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'sara' })); };

async function fake(page, { me = ME(), renew = () => [200, { machine_until: 1798700000 }] } = {}) {
  const calls = [];
  await page.route('https://api.logicpacks.io/**', async (route) => {
    const u = route.request().url();
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (u.endsWith('/v1/web/access/me')) return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify(me) });
    if (u.endsWith('/v1/web/access/renew')) { calls.push('renew'); const [st, d] = renew(); return route.fulfill({ status: st, headers: CORS, body: JSON.stringify(d) }); }
    if (u.endsWith('/v1/web/link-code')) { calls.push('link-code'); return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ code: 'lc_test123' }) }); }
    if (u.includes('/v1/web/google/start')) { calls.push('google ' + new URL(u).searchParams.get('next')); return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>google (fake)</p>' }); }
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.route(/machines\.techrealm\.online/, (r) => { calls.push('launcher ' + r.request().url()); return r.fulfill({ status: 200, contentType: 'text/html', body: '<p>launcher (fake)</p>' }); });
  await page.route(/challenges\.cloudflare\.com/, (r) => r.abort());
  return calls;
}

test('signed in with a weekly workspace: renewed, then straight back to the launcher', async ({ page }) => {
  await page.addInitScript(SIGNED);
  const calls = await fake(page);
  await page.goto('/access/?renew=1&next=machines');
  await page.waitForURL(/machines\.techrealm\.online\/\?lp=lc_test123/);
  expect(calls.filter((c) => !c.startsWith('google'))).toEqual(['renew', 'link-code', 'launcher https://machines.techrealm.online/?lp=lc_test123']);
});

test('signed out: sign-in words for renewing, Google asked with next=machines; after sign-in it renews and goes back', async ({ page }) => {
  const calls = await fake(page);
  await page.goto('/access/?renew=1&next=machines');
  await expect(page.getByRole('heading', { name: 'Sign in to renew.' })).toBeVisible();
  await expect(page.getByText('renewed if it is in its last 3 days', { exact: false })).toBeVisible();   // not 'renews for 7 more days': only the last 3 days renew (r2-signin-account-page-misleading-text)
  expect(await page.locator('a.gbtn').getAttribute('href')).toContain('/v1/web/google/start?next=machines');
  expect(calls).not.toContain('renew');
  // back from Google in the same tab (the registry's callback: /access#t=<token>&next=machines); the renew wish is kept in this tab
  await page.goto('/access/#t=lpw_test&next=machines');
  await page.waitForURL(/machines\.techrealm\.online\/\?lp=lc_test123/);
  expect(calls).toContain('renew');
  expect(calls.indexOf('renew')).toBeLessThan(calls.indexOf('link-code'));
});

test('full access: nothing to renew, the page stays and says so (no loop)', async ({ page }) => {
  await page.addInitScript(SIGNED);
  const calls = await fake(page, { me: ME({ tier: 'access', machine: { renew: false } }) });
  await page.goto('/access/?renew=1&next=machines');
  await expect(page.getByText('Full access has no weekly licence')).toBeVisible();
  await page.waitForTimeout(800);
  expect(new URL(page.url()).pathname).toBe('/access/');   // still on the access page
  expect(calls).not.toContain('renew');
  expect(calls.filter((c) => c.startsWith('launcher') || c === 'link-code')).toEqual([]);
});

test('the registry refuses the renewal: its words on the page, nobody sent away', async ({ page }) => {
  await page.addInitScript(SIGNED);
  const calls = await fake(page, { renew: () => [400, { error: 'Join the access list first.' }] });
  await page.goto('/access/?renew=1&next=machines');
  await expect(page.getByText('Join the access list first.')).toBeVisible();
  await page.waitForTimeout(800);
  expect(calls).toContain('renew');
  expect(calls.filter((c) => c.startsWith('launcher') || c === 'link-code')).toEqual([]);
});

test('plain next=machines (no renew=1) still goes back without renewing, as before', async ({ page }) => {
  await page.addInitScript(SIGNED);
  const calls = await fake(page);
  await page.goto('/access/?next=machines');
  await page.waitForURL(/machines\.techrealm\.online\/\?lp=/);
  expect(calls).not.toContain('renew');
});

// e2e r2-signin-renew-false-success: the registry answers 200 with a note when the licence still has more than 3 days left;
// nothing was renewed, so the page says the note and does not say 'Renewed' or send anyone away (also r1-signin-renew-false-renewed-message).
test('not yet renewable (200 + note): the note on the page, no "Renewed", nobody sent away', async ({ page }) => {
  await page.addInitScript(SIGNED);
  const calls = await fake(page, { renew: () => [200, { machine_until: 1798065533, note: 'You can renew in the last 3 days.' }] });
  await page.goto('/access/?renew=1&next=machines');
  await expect(page.getByText('You can renew in the last 3 days.').first()).toBeVisible();
  await page.waitForTimeout(800);
  await expect(page.getByText('Renewed')).toHaveCount(0);
  expect(calls).toContain('renew');
  expect(calls.filter((c) => c.startsWith('launcher') || c === 'link-code')).toEqual([]);
});
