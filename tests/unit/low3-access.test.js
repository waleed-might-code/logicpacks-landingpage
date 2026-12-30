// Low sweep r2-r5 (site): /access sign-in and account page. public/access/access.js runs here in jsdom with the registry faked;
// nothing leaves this computer. Each test names the bug file it covers (e2e-swarm/bugs/<file>).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('public/access/access.js', 'utf8');
const HTML = readFileSync('public/access/index.html', 'utf8');
const BODY = HTML.match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
const KEY = 'lp-review-session';
const ME = (handle, extra = {}) => ({ handle, onboarded: true, building: 'x', state: 'active', tier: 'signed', support_id: 'LP-1', links: [], plan: { state: 'none', items: {} }, credits: {}, machine: {}, ...extra });

let calls = [];
// routes: { '<path end>': (body) => [status, json] | Promise (never answers) }
function boot({ stored, url = '/access/', routes = {}, tokens = {}, keepStorage = false }) {
  document.body.innerHTML = BODY;
  if (!keepStorage) { localStorage.clear(); sessionStorage.clear(); }
  if (stored) localStorage.setItem(KEY, JSON.stringify(stored));
  window.history.replaceState(null, '', url);
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
    HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  }
  calls = [];
  vi.stubGlobal('fetch', vi.fn(async (u, opt) => {
    const path = String(u).replace(/^https?:\/\/[^/]+/, '');
    const body = opt && opt.body ? JSON.parse(opt.body) : {};
    calls.push([path, body]);
    for (const [end, fn] of Object.entries(routes)) {
      if (path.endsWith(end) || path.includes(end)) {
        const r = await fn(body);
        return new Response(JSON.stringify(r[1] || {}), { status: r[0] });
      }
    }
    if (path.endsWith('/v1/web/access/me')) {
      const h = tokens[body.token];
      return h ? new Response(JSON.stringify(typeof h === 'string' ? ME(h) : h), { status: 200 }) : new Response(JSON.stringify({ error: 'Your sign-in expired.' }), { status: 401 });
    }
    return new Response('{}', { status: 200 });
  }));
  new Function(SRC)();
}
const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
const app = () => document.getElementById('app');
const navR = () => document.getElementById('navR');
const stored = () => JSON.parse(localStorage.getItem(KEY) || 'null');
const button = (root, text) => [...root.querySelectorAll('button')].find((b) => b.textContent === text);
afterEach(() => { vi.unstubAllGlobals(); document.querySelectorAll('dialog').forEach((d) => d.remove()); });

describe('r2-signin-signout-other-tab-stale-signed-in: a session that ended shows signed out', () => {
  it('Renew answered 401 for this session: the page goes to sign-in, not "expired" under a signed-in header', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'lpqa98' }, tokens: { lpw_a: 'lpqa98' }, routes: { '/v1/web/access/renew': () => [401, { error: 'Your sign-in expired.' }] } });
    await tick();
    expect(button(navR(), 'Sign out')).toBeTruthy();
    button(app(), 'Renew').click();
    await tick();
    expect(button(navR(), 'Sign out'), 'no signed-in header').toBeUndefined();
    expect(stored()).toBeNull();
    expect(app().textContent).toMatch(/Sign in with Google/);
  });
  it('Open my workspace with an ended session says so and stays here', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'lpqa98' }, tokens: { lpw_a: 'lpqa98' }, routes: { '/v1/web/link-code': () => [401, { error: 'Your sign-in expired.' }] } });
    await tick();
    button(app(), 'Open my workspace').click();
    await tick();
    expect(stored()).toBeNull();
    expect(button(navR(), 'Sign out')).toBeUndefined();
    expect(app().textContent).toMatch(/Sign in with Google/);
  });
});

describe('r2-signin-signout-stalled-network-no-feedback', () => {
  it('Sign out on a network that never answers: signed out here at once, the button says so', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'lpqa98' }, tokens: { lpw_a: 'lpqa98' }, routes: { '/v1/web/logout': () => new Promise(() => {}) } });
    await tick();
    const b = button(navR(), 'Sign out');
    b.click();
    await tick(20);
    expect(stored(), 'the session is gone from this browser before the server answers').toBeNull();
    expect(b.disabled).toBe(true);
    expect(b.textContent).toBe('Signing out…');
  });
});

describe('r4-signin-switch-account-other-tab-stale: switching ends the replaced session', () => {
  it('Switch to @b sends logout for the old token', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'aa' }, url: '/access/#t=lpw_b', tokens: { lpw_a: 'aaa', lpw_b: 'bbb' } });
    await tick();
    button(document.querySelector('dialog'), 'Switch to @bbb').click();
    await tick();
    expect(stored().token).toBe('lpw_b');
    expect(calls.some(([p, b]) => p.endsWith('/v1/web/logout') && b.token === 'lpw_a'), 'old session ended').toBe(true);
  });
});

