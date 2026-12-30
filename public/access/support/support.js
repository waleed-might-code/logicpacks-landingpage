/* logicpacks.io/access/support: ask a question, read the answer. Signed-in people only (registry/adminops.py /v1/web/access/support). */
(() => {
  'use strict';
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let API = 'https://api.logicpacks.io';
  if (LOCAL) { try { const q = new URLSearchParams(location.search).get('api'); if (q) sessionStorage.setItem('lp-api', q); API = sessionStorage.getItem('lp-api') || API; } catch { /* */ } }
  const $ = document.getElementById('app');
  let me = null;
  try { me = JSON.parse(localStorage.getItem('lp-review-session') || 'null'); } catch { /* */ }
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (v == null) continue; if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); }
    n.append(...kids.flat().filter(Boolean));
    return n;
  };
  async function call(body) {
    const r = await fetch(API + '/v1/web/access/support', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ token: me && me.token, ...body }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || 'That did not work (' + r.status + '). Try again.'), { code: r.status });
    return d;
  }
  const when = (t) => new Date(t * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  // Signed out: sign in and come back here (next=support), or write by email: people who cannot sign in need help most
  // (r2-signin-support-unreachable-signed-out).
  const signin = () => $.replaceChildren(el('h1', { text: 'Support' }),
    el('p', {}, el('a', { class: 'btn solid', href: '/access/?next=support', text: 'Sign in to ask a question' })),
    el('p', { class: 'sup-mail' }, 'Can\'t sign in? Write to ', el('a', { href: 'mailto:hello@logicpacks.io?subject=' + encodeURIComponent('Sign-in help'), text: 'hello@logicpacks.io' }),
      ' with what happened and the email or @handle you use. Please leave out passwords and keys. We answer by email.'));
  function box(label, button, body) {
    const t = el('textarea', { required: '', maxlength: '4000' }), err = el('p', { class: 'err', role: 'alert' }), b = el('button', { class: 'btn solid go1', text: button });
    return el('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault(); b.disabled = true; err.textContent = '';
      try { await call({ ...body, body: t.value }); await load(); } catch (x) { if (x.code === 401) return signin(); err.textContent = x.message; b.disabled = false; }
    } }, el('label', {}, label, t), err, b);
  }
  const ST = { open: ['Waiting for us', 'wait'], answered: ['Answered', 'ok'], closed: ['Closed', ''] };
  async function load() {
    const { tickets } = await call({ action: 'list' });
    $.replaceChildren(el('h1', { text: 'Support' }), box('What went wrong? Please leave out passwords and keys.', 'Send', { action: 'new' }),
      ...tickets.map((t) => el('section', { class: 'q' }, el('b', { text: t.subject + ' ' }), el('span', { class: 'tag ' + ST[t.status][1], text: ST[t.status][0] }),
        t.messages.map((m) => el('p', {}, el('small', { text: (m.from === 'you' ? 'You' : m.from) + ', ' + when(m.ts) }), document.createTextNode(m.body))),
        box('Add to this', 'Reply', { action: 'reply', id: t.id }))));
  }
  if (!me || !me.token) signin();
  else load().catch((x) => x.code === 401 ? signin() : $.replaceChildren(el('h1', { text: 'Support' }), el('p', { class: 'err', text: x.message }), el('button', { class: 'btn', text: 'Try again', onclick: () => location.reload() })));
})();
