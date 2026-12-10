/* logicpacks.io/access/admin: the request queue, people by supportID, grants, ban/slow, compute, codes, agent tokens, budget.
   Every action goes to the registry (registry/access.py /v1/web/access/admin/*), which checks the admin and writes the ledger. */
(() => {
  'use strict';
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let API = 'https://api.logicpacks.io';
  if (LOCAL) { try { const q = new URLSearchParams(location.search).get('api'); if (q) sessionStorage.setItem('lp-api', q); API = sessionStorage.getItem('lp-api') || API; } catch { /* */ } }
  const KEY = 'lp-review-session';
  const $ = document.getElementById('app');
  let me = null;
  try { me = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* */ }
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.get('t')) { me = { token: hp.get('t'), handle: '' }; localStorage.setItem(KEY, JSON.stringify(me)); history.replaceState(null, '', location.pathname); }

  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'class') n.className = v; else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(String(k)));
    return n;
  };
  async function call(a, body) {
    const r = await fetch(API + '/v1/web/access/admin/' + a, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ token: me && me.token, ...(body || {}) }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Error ' + r.status);
    return d;
  }
  const when = (t) => t ? new Date(t * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const out = el('pre', { hidden: true });
  const show = (d) => { out.hidden = false; out.textContent = JSON.stringify(d, null, 2); };
  const fail = (x) => { out.hidden = false; out.textContent = 'Error: ' + x.message; };

  async function queue(box, status) {
    box.textContent = 'Loading…';
    try {
      const { requests } = await call('queue', { status });
      box.textContent = '';
      if (!requests.length) { box.append(el('p', { text: 'Nothing ' + status + '.' })); return; }
      box.append(el('table', {}, el('tr', {}, ['When', 'Who', 'Type', 'Amount', 'Reason', 'Flags', ''].map((h) => el('th', { text: h }))),
        requests.map((r) => {
          const amt = el('input', { type: 'number', step: 'any', value: r.amount == null ? '' : r.amount });
          const note = el('input', { placeholder: 'note', style: 'width:140px' });
          return el('tr', {}, el('td', { text: when(r.ts) }),
            el('td', {}, el('b', { text: r.support_id || '' }), el('br'), '@' + r.handle, el('br'), el('small', { text: (r.tier || '') + ' · ' + (r.email || '') })),
            el('td', { text: r.type }), el('td', {}, ['compute', 'app', 'llm', 'video', 'gpu', 'email', 'domain'].includes(r.type) ? amt : (r.amount || '')),
            el('td', {}, r.reason || '', r.building ? el('div', { style: 'color:#4d6190;font-size:12.5px', text: 'Building: ' + r.building }) : null),
            el('td', { text: (r.flags || []).join(', ') }),
            status === 'pending' ? el('td', {}, note, ' ',
              el('button', { class: 'btn solid', text: 'Approve', onclick: async () => { try { show(await call('decide', { id: r.id, approve: true, note: note.value, amount: amt.value === '' ? undefined : Number(amt.value) })); queue(box, status); } catch (x) { fail(x); } } }), ' ',
              el('button', { class: 'btn', text: 'Deny', onclick: async () => { try { show(await call('decide', { id: r.id, approve: false, note: note.value })); queue(box, status); } catch (x) { fail(x); } } })) : el('td', { text: (r.approver || '') + ' ' + when(r.decided_ts) }));
        })));
    } catch (x) { box.textContent = x.message; }
  }

  function person() {
    const who = el('input', { placeholder: 'LP-7K3Q, @handle or email', style: 'width:240px' });
    const type = el('select', {}, ['compute', 'app', 'llm', 'video', 'gpu', 'email', 'domain'].map((t) => el('option', { text: t })));
    const amount = el('input', { type: 'number', step: 'any', placeholder: 'amount', style: 'width:110px' });
    const reason = el('input', { placeholder: 'reason (shown to them for ban/slow)', style: 'width:300px' });
    const mem = el('input', { type: 'number', step: '0.5', placeholder: 'GB', style: 'width:80px' });
    const go = (a, b) => async () => { try { show(await call(a, { who: who.value, reason: reason.value, ...b() })); } catch (x) { fail(x); } };
    return el('div', {},
      el('div', { class: 'bar' }, who, el('button', { class: 'btn solid', text: 'Look up', onclick: go('person', () => ({})) })),
      el('div', { class: 'bar' }, type, amount, reason, el('button', { class: 'btn', text: 'Grant', onclick: go('grant', () => ({ type: type.value, amount: Number(amount.value) })) })),
      el('div', { class: 'bar' },
        el('button', { class: 'btn', text: 'Ban', onclick: go('state', () => ({ state: 'banned' })) }),
        el('button', { class: 'btn', text: 'Slow down', onclick: go('state', () => ({ state: 'slowed', slow: 0.5 })) }),
        el('button', { class: 'btn', text: 'Back to normal', onclick: go('state', () => ({ state: 'active' })) }),
        mem, el('button', { class: 'btn', text: 'Set memory', onclick: go('compute', () => ({ mem_gb: Number(mem.value) })) }),
        el('button', { class: 'btn', text: 'Full access', onclick: go('tier', () => ({ tier: 'access' })) })));
  }

  function tools() {
    const n = el('input', { type: 'number', value: '5', style: 'width:70px' });
    const uses = el('input', { type: 'number', value: '1', style: 'width:70px' });
    const note = el('input', { placeholder: 'note (e.g. launch batch)' });
    const label = el('input', { placeholder: 'token label, e.g. haroon-agent' });
    const scopes = ['read', 'approve', 'grant', 'ban'].map((s) => el('label', { style: 'display:inline-flex;gap:4px' }, el('input', { type: 'checkbox', value: s, checked: s === 'read' || s === 'approve' }), s));
    const email = el('input', { placeholder: 'verified Google email' });
    const handle = el('input', { placeholder: '@handle' });
    return el('div', {},
      el('div', { class: 'bar' }, 'Access codes:', n, 'uses each', uses, note, el('button', { class: 'btn', text: 'Make codes', onclick: async () => { try { show(await call('codes', { count: Number(n.value), uses: Number(uses.value), note: note.value })); } catch (x) { fail(x); } } })),
      el('div', { class: 'bar' }, 'Agent token:', label, ...scopes, el('button', { class: 'btn', text: 'Make token', onclick: async () => { try { show(await call('tokens', { label: label.value, scopes: scopes.map((l) => l.firstChild).filter((c) => c.checked).map((c) => c.value) })); } catch (x) { fail(x); } } }),
        el('button', { class: 'btn', text: 'List tokens', onclick: async () => { try { show(await call('tokens/list')); } catch (x) { fail(x); } } })),
      el('div', { class: 'bar' }, 'Link Google email to an existing handle:', email, handle, el('button', { class: 'btn', text: 'Link', onclick: async () => { try { show(await call('link-email', { email: email.value, handle: handle.value })); } catch (x) { fail(x); } } })),
      el('div', { class: 'bar' }, el('button', { class: 'btn', text: 'Budget', onclick: async () => { try { show(await call('budget')); } catch (x) { fail(x); } } }),
        el('button', { class: 'btn', text: 'Ledger (last 200)', onclick: async () => { try { show(await call('ledger', { limit: 200 })); } catch (x) { fail(x); } } })));
  }

  function render() {
    $.textContent = '';
    if (!me || !me.token) {
      $.append(el('h1', { class: 't', text: 'Access queue' }), el('p', {}, el('a', { class: 'btn solid', href: API + '/v1/web/google/start?next=admin', text: 'Sign in with Google' }), ' or sign in on ', el('a', { href: '/u', text: '/u' }), ' first.'));
      return;
    }
    const box = el('div');
    const st = el('select', { onchange: () => queue(box, st.value) }, ['pending', 'approved', 'denied'].map((s) => el('option', { text: s })));
    $.append(el('h1', { class: 't', text: 'Access queue' }),
      el('div', { class: 'bar' }, st, el('button', { class: 'btn', text: 'Refresh', onclick: () => queue(box, st.value) }),
        el('span', { style: 'color:#4d6190;font-size:13px', text: 'Agents: POST ' + API + '/v1/web/access/admin/queue with Authorization: Bearer lpa_...' })),
      box, el('h2', { class: 's', text: 'Person' }), person(), el('h2', { class: 's', text: 'Tools' }), tools(), out);
    queue(box, 'pending');
    setInterval(() => { if (st.value === 'pending' && !document.hidden) queue(box, 'pending'); }, 30000);
  }
  render();
})();
