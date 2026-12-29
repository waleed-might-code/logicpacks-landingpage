import { test, expect } from '@playwright/test';

// e2e r1-packs-space-web-empty-page-404: `lp space web` opens /u/<handle> signed in, but when the registry has no space page for
// that account yet (POST /v1/web/space -> 404 'Spaces on the web are not open for @x yet.') the page looked like an empty space
// ('Search 0 packs'). Now the owner sees the registry's words and a link to the account page. The registry is faked here.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
test('owner without a space page: the registry\'s note, not an empty space', async ({ page, baseURL }) => {
  await page.addInitScript(() => localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'lpqa98' })));
  await page.route('https://api.logicpacks.io/**', async (route) => {
    const u = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (u.pathname === '/v1/web/who/lpqa98') return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ handle: 'lpqa98', via: 'handle' }) });
    if (u.pathname === '/v1/web/space/lpqa98') return route.fulfill({ status: 404, headers: CORS, body: JSON.stringify({ error: 'no route' }) });
    if (u.pathname === '/v1/users/lpqa98/profile') return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ handle: 'lpqa98', public_spaces: [] }) });
    if (u.pathname === '/v1/web/space') return route.fulfill({ status: 404, headers: CORS, body: JSON.stringify({ error: 'Spaces on the web are not open for @lpqa98 yet.' }) });
    return route.fulfill({ status: 404, headers: CORS, body: '{}' });
  });
  await page.route(/\/u\/lpqa98$/, async (route) => route.fulfill({ response: await route.fetch({ url: `${baseURL}/space/index.html` }) }));
  await page.goto('/u/lpqa98');
  const bar = page.getByTestId('space-not-open');
  await expect(bar).toBeVisible();
  await expect(bar).toContainText('Spaces on the web are not open for @lpqa98 yet.');
  await expect(bar.getByRole('link', { name: 'Open your account page' })).toHaveAttribute('href', '/access/');
});
