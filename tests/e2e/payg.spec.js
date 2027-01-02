import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { SUPPLIERS, hashedHits } from '../lib/hashed-words.js';

// Pay as you go on /access (public/access/access.js) and /pricing. The registry is faked in the browser: nothing leaves this computer.
// PAYG_PICTURES=<folder> also saves desktop and phone pictures.
const PICS = process.env.PAYG_PICTURES || '';
if (PICS) mkdirSync(PICS, { recursive: true });
const shot = async (page, name) => { if (PICS) await page.screenshot({ path: join(PICS, name + '.png'), fullPage: false }); };

const PRICES = {
  version: 3,
  chat: [
    { id: 'gpt-oss-20b', label: 'GPT-OSS 20B (Default)', in_per_m: 0.17, cached_per_m: 0.17, out_per_m: 0.36, tokens_per_usd: 4048582, basis: 'reference', source: 'https://groq.com/pricing', read: '2026-12-24' },
    { id: 'mistral-5-nano', label: 'Mistral 5 Nano (Smarter)', in_per_m: 0.105, cached_per_m: 0.0125, out_per_m: 0.3, tokens_per_usd: 6250000, basis: 'official', source: 'https://mistral.ai/pricing', read: '2026-12-24' },
    { id: 'deepseek-flash', label: 'DeepSeek Flash', in_per_m: 0.3, cached_per_m: 0.006, out_per_m: 1.2, tokens_per_usd: 1481481, basis: 'official', source: 'https://api-docs.deepseek.com/quick_start/pricing', read: '2026-12-24', note: 'half price off-peak' },
    { id: 'google/gemini-3.8-flash', label: 'Gemini 3.8 Flash', in_per_m: 0.75, cached_per_m: 0.075, out_per_m: 3.75, tokens_per_usd: 860215, basis: 'official', source: 'https://ai.google.dev/pricing', read: '2026-12-24', until: '2027-01-01', next: { from: '2027-01-01', in_per_m: 1.5, out_per_m: 7.5 } },
  ],
  media: [
    { id: 'nanobanana-lite-MF', label: 'Nano Banana 2 Lite', kind: 'image', unit: 'image', tiers: { '*': 0.0336 }, per_usd: 29.8, basis: 'official', source: 'https://ai.google.dev/pricing', read: '2026-12-24' },
    { id: 'seedance-2.0-mini-YH', label: 'Seedance 2.0 mini', kind: 'video', unit: 'second', tiers: { '480p': 0.04, '720p': 0.08 }, per_usd: 25, basis: 'official', source: 'https://deepinfra.com/x', read: '2026-12-24' },
  ],
  gpu: 'the live GPU price list, per minute of use',
};
const PAYG = (o = {}) => ({
  on: true,
  presets: [{ amount: 5, credits: '5.00', fee: '0.60', total: '5.60', currency: 'USD' }, { amount: 25, credits: '25.00', fee: '1.69', total: '26.69', currency: 'USD' }],
  min: 5, max: 500, never_expires: true, order: 'Your monthly plan is used first, then these credits.',
  text: 'Pay as you go: add credits any time.',
  balance_usd: 3.2, left_usd: 3.2, held_usd: 0, negative: false, today_usd: 0.4, day_max_usd: 20,
  history: [{ ts: 1766570000, kind: 'credit', usd: 5, model: null, units: null, tokens: 0, status: 'applied' },
    { ts: 1766573600, kind: 'charge', usd: -1.8, model: 'deepseek-flash', units: null, tokens: 120000, status: 'ok' }],
  ...o,
});
const ME = (payg) => ({
  handle: 'sara', onboarded: true, building: 'a salon page', state: 'active', tier: 'signed', support_id: 'LP-7K3Q', links: [], google: true,
  plan: { state: 'none', items: { compute_credits: 30 } },
  paid: { on: true, state: 'none', price: { price: '1.00', fee: '0.38', total: '1.38' }, items: {} },
  credits: {}, ...(payg === undefined ? {} : { payg }),
});
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
const SIGNED = () => { localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'sara' })); };

// fake: { me, pay(body) -> [status, json] }; returns the list of pay calls
async function fake(page, { me, pay = () => [200, {}] }) {
  const calls = [];
  await page.route('https://api.logicpacks.io/**', async (route) => {
    const u = route.request().url();
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { ...CORS, 'Access-Control-Allow-Headers': '*' } });
    if (u.endsWith('/v1/web/access/me')) return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify(typeof me === 'function' ? me() : me) });
    if (u.endsWith('/v1/web/access/pay')) {
      const b = JSON.parse(route.request().postData() || '{}'); calls.push(b);
      const [st, d] = pay(b, calls); return route.fulfill({ status: st, headers: CORS, body: JSON.stringify(d) });
    }
    return route.fulfill({ status: 200, headers: CORS, body: '{}' });
  });
  await page.route(/challenges\.cloudflare\.com|machines\.techrealm\.online/, (r) => r.abort());
  return calls;
}
const box = (page) => page.locator('#credits');

