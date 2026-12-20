/* logicpacks.io/spaces/review: the listing review queue. The registry answers only listing reviewers (404 for everyone else),
   with each waiting pack version: files, pack.yaml, README, what it runs, the secret scan and links. Approve lists it;
   reject needs a reason the owner sees on their page. Signed in with the same web session as the space pages. */
(() => {
  'use strict';
  let API = 'https://api.logicpacks.io';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { try { API = sessionStorage.getItem('lp-api') || API; } catch { /* */ } }
  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) { if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n[k] = v; else n.setAttribute(k, v); }
    for (const c of kids) if (c != null) n.append(c);
    return n;
  };
  const toast = (t) => { const e = $('toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 2200); };
  let me = null;
  try { me = JSON.parse(localStorage.getItem('lp-review-session') || 'null'); } catch { /* */ }
  const post = async (path, body) => {
    const r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...body, token: me && me.token }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.status = r.status; throw e; }
    return j;
  };
  const pre = (t, cls) => el('pre', { class: cls || '', text: t });
  function item(i) {
    const reason = el('input', { class: 'in', placeholder: 'Why not, in a sentence the owner will read', maxlength: '500' });
    const decide = async (decision) => {
      if (decision === 'reject' && !reason.value.trim()) { reason.focus(); return toast('Say why first.'); }
      try { await post('/v1/web/listing/decide', { space: i.space, pack: i.pack, version: i.version, decision, reason: reason.value }); toast(decision === 'approve' ? 'Listed.' : 'Rejected; the owner sees why.'); load(); } catch (e) { toast(e.message); }
    };
    const scan = Array.isArray(i.secret_scan) ? 'FOUND: ' + i.secret_scan.join(', ') : i.secret_scan;
    const runs = i.app ? JSON.stringify(i.app.run || {}, null, 1) : 'Not an app (no run block).';
    return el('article', { class: 'rv-item', 'data-k': i.space + '/' + i.pack },
      el('header', {}, el('h2', {}, i.page ? el('a', { href: i.page, target: '_blank', rel: 'noopener', text: '@' + i.owner + ' / ' + i.pack + ' ' + i.version }) : '@' + i.owner + ' / ' + i.pack + ' ' + i.version),
        el('p', { class: 'addr', text: (i.previous ? 'update; listed now: ' + i.previous : 'new') + ' · shelf ' + i.shelf + (i.authored_by ? ' · by ' + i.authored_by : '') })),
      el('p', { text: i.summary || '' }),
      el('dl', {},
        el('dt', { text: 'Secret scan' }), el('dd', { class: Array.isArray(i.secret_scan) ? 'bad' : '', text: scan }),
        el('dt', { text: 'Keys it asks for' }), el('dd', { text: (i.env || []).join(', ') || 'none' }),
        el('dt', { text: 'Private backend' }), el('dd', { text: i.has_private_part ? 'yes (hidden from the public)' : 'no' }),
        el('dt', { text: 'Repo' }), el('dd', {}, i.repo ? el('a', { href: i.repo, target: '_blank', rel: 'noopener', text: i.repo }) : document.createTextNode('none')),
        el('dt', { text: 'What it runs' }), el('dd', {}, pre(runs)),
        el('dt', { text: 'Files' }), el('dd', { text: (i.files || []).map((f) => f.path + ' (' + f.size + ')').join(', ') || 'no files stored' })),
      el('details', {}, el('summary', { text: 'pack.yaml' }), pre(i.pack_yaml || '(none)')),
      el('details', {}, el('summary', { text: 'README / spec' }), pre(i.readme || '(none)')),
      el('div', { class: 'rv-act' }, el('button', { class: 'go', type: 'button', onclick: () => decide('approve'), text: 'Approve and list' }), reason,
        el('button', { class: 'quiet', type: 'button', onclick: () => decide('reject'), text: 'Reject' })));
  }
  async function load() {
    if (!me || !me.token) { $('rv-state').textContent = 'Sign in on your space page first (logicpacks space web), then come back.'; return; }
    try {
      const q = await post('/v1/web/listing/queue', {});
      $('rv-state').textContent = q.count ? q.count + ' waiting. Oldest changes last.' : 'Nothing waiting.';
      $('rv-list').replaceChildren(...q.items.map(item));
    } catch (e) {
      $('rv-state').textContent = e.status === 404 ? 'This page is for LogicPacks reviewers.' : e.message;
      $('rv-list').replaceChildren();
    }
    document.getElementById('review').dataset.ready = '1';
  }
  load();
})();
