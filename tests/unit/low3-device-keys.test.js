// Low sweep r2-r5 (site): the lp login page, the API keys tab and the /access headers. The page scripts run in jsdom with the registry
// faked; nothing leaves this computer. Each test names its bug file (e2e-swarm/bugs/<file>).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
afterEach(() => { vi.unstubAllGlobals(); delete window.LPKeys; });

describe('/access/device/ (r2-signin-device-page-wording, r2-signin-device-code-wrong-format-no-message)', () => {
  const SRC = readFileSync('public/access/device/device.js', 'utf8');
  const BODY = readFileSync('public/access/device/index.html', 'utf8').match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
  it('a clear heading, and a code in the wrong format gets a message', async () => {
    document.body.innerHTML = BODY;
    localStorage.clear();
    window.history.replaceState(null, '', '/access/device/');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
    new Function(SRC)();
    await tick();
    const app = document.getElementById('app');
    expect(app.querySelector('h1').textContent).not.toBe('Sign in lp.');
    for (const v of ['1234-5678', 'WFBV', 'wfbv mmqx extra']) {
      const inp = app.querySelector('input');
      inp.value = v;
      inp.closest('form').requestSubmit();
      await tick(5);
      expect(location.search).toBe('');
      expect(app.querySelector('[role=alert]').textContent).toMatch(/doesn't look like the code your terminal shows/);
    }
  });
});

describe('API keys tab (keys.js)', () => {
  const SRC = readFileSync('public/access/keys.js', 'utf8');
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'class') n.className = v; else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(String(k)));
    return n;
  };
  const KEYS = [
    { id: 'k1', name: 'my key', hint: 'lpk_aa…1111', services: ['models'], limits: {}, created: 1 },
    { id: 'k2', name: 'glad-tiger, turns in chatqa-r1', hint: 'lpk_8x2x…otLs', services: ['models'], limits: {}, created: 1, machine: 'm02e75bfcfa.tt.26035014dbd094f0123456ab' },
    { id: 'k3', name: 'own box', hint: 'lpk_cc…3333', services: ['models'], limits: {}, created: 1, machine: 'm0aa11bb22c' },
    { id: 'k4', name: 'blocked', hint: 'lpk_dd…4444', services: ['models'], limits: {}, created: 1, blocked: { account: { tries: 2, last: 1 } } },
  ];
  function mount(rotateSecret) {
    document.body.innerHTML = '<div id="box"></div>';
    new Function(SRC)();
    const box = document.getElementById('box');
    const call = vi.fn(async (path) => {
      if (path.endsWith('/list')) return { keys: KEYS, services: [] };
      if (path.endsWith('/rotate')) return { secret: rotateSecret };
      return {};
    });
    window.LPKeys.keys(box, { el, call, token: 'lpw_a', num: (n) => String(n), day: () => '1 Jan' });
    return box;
  }
  it("r2-keys-shared-workspace-label: a key for turns in someone else's workspace is not 'In your workspace'", async () => {
    const box = mount();
    await tick();
    const rows = [...box.querySelectorAll('.k-item')];
    const shared = rows.find((r) => r.textContent.includes('glad-tiger'));
    const own = rows.find((r) => r.textContent.includes('own box'));
    expect(shared.textContent).not.toContain('In your workspace');
    expect(shared.textContent).toContain('shared workspace');
    expect(own.textContent).toContain('In your workspace');
  });
  it("r5-keys-access-keys-page-handle-only-oddities: lp's account calls are not counted as tries Change can allow", async () => {
    const box = mount();
    await tick();
    const row = [...box.querySelectorAll('.k-item')].find((r) => r.textContent.includes('lpk_dd'));
    expect(row.textContent).not.toMatch(/blocked tr(y|ies) this week/);
  });
  it('r4-keys-rotate-two-tabs-dead-secret: a newer secret from another tab replaces the shown one with a warning', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const box = mount('lpk_secret_tab0');
    await tick();
    const row = [...box.querySelectorAll('.k-item')].find((r) => r.textContent.includes('lpk_aa'));
    [...row.querySelectorAll('button')].find((b) => b.textContent === 'New secret').click();
    await tick();
    expect(box.textContent).toContain('lpk_secret_tab0');
    const v = JSON.stringify({ id: 'k1', tab: 'another-tab', t: Date.now() });
    window.dispatchEvent(new StorageEvent('storage', { key: 'lp-keys-rotated', newValue: v }));
    await tick();
    expect(box.textContent).not.toContain('lpk_secret_tab0');
    expect(box.textContent).toMatch(/newer secret in another tab/);
  });
});

describe('r2-site-access-pages-frameable: sign-in and lp login pages refuse frames', () => {
  it('_headers sends X-Frame-Options DENY and frame-ancestors none on /access and below', () => {
    const h = readFileSync('public/_headers', 'utf8');
    for (const path of ['/access', '/access/*']) {
      const block = h.split(/\n(?=\/)/).find((b) => b.split('\n')[0].trim() === path);
      expect(block, path).toBeTruthy();
      expect(block).toMatch(/X-Frame-Options: DENY/);
      expect(block).toMatch(/Content-Security-Policy: frame-ancestors 'none'/);
    }
  });
});
