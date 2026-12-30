/* logicpacks.io/access/device/?code=ABCD-EFGH: approve `lp login` on a computer with this browser's LogicPacks sign-in.
   The registry (registry/devicelogin.py) makes the key and hands it to the waiting CLI; this page never sees the secret. */
(() => {
  'use strict';
  const API = 'https://api.logicpacks.io';
  const $app = document.getElementById('app');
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
  async function call(path, body) {
    const r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body || {}) });
    let d = {}; try { d = await r.json(); } catch { /* */ }
    if (!r.ok) { const e = new Error(d.error || ('Error ' + r.status)); e.status = r.status; throw e; }
    return d;
  }
  const norm = (c) => { c = String(c || '').toUpperCase().replace(/[^A-Z]/g, ''); return c.length === 8 ? c.slice(0, 4) + '-' + c.slice(4) : ''; };
  let me = null; try { me = JSON.parse(localStorage.getItem('lp-review-session') || 'null'); } catch { /* */ }
  const code = norm(new URLSearchParams(location.search).get('code'));

  const hero = (k, big, ...rest) => { $app.textContent = ''; $app.append(el('section', { class: 'a-hero' }, el('p', { class: 'a-k', text: k }), el('h1', { class: 'a-big', text: big }), ...rest)); };

  function askCode(msg) {
    const inp = el('input', { type: 'text', required: true, autocomplete: 'off', spellcheck: 'false', placeholder: 'ABCD-EFGH', 'aria-label': 'Code from your terminal' });
    // r2-signin-device-page-wording ('Sign in lp.'), r2-signin-device-code-wrong-format-no-message (a wrong format did nothing)
    const err = el('p', { class: 'err', role: 'alert', text: msg || '' });
    hero('lp login', 'Sign in your terminal.',
      el('p', { class: 'a-lede', text: 'Type the code your terminal shows.' }),
      el('div', { class: 'a-row' }, el('form', { class: 'code', onsubmit: (e) => {
        e.preventDefault(); const c = norm(inp.value);
        if (c) location.search = '?code=' + c;
        else { err.textContent = 'That doesn\'t look like the code your terminal shows: 8 letters, like ABCD-EFGH.'; inp.focus(); }
      } }, inp, el('button', { type: 'submit', text: 'Next' }))),
      err);
    inp.focus();
  }

  async function main() {
    if (!code) return askCode();
    if (!me || !me.token) {
      try { sessionStorage.setItem('lp-access-next', 'device'); sessionStorage.setItem('lp-device-code', code); } catch { /* */ }
      return hero('lp login · ' + code, 'Sign in first.',
        el('p', { class: 'a-lede', text: 'Sign in to LogicPacks in this browser. You come back here to approve your terminal.' }),
        el('div', { class: 'a-row' }, el('a', { class: 'gbtn', href: '/access?next=device' }, 'Sign in')));
    }
    let info;
    try { info = await call('/v1/web/access/device/info', { token: me.token, user_code: code }); }
    catch (x) {
      if (x.status === 401) { try { localStorage.removeItem('lp-review-session'); } catch { /* */ } me = null; return main(); }
      return askCode(x.message);
    }
    const err = el('p', { class: 'err', role: 'alert' });
    const yes = el('button', { class: 'gbtn', type: 'button', text: 'Allow' });
    const no = el('button', { class: 'quiet', type: 'button', text: 'Cancel' });
    const answer = async (approve) => {
      yes.disabled = no.disabled = true; err.textContent = '';
      try {
        const r = await call('/v1/web/access/device/approve', { token: me.token, user_code: code, approve });
        if (!approve) return hero('lp login', 'Cancelled.', el('p', { class: 'a-lede', text: 'Nothing was given to that computer. You can close this tab.' }));
        hero('lp login', 'Done.',
          el('p', { class: 'a-lede', text: 'The terminal is signed in as @' + r.handle + '. Go back to it; you can close this tab.' }),
          el('p', { class: 'a-note' }, 'It got its own key ("' + r.key.name + '": ' + r.key.services.join(', ') + '). Switch it off any time under ', el('a', { href: '/access?tab=keys', text: 'API keys' }), ' (your workspace lists it under Devices too).'));
      } catch (x) { err.textContent = x.message; yes.disabled = no.disabled = false; }
    };
    yes.addEventListener('click', () => answer(true)); no.addEventListener('click', () => answer(false));
    // The computer name is whatever the computer that started this sent (anybody can start one): plain text, small, labelled, never
    // bold or in a sentence of ours (bug r2-signin-device-page-spoofed-client-name).
    hero('lp login · ' + code, 'Allow lp?',
      el('p', { class: 'a-lede' }, 'A terminal wants to use LogicPacks as ', el('b', { text: '@' + info.handle }), ': deploy your apps and run your machines, and use AI models only if your account has them on.'),
      el('p', { class: 'a-note dv-from' }, 'Name given by the computer (not checked): ', el('span', { class: 'dv-client', text: String(info.client || '') }),
        info.country ? el('span', { class: 'dv-country', text: ' · started from ' + String(info.country) }) : null),
      el('p', { class: 'a-note dv-warn', role: 'note', text: 'Only allow this if you just ran lp login on your own computer and it shows ' + code + '. LogicPacks will never ask you to allow a computer to keep your account.' }),
      el('div', { class: 'a-row' }, yes, no), err);
  }
  main();
})();