test.describe('Add credits on /access', () => {
  test('hidden when the switch is off or /me has no payg', async ({ page }) => {
    await page.addInitScript(SIGNED);
    await fake(page, { me: ME({ on: false }) });
    await page.goto('/access/');
    await expect(page.getByText('LP-7K3Q').first()).toBeVisible();
    await expect(box(page)).toHaveCount(0);
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await fake(page, { me: ME(undefined) });
    await page.reload();
    await expect(page.getByText('LP-7K3Q').first()).toBeVisible();
    await expect(box(page)).toHaveCount(0);
  });

  for (const [name, vp] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    test('presets show their totals, balance and order (' + name + ')', async ({ page }) => {
      await page.setViewportSize(vp);
      await page.addInitScript(SIGNED);
      await fake(page, { me: ME(PAYG()), pay: (b) => b.action === 'payg' ? [200, PAYG({ prices: PRICES })] : [200, {}] });
      await page.goto('/access/');
      const b = box(page);
      await expect(b).toBeVisible();
      await expect(b.locator('.v')).toHaveText('$3.20credits left · never expire');
      await expect(b).toContainText('Your monthly plan is used first, then these credits.');
      const pre = b.locator('.pgo button');
      await expect(pre).toHaveCount(2);
      await expect(pre.nth(0)).toHaveText('Add $5$5.60 with card fee');
      await expect(pre.nth(1)).toHaveText('Add $25$26.69 with card fee');
      await expect(b).not.toContainText('Below zero');
      await b.scrollIntoViewIfNeeded();
      await shot(page, 'add-credits-' + name);
      await page.getByText('What a call costs').click();
      await expect(b.locator('table tbody tr')).toHaveCount(6);
      await expect(b.locator('table')).toContainText('about 4,000,000 tokens per $1');
      await expect(b.locator('table')).toContainText('$0.17 in · $0.36 out per 1M tokens');
      await expect(b.locator('table')).toContainText('$0.30 in · $1.20 out per 1M tokens · half price off-peak');
      await expect(b.locator('table')).toContainText('about 30 images per $1');
      await expect(b.locator('table')).toContainText('from 2027-01-01: $1.50 / $7.50');
      await expect(b.locator('table')).toContainText('up to about 25 seconds per $1');
      await expect(b.locator('table')).toContainText('480p $0.04 · 720p $0.08 per second');
      await expect(b.locator('table')).toContainText('$0.0336 per image');
      await expect(b).toContainText('GPUs: the live GPU price list, per minute of use.');
      const t = await b.textContent();
      expect(t).not.toMatch(/https?:|our cost/i);
      expect(hashedHits(t, SUPPLIERS)).toEqual([]);
      await b.locator('table').scrollIntoViewIfNeeded();
      await shot(page, 'what-a-call-costs-' + name);
    });
  }

  test('custom amount: credits + card fee = total, live from payg_quote', async ({ page }) => {
    await page.addInitScript(SIGNED);
    const calls = await fake(page, { me: ME(PAYG()), pay: (b) => b.action === 'payg_quote' ? [200, { credits: '12.00', fee: '0.97', total: '12.97', currency: 'USD' }] : [200, {}] });
    await page.goto('/access/');
    const inp = box(page).locator('.pcustom input');
    await inp.fill('3');
    await expect(box(page).locator('.pq')).toHaveText('Add from $5 to $500.');
    await inp.fill('12');
    await expect(box(page).locator('.pq')).toHaveText('$12.00 credits + $0.97 card fee = $12.97');
    expect(calls.filter((c) => c.action === 'payg_quote').map((c) => [c.amount, c.token])).toEqual([[12, 'lpw_test']]);
    await box(page).scrollIntoViewIfNeeded();
    await shot(page, 'custom-amount-desktop');
  });

  test('checkout opens the card page the server gives', async ({ page }) => {
    await page.addInitScript(SIGNED);
    const calls = await fake(page, { me: ME(PAYG()), pay: (b) => b.action === 'payg_checkout' ? [200, { url: 'https://pay.example.test/c/abc', credits: '25.00', fee: '1.69', total: '26.69' }] : [200, {}] });
    await page.route('https://pay.example.test/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>card page</h1>' }));
    await page.goto('/access/');
    await box(page).locator('.pgo button').nth(1).click();
    await page.waitForURL('https://pay.example.test/c/abc');
    expect(calls.find((c) => c.action === 'payg_checkout')).toEqual({ token: 'lpw_test', action: 'payg_checkout', amount: 25 });
  });

  test('checkout refusals: the new-account limit and "opens soon" are shown; switched off hides the box', async ({ page }) => {
    await page.addInitScript(SIGNED);
    let reply = [429, { error: 'New accounts can add up to $25 a day for their first week. You can add $20.00 more today.' }];
    await fake(page, { me: ME(PAYG({ new_account_room: 20, new_account_text: 'New accounts can add up to $25 a day for their first week.' })), pay: () => reply });
    await page.goto('/access/');
    await expect(box(page)).toContainText('New accounts can add up to $25 a day for their first week. You can add $20.00 more today.');
    await box(page).locator('.pgo button').nth(1).click();
    await expect(box(page).locator('.err')).toHaveText('New accounts can add up to $25 a day for their first week. You can add $20.00 more today.');
    await expect(box(page).locator('.pgo button').nth(1)).toBeEnabled();
    reply = [503, { error: 'Adding credits opens soon. Nothing was charged.' }];
    await box(page).locator('.pgo button').nth(0).click();
    await expect(box(page).locator('.err')).toHaveText('Adding credits opens soon. Nothing was charged.');
    reply = [404, { error: 'Pay as you go is not open yet.' }];
    await box(page).locator('.pgo button').nth(0).click();
    await expect(box(page)).toHaveCount(0);
    await expect(page.locator('#app')).toContainText('Pay as you go is not open yet.');
  });

  test('a negative balance says why', async ({ page }) => {
    await page.addInitScript(SIGNED);
    await fake(page, { me: ME(PAYG({ balance_usd: -5, left_usd: -5, negative: true })) });
    await page.goto('/access/');
    await expect(box(page).locator('.v')).toHaveText('-$5.00credits');
    await expect(box(page)).toContainText('Below zero because a payment was refunded or disputed. Add credits to use it again.');
    await box(page).scrollIntoViewIfNeeded();
    await shot(page, 'negative-desktop');
  });

  test('?credits=1 is kept through sign-in, then the box is in view', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await fake(page, { me: ME(PAYG()) });
    await page.goto('/access/?credits=1');
    await expect(page.locator('h1')).toHaveText('Sign in to add credits.');
    await expect(page.locator('a.gbtn')).toHaveAttribute('href', /next=stay$/);
    expect(await page.evaluate(() => sessionStorage.getItem('lp-access-credits'))).toBe('1');
    await shot(page, 'signed-out-credits-phone');
    // back from Google (or an email code): the session arrives in the hash, the query is gone
    await page.goto('/access/#t=lpw_test');
    await expect(box(page)).toBeInViewport();
    expect(await page.evaluate(() => sessionStorage.getItem('lp-access-credits'))).toBeNull();
    await shot(page, 'after-sign-in-phone');
  });

  test('?credits=done: payment received, then the balance updates', async ({ page }) => {
    await page.addInitScript(SIGNED);
    let n = 0;
    await fake(page, { me: ME(PAYG()), pay: (b) => b.action === 'payg' ? (++n < 2 ? [200, PAYG({ pending: [{ credits: 5, ts: 1766577200, state: 'owed' }] })] : [200, PAYG({ balance_usd: 8.2, left_usd: 8.2 })]) : [200, {}] });
    await page.goto('/access/?credits=done');
    await expect(box(page).locator('.pnote')).toHaveText('Payment received: your credits show here within a few minutes.');
    expect(new URL(page.url()).search).toBe('');
    await expect(box(page)).toBeInViewport();
    await expect(box(page)).toContainText('$5.00: on the way', { timeout: 8000 });
    await shot(page, 'back-from-card-page-desktop');
    await expect(box(page).locator('.pnote')).toHaveText('Credits added: $8.20 credits left.', { timeout: 10000 });
    await expect(box(page).locator('.v')).toHaveText('$8.20credits left · never expire');
    await shot(page, 'credits-added-desktop');
  });
});

