// r2-signin-signout-other-tab-stale-signed-in, r4-signin-switch-account-other-tab-stale: another tab signs out or switches accounts,
// and this tab follows at once (the session is one localStorage key; the browser tells other tabs with a storage event).
// public/access/access.js runs in jsdom with the registry faked; nothing leaves this computer.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('public/access/access.js', 'utf8');
const BODY = readFileSync('public/access/index.html', 'utf8').match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
const KEY = 'lp-review-session';
const ME = (handle) => ({ handle, onboarded: true, building: 'x', state: 'active', tier: 'signed', support_id: 'LP-' + handle, links: [], plan: { state: 'none', items: {} }, credits: {} });
const tokens = { lpw_a: 'aaa', lpw_b: 'bbb' };

function boot(stored) {
  document.body.innerHTML = BODY;
  localStorage.clear(); sessionStorage.clear();
  localStorage.setItem(KEY, JSON.stringify(stored));
  window.history.replaceState(null, '', '/access/');
  vi.stubGlobal('fetch', vi.fn(async (url, opt) => {
    const body = opt && opt.body ? JSON.parse(opt.body) : {};
    if (String(url).endsWith('/v1/web/access/me')) {
      const h = tokens[body.token];
      return h ? new Response(JSON.stringify(ME(h)), { status: 200 }) : new Response(JSON.stringify({ error: 'expired' }), { status: 401 });
    }
    return new Response('{}', { status: 200 });
  }));
  new Function(SRC)();
}
const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
const other = (value) => {   // what another tab does: write the shared key, the browser fires "storage" here
  if (value) localStorage.setItem(KEY, JSON.stringify(value)); else localStorage.removeItem(KEY);
  window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: value ? JSON.stringify(value) : null }));
};
afterEach(() => vi.unstubAllGlobals());

describe('/access follows the other tabs', () => {
  it('signed out in another tab: this one shows the sign-in view', async () => {
    boot({ token: 'lpw_a', handle: 'aaa' });
    await tick();
    expect(document.getElementById('navR').textContent).toContain('Sign out');
    other(null);
    await tick();
    expect(document.getElementById('navR').textContent).not.toContain('Sign out');
    expect(document.getElementById('app').textContent).toContain('You signed out in another tab.');
  });
  it('switched to another account in another tab: this one shows that account', async () => {
    boot({ token: 'lpw_a', handle: 'aaa' });
    await tick();
    expect(document.getElementById('app').textContent).toContain('LP-aaa');
    other({ token: 'lpw_b', handle: 'bbb' });
    await tick();
    expect(document.getElementById('app').textContent).toContain('LP-bbb');
    expect(document.getElementById('navR').textContent).toContain('@bbb');
  });
});