describe('r2-signin-email-code-box-lost-on-reload', () => {
  it('after "Email me a code", a reload brings the code box back', async () => {
    boot({ routes: { '/v1/web/access/email-code': () => [200, { id: 'ec_1' }] } });
    await tick();
    const mail = app().querySelector('input[type=email]');
    mail.value = 'lpqa-si2@example.com';
    mail.closest('form').requestSubmit();
    await tick();
    expect(app().querySelector('input[autocomplete=one-time-code]')).toBeTruthy();
    boot({ keepStorage: true, routes: { '/v1/web/access/email-verify': (b) => [200, b.id === 'ec_1' ? { token: 'lpw_n', handle: 'n' } : {}] } });
    await tick();
    const code = app().querySelector('input[autocomplete=one-time-code]');
    expect(code, 'code box after reload').toBeTruthy();
    expect(app().textContent).toContain('Sent to lpqa-si2@example.com');
  });
});

describe('r2-site-code-box-no-route-error', () => {
  it("a code with '/' or '<' gets the plain message and never reaches the router; empty says so", async () => {
    boot({ routes: { '/check-code/': () => [404, { error: 'no route' }] } });
    await tick();
    const inp = app().querySelector('input[aria-label="Credits or invite code"]');
    const form = inp.closest('form');
    for (const v of ['a/b', '<b>x</b>']) {
      inp.value = v; form.requestSubmit(); await tick();
      expect(form.parentElement.textContent).toContain('That code is not valid (or used up).');
      expect(form.parentElement.textContent).not.toContain('no route');
    }
    expect(calls.filter(([p]) => p.includes('/check-code/')).length).toBe(0);
    inp.value = ''; form.requestSubmit(); await tick();
    expect(form.parentElement.textContent).toContain('Type your code first.');
  });
});

describe('r2-signin-old-access-list-wording + r2-signin-account-page-misleading-text + r3/r5 copy', () => {
  it('the page title and meta are sign-in words', () => {
    expect(HTML).toMatch(/<title>Sign in · LogicPacks<\/title>/);
    expect(HTML).not.toMatch(/access list|get a machine/i);
  });
  it('the account did not load: no "access list", no "Error 504 You", no "New here?"', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'lpqa98' }, routes: { '/v1/web/access/me': () => [504, {}] } });
    await tick();
    const t = app().textContent;
    expect(t).toContain('Your account did not load.');
    expect(t).not.toMatch(/access list/i);
    expect(t).not.toMatch(/Error 504 You/);
    expect(t).not.toContain('New here?');
  });
  it('profile: share text, Google card, AI card with tokens left, plan card next to compute credits', async () => {
    const prof = ME('lpqa98', { credits: { compute: { balance: 30, granted: 30 }, ai: { left: 1106096 } } });
    boot({ stored: { token: 'lpw_a', handle: 'lpqa98' }, tokens: { lpw_a: prof } });
    await tick();
    const t = app().textContent;
    expect(t).not.toContain('without your passkey');
    expect(t).not.toMatch(/Ask for AI credits for your managed key/);
    expect(t).not.toContain('No workspace time on your account?');
    const x = [...app().querySelectorAll('a')].find((a) => a.textContent === 'Post on X');
    expect(decodeURIComponent(x.href)).not.toMatch(/access list/);
  });
  it('a dead #t= link while signed out says the link was used or expired', async () => {
    boot({ url: '/access/#t=lpw_dead' });
    await tick();
    expect(app().textContent).toContain('That sign-in link was used or has expired.');
  });
  it('setup not finished: the status line still shows (r5 f)', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'n' }, url: '/access/#linked=1', tokens: { lpw_a: ME('n', { onboarded: false, building: '' }) } });
    await tick();
    expect(app().textContent).toContain('Finish setup.');
    expect(app().textContent).toContain('Google is connected.');
  });
  it('r2-packs-space-web-opens-finish-setup: from `lp space web` (no space page) the setup view says where packs are', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'n' }, url: '/access/?from=space', tokens: { lpw_a: ME('n', { onboarded: false, building: '' }) } });
    await tick();
    expect(app().textContent).toContain('Finish setup.');
    expect(app().textContent).toContain('Spaces on the web are not open for your account yet.');
  });
  it('no AI balance call on load (403 on every load without the AI service)', async () => {
    boot({ stored: { token: 'lpw_a', handle: 'lpqa98' }, tokens: { lpw_a: 'lpqa98' } });
    await tick();
    expect(calls.some(([p]) => p.includes('/ai/v1/account/balance'))).toBe(false);
  });
});

describe('r2-signin-support-unreachable-signed-out', () => {
  it('the sign-in page links to help', async () => {
    boot({});
    await tick();
    expect([...app().querySelectorAll('a')].some((a) => a.getAttribute('href') === '/access/support/')).toBe(true);
  });
  it('the support page signed out: email help and a sign-in that comes back', () => {
    const page = readFileSync('public/access/support/index.html', 'utf8');
    document.body.innerHTML = page.match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
    localStorage.clear();
    new Function(readFileSync('public/access/support/support.js', 'utf8'))();
    const links = [...document.querySelectorAll('#app a')].map((a) => a.getAttribute('href'));
    expect(links).toContain('/access/?next=support');
    expect(links.some((h) => h.startsWith('mailto:hello@logicpacks.io'))).toBe(true);
    expect(document.querySelector('header.nav svg'), 'the mark shows on phones (the name is hidden under 480 px)').toBeTruthy();
  });
});
