// r1-signin-login-csrf-silent-account-switch (site half): /access/#t=<token> must not silently switch a signed-in browser
// to another account. public/access/access.js runs here in jsdom with the registry faked; nothing leaves this computer.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('public/access/access.js', 'utf8');
const BODY = readFileSync('public/access/index.html', 'utf8').match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
const KEY = 'lp-review-session';
const ME = (handle) => ({ handle, onboarded: true, building: 'x', state: 'active', tier: 'signed', support_id: 'LP-1', links: [], plan: { state: 'none', items: {} }, credits: {} });

function boot({ stored, hash, tokens }) {
  document.body.innerHTML = BODY;
  localStorage.clear(); sessionStorage.clear();
  if (stored) localStorage.setItem(KEY, JSON.stringify(stored));
  window.history.replaceState(null, '', '/access/' + hash);
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
    HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  }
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
const stored = () => JSON.parse(localStorage.getItem(KEY) || 'null');
const tick = () => new Promise((r) => setTimeout(r, 30));
const dialog = () => document.querySelector('dialog');
afterEach(() => { vi.unstubAllGlobals(); document.querySelectorAll('dialog').forEach((d) => d.remove()); });

describe('/access #t= sign-in links', () => {
  it('signed in as @victim, a link for @lpqa98 asks first and Stay here keeps @victim', async () => {
    boot({ stored: { token: 'lpw_victim', handle: 'victim' }, hash: '#t=lpw_attacker', tokens: { lpw_victim: 'victim', lpw_attacker: 'lpqa98' } });
    await tick();
    const d = dialog();
    expect(d, 'a Switch accounts? prompt').toBeTruthy();
    expect(d.textContent).toContain('Switch accounts?');
    expect(d.textContent).toContain('@victim');
    expect(d.textContent).toContain('@lpqa98');
    const buttons = [...d.querySelectorAll('button')].map((b) => b.textContent);
    expect(buttons[0]).toBe('Stay here');
    expect(stored().token).toBe('lpw_victim');   // nothing switched while it asks
    d.querySelector('button').click();
    await tick();
    expect(stored()).toMatchObject({ token: 'lpw_victim' });
    expect(location.hash).toBe('');
  });
  it('Switch to @lpqa98 switches', async () => {
    boot({ stored: { token: 'lpw_victim', handle: 'victim' }, hash: '#t=lpw_attacker', tokens: { lpw_victim: 'victim', lpw_attacker: 'lpqa98' } });
    await tick();
    [...dialog().querySelectorAll('button')].find((b) => b.textContent === 'Switch to @lpqa98').click();
    await tick();
    expect(stored()).toMatchObject({ token: 'lpw_attacker', handle: 'lpqa98' });
  });
  it('your own link (same account, new session) goes straight in', async () => {
    boot({ stored: { token: 'lpw_old', handle: 'sara' }, hash: '#t=lpw_new', tokens: { lpw_old: 'sara', lpw_new: 'sara' } });
    await tick();
    expect(dialog()).toBeNull();
    expect(stored().token).toBe('lpw_new');
  });
  it('signed out (or the session here expired): straight in, no prompt', async () => {
    boot({ stored: null, hash: '#t=lpw_new', tokens: { lpw_new: 'sara' } });
    await tick();
    expect(dialog()).toBeNull();
    expect(stored().token).toBe('lpw_new');
    boot({ stored: { token: 'lpw_dead', handle: 'old' }, hash: '#t=lpw_new', tokens: { lpw_new: 'sara' } });
    await tick();
    expect(dialog()).toBeNull();
    expect(stored().token).toBe('lpw_new');
  });
  it('a used or expired link keeps the current session', async () => {
    boot({ stored: { token: 'lpw_victim', handle: 'victim' }, hash: '#t=lpw_gone', tokens: { lpw_victim: 'victim' } });
    await tick();
    expect(dialog()).toBeNull();
    expect(stored().token).toBe('lpw_victim');
  });
});
