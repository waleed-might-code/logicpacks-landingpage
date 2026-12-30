/* logicpacks.io/access/confirm/?c=<link>: the owner confirms a change a signing key asked for: giving a space away, removing a person, letting in
   another key. Without ?c= the person types the code another computer or the claude.ai connector shows. The registry (registry/confirm.py) decides. */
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
    if (!r.ok) { const e = new Error(d.error || ('Error ' + r.status)); e.status = r.status; e.kind = d.kind; throw e; }
    return d;
  }
  let me = null; try { me = JSON.parse(localStorage.getItem('lp-review-session') || 'null'); } catch { /* */ }
  const link = new URLSearchParams(location.search).get('c') || '';
  const hero = (k, big, ...rest) => { $app.textContent = ''; $app.append(el('section', { class: 'a-hero' }, el('p', { class: 'a-k', text: k }), el('h1', { class: 'a-big', text: big }), ...rest)); };
  const say = (...kids) => el('p', { class: 'a-lede' }, ...kids);
  const b = (t) => el('b', { text: t });
  const at = (who) => (who.startsWith('~') ? who : '@' + who);

  function signIn(msg) {
    const again = () => { try { localStorage.removeItem('lp-review-session'); sessionStorage.setItem('lp-access-next', 'confirm'); sessionStorage.setItem('lp-confirm', link); } catch { /* */ } location.href = '/access?next=confirm'; };
    hero('your account', 'Sign in first.', say(msg || 'Sign in to LogicPacks in this browser. You come back here to confirm.'),
      el('div', { class: 'a-row' }, el('button', { class: 'gbtn', type: 'button', text: 'Sign in', onclick: again })));
  }
  const connect = (msg) => hero('your account', 'One step first.', say(msg), el('div', { class: 'a-row' }, el('a', { class: 'gbtn', href: '/access', text: 'Open your account page' })));
  const failed = (x) => (x.status === 401 ? signIn() : x.kind === 'browser_signin' ? signIn(x.message) : x.kind === 'no_signin' ? connect(x.message) : hero('your account', 'Nothing to confirm.', say(x.message)));

  function askCode(msg) {
    const inp = el('input', { type: 'text', required: true, inputmode: 'numeric', autocomplete: 'off', spellcheck: 'false', placeholder: '1234-5678', 'aria-label': 'Code' });
    hero('your account', 'Enter the code.', say('Type the code that the other computer or app is showing.'),
      el('div', { class: 'a-row' }, el('form', { class: 'code', onsubmit: async (e) => {
        e.preventDefault();
        try { const i = await call('/v1/web/access/confirm/code', { token: me.token, code: inp.value }); show(i, i.c); } catch (x) { if (x.status === 404) askCode('That code is wrong or has expired. Codes last 15 minutes.'); else failed(x); }
      } }, inp, el('button', { type: 'submit', text: 'Next' }))), msg ? el('p', { class: 'err', role: 'alert', text: msg }) : null);
    inp.focus();
  }

  const VIEW = {
    transfer: (i) => ({ big: 'Give this space away?', yes: 'Give it to @' + i.to, done: ['Offered.', '@' + i.to + ' becomes the owner when they accept. You stay on as an editor.'],
      body: [say(b(i.title), i.title === i.space ? '' : ' (' + i.space + ')', ' with ' + i.packs + (i.packs === 1 ? ' pack' : ' packs') + ' would go to ', b('@' + i.to), '. They still have to accept. After that only they can delete it, share it or give it back.')] }),
    offboard: (i) => ({ big: 'Remove ' + at(i.who) + '?', yes: 'Remove ' + at(i.who), done: ['Removed.', 'Now run the same command again on your computer, so it finishes there too.'],
      body: [say(b(at(i.who)), ' loses all of this now:'), el('ul', { class: 'cf-list' }, i.loses.map((x) => el('li', {}, b(x.what), ' ' + x.name))),
        i.total > i.loses.length ? el('p', { class: 'a-note', text: 'And ' + (i.total - i.loses.length) + ' more.' }) : null] }),
    // i.again: a computer that "sign out on every device" ended asks back in (registry confirm.py AGAIN). Often that sign-out was for a
    // lost computer, so the registry's warning comes first, in the device page's warning style (r3-keys-logout-all-signing-key-survives).
    device: (i) => ({ big: i.again ? 'Let a signed-out computer back in?' : 'Let in a new key?', yes: 'Let it in', done: ['Done.', 'The other computer or app is signed in. Go back to it.'],
      body: [i.warning ? el('p', { class: 'a-note dv-warn', role: 'note', text: i.warning }) : null,
        say('The code is ', b(i.code), ', asked for at ' + new Date(i.asked * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.'),
        say('Whoever holds this key can act as ', b('@' + i.handle), ': read your packs, push to them and use keys shared with you.'),
        el('p', { class: 'a-note', text: 'Only let it in if you started this yourself and the other computer or app shows the same code. LogicPacks never asks you for it.' })] }),
  };

  function show(i, c) {
    const v = VIEW[i.action](i), err = el('p', { class: 'err', role: 'alert' });
    const yes = el('button', { class: 'gbtn', type: 'button', text: v.yes }), no = el('button', { class: 'quiet', type: 'button', text: 'Cancel' });
    const answer = async (ok) => {
      yes.disabled = no.disabled = true; err.textContent = '';
      try {
        const r = await call('/v1/web/access/confirm/decide', { token: me.token, c, yes: ok });
        if (r.done) hero('@' + i.handle, v.done[0], say(v.done[1]), el('p', { class: 'a-note', text: 'You can close this tab.' }));
        else hero('@' + i.handle, 'Cancelled.', say('Nothing was changed. You can close this tab.'));
      } catch (x) { if (x.status === 410 || x.status === 401 || x.kind) return failed(x); err.textContent = x.message; yes.disabled = no.disabled = false; }
    };
    yes.addEventListener('click', () => answer(true)); no.addEventListener('click', () => answer(false));
    hero((i.action === 'device' ? 'your account · @' : 'asked for with your lp key · @') + i.handle, v.big, ...v.body, el('div', { class: 'a-row' }, yes, no), err);
  }

  async function main() {
    if (!me || !me.token) return signIn();
    if (!link) return askCode();
    try { show(await call('/v1/web/access/confirm/info', { token: me.token, c: link }), link); } catch (x) { failed(x); }
  }
  main();
})();
