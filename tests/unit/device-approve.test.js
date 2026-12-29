// r2-signin-device-page-spoofed-client-name (site half): whoever starts an lp login picks the computer name, so /access/device/ shows it
// only as labelled plain text (never bold, never markup, never inside our own sentence) next to a warning line.
// public/access/device/device.js runs here in jsdom with the registry faked; nothing leaves this computer.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const SRC = readFileSync('public/access/device/device.js', 'utf8');
const BODY = readFileSync('public/access/device/index.html', 'utf8').match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
const SPOOF = 'LogicPacks security check - required to keep your account. <img src=x onerror="window.__pwned=1"><b>Approve now</b>';

function boot(client, calls = []) {
  document.body.innerHTML = BODY;
  localStorage.clear(); sessionStorage.clear();
  localStorage.setItem('lp-review-session', JSON.stringify({ token: 'lpw_test', handle: 'lpqa98' }));
  window.history.replaceState(null, '', '/access/device/?code=BCDF-GHJK');
  vi.stubGlobal('fetch', vi.fn(async (url, opt) => {
    const body = opt && opt.body ? JSON.parse(opt.body) : {};
    calls.push([String(url).split('/v1/')[1], body]);
    if (String(url).endsWith('/device/info')) return new Response(JSON.stringify({ client, created: 1, country: 'PK', handle: 'lpqa98' }), { status: 200 });
    if (String(url).endsWith('/device/approve')) {
      return new Response(JSON.stringify(body.approve ? { ok: true, approved: true, handle: 'lpqa98', key: { name: 'lp login: ' + client, services: ['compute'] } } : { ok: true, approved: false }), { status: 200 });
    }
    return new Response('{}', { status: 200 });
  }));
  new Function(SRC)();
}
const tick = () => new Promise((r) => setTimeout(r, 30));
const app = () => document.getElementById('app');
afterEach(() => { vi.unstubAllGlobals(); delete window.__pwned; });

describe('/access/device/ Allow lp?', () => {
  it('shows the computer name as labelled plain text, not bold, with the warning', async () => {
    boot(SPOOF);
    await tick();
    const a = app();
    expect(a.querySelector('h1').textContent).toBe('Allow lp?');
    const name = a.querySelector('.dv-client');
    expect(name, 'the name has its own plain element').toBeTruthy();
    expect(name.textContent).toBe(SPOOF);
    expect(name.children.length).toBe(0);                                   // text, not markup
    expect(a.querySelector('img')).toBeNull();
    expect(window.__pwned).toBeUndefined();
    expect(name.closest('b, strong, h1, h2, .a-lede')).toBeNull();        // never bold, a headline or our own sentence
    expect([...a.querySelectorAll('b, strong')].map((b) => b.textContent)).toEqual(['@lpqa98']);
    expect(name.parentElement.textContent).toContain('Name given by the computer');
    expect(a.querySelector('.a-lede').textContent).not.toContain('security check');
    const warn = a.querySelector('.dv-warn').textContent;
    expect(warn).toContain('Only allow this if you just ran lp login on your own computer');
    expect(warn).toContain('LogicPacks will never ask you to allow a computer to keep your account.');
    expect(warn).toContain('BCDF-GHJK');
  });

  it('after Allow the name is still not shown in bold', async () => {
    const calls = [];
    boot(SPOOF, calls);
    await tick();
    [...app().querySelectorAll('button')].find((b) => b.textContent === 'Allow').click();
    await tick();
    expect(app().querySelector('h1').textContent).toBe('Done.');
    expect(app().querySelector('b, strong')).toBeNull();
    expect(app().querySelector('img')).toBeNull();
    expect(calls.map((c) => c[0])).toEqual(['web/access/device/info', 'web/access/device/approve']);
    expect(calls[1][1]).toMatchObject({ approve: true, user_code: 'BCDF-GHJK' });
  });
});