test.describe('/pricing', () => {
  for (const [name, vp] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    test('one pay as you go line and an Add credits button (' + name + ')', async ({ page }) => {
      await page.setViewportSize(vp);
      await page.route('https://api.logicpacks.io/**', (r) => r.fulfill({ status: 404, headers: CORS, body: '{}' }));
      await page.goto('/pricing');
      const line = page.getByTestId('payg');
      await expect(line).toContainText('Pay as you go: add $5, $25 or any amount up to $500. Credits never expire and are used after your monthly plan');
      await expect(line).toContainText('It works on Free too');
      await expect(page.getByTestId('add-credits')).toHaveAttribute('href', '/access/?credits=1');
      await line.scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, -260));
      await shot(page, 'pricing-' + name);
    });
  }
});

// Suppliers and our own costs never appear on the built site (Waleed 2026-12-21). The checkout page itself is fine to open.
test('no supplier names or our costs in the built pages people pay from', () => {
  // supplier names are checked by hash (tests/lib/hashed-words.js) so this public file does not list them
  const bad = /our cost/i;
  const hits = [];
  const look = (p) => { const s = readFileSync(p, 'utf8'), m = s.match(bad); if (m) hits.push(p + ': ' + m[0]); for (const w of hashedHits(s, SUPPLIERS)) hits.push(p + ': ' + w); };
  // the team's own queue (/access/admin) is left out: it shows the team our costs on purpose
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === 'admin') continue; if (statSync(p).isDirectory()) walk(p); else if (/\.(html|md|txt|js|css|json)$/.test(f)) look(p); } };
  walk('dist/access');
  for (const p of ['dist/pricing.html', 'dist/pricing.md', 'dist/pricing.json', 'dist/index.html', 'dist/index.md', 'dist/grants.md', 'dist/gpu.html', 'dist/gpu.md']) look(p);
  expect(statSync('dist/access/access.js').size).toBeGreaterThan(1000);
  expect(hits).toEqual([]);
});
