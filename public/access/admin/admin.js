/* logicpacks.io/access/admin: the operator console. Machines, accounts, support, applications, risk and bans, packs, pool; plus the
   request queue, people by supportID, grants, codes, agent tokens and the ledger.
   Every action goes to the registry (registry/access.py /v1/web/access/admin/*, registry/adminops.py .../admin/ops/*), which checks the
   admin and writes the ledger. Machines and bans live in the launcher; the registry forwards those calls. */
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

  const GN = { compute: 'Compute credits', app: 'Compute credits', creative: 'Creative grant ($)', video: 'Creative grant ($)', llm: 'Creative grant ($)', gpu: 'Heavy compute (GPU)', email: 'Email daily limit', domain: 'Domain' };
  const GRANTABLE = ['compute', 'app', 'creative', 'video', 'llm', 'gpu'];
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
          const gname = el('input', { placeholder: 'grant name they see', style: 'width:160px' });
          return el('tr', {}, el('td', { text: when(r.ts) }),
            el('td', {}, el('b', { text: r.support_id || '' }), el('br'), '@' + r.handle, el('br'), el('small', { text: (r.tier || '') + ' · ' + (r.email || '') })),
            el('td', { text: GN[r.type] || r.type }), el('td', {}, GRANTABLE.concat('email', 'domain').includes(r.type) ? amt : (r.amount || '')),
            el('td', {}, r.reason || '', r.building ? el('div', { style: 'color:#4d6190;font-size:12.5px', text: 'Building: ' + r.building }) : null),
            el('td', { text: (r.flags || []).join(', ') }),
            status === 'pending' ? el('td', {}, GRANTABLE.includes(r.type) ? gname : null, ' ', note, ' ',
              el('button', { class: 'btn solid', text: 'Approve', onclick: async () => { try { show(await call('decide', { id: r.id, approve: true, name: gname.value, note: note.value, amount: amt.value === '' ? undefined : Number(amt.value) })); queue(box, status); } catch (x) { fail(x); } } }), ' ',
              el('button', { class: 'btn', text: 'Deny', onclick: async () => { try { show(await call('decide', { id: r.id, approve: false, note: note.value })); queue(box, status); } catch (x) { fail(x); } } })) : el('td', { text: (r.approver || '') + ' ' + when(r.decided_ts) }));
        })));
    } catch (x) { box.textContent = x.message; }
  }

  function person() {
    const who = el('input', { placeholder: 'LP-7K3Q, @handle or email', style: 'width:240px' });
    const type = el('select', { 'aria-label': 'Grant type' }, ['compute', 'creative', 'gpu', 'email', 'domain'].map((t) => el('option', { value: t, text: GN[t] })));
    const gname = el('input', { placeholder: 'grant name they see (anything)', style: 'width:220px' });
    const amount = el('input', { type: 'number', step: 'any', placeholder: 'amount', style: 'width:110px' });
    const reason = el('input', { placeholder: 'reason (shown to them for ban/slow)', style: 'width:300px' });
    const mem = el('input', { type: 'number', step: '0.5', placeholder: 'GB', style: 'width:80px' });
    const go = (a, b) => async () => { try { show(await call(a, { who: who.value, reason: reason.value, ...b() })); } catch (x) { fail(x); } };
    return el('div', {},
      el('div', { class: 'tools' }, who, el('button', { class: 'btn solid', text: 'Look up', onclick: go('person', () => ({})) })),
      el('div', { class: 'tools' }, type, amount, gname, reason, el('button', { class: 'btn', text: 'Grant', onclick: go('grant', () => ({ name: gname.value, type: type.value, amount: Number(amount.value) })) })),
      el('div', { class: 'tools' },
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
    const num = (v, aria) => el('input', { type: 'number', min: '0', value: v, 'aria-label': aria, style: 'width:80px' });
    const cn = num('1', 'how many codes'), cu = num('100', 'uses each'), cc = num('20', 'compute credits'), ca = num('0', 'creative grant in dollars'), cg = num('0', 'heavy compute credits'), cd = num('30', 'days valid');
    const cnote = el('input', { placeholder: 'grant name they see (e.g. Launch week)' });
    const label = el('input', { placeholder: 'token label, e.g. haroon-agent' });
    const scopes = ['read', 'approve', 'grant', 'ban'].map((s) => el('label', { style: 'display:inline-flex;gap:4px' }, el('input', { type: 'checkbox', value: s, checked: s === 'read' || s === 'approve' }), s));
    const email = el('input', { placeholder: 'verified Google email' });
    const handle = el('input', { placeholder: '@handle' });
    return el('div', {},
      el('div', { class: 'tools' }, 'Full access codes:', n, 'uses each', uses, note, el('button', { class: 'btn', text: 'Make codes', onclick: async () => { try { show(await call('codes', { count: Number(n.value), uses: Number(uses.value), note: note.value })); } catch (x) { fail(x); } } })),
      el('div', { class: 'tools' }, 'Credits codes:', cn, 'uses each', cu, 'compute', cc, 'creative $', ca, 'heavy compute', cg, 'days', cd, cnote, el('button', { class: 'btn', text: 'Make credits codes', onclick: async () => { try { show(await call('codes', { kind: 'credits', count: Number(cn.value), uses: Number(cu.value), expires_days: Number(cd.value) || undefined, note: cnote.value, name: cnote.value, grants: { compute: Number(cc.value), creative: Number(ca.value), gpu: Number(cg.value) } })); } catch (x) { fail(x); } } })),
      el('div', { class: 'tools' }, 'Agent token:', label, ...scopes, el('button', { class: 'btn', text: 'Make token', onclick: async () => { try { show(await call('tokens', { label: label.value, scopes: scopes.map((l) => l.firstChild).filter((c) => c.checked).map((c) => c.value) })); } catch (x) { fail(x); } } }),
        el('button', { class: 'btn', text: 'List tokens', onclick: async () => { try { show(await call('tokens/list')); } catch (x) { fail(x); } } })),
      el('div', { class: 'tools' }, 'Link Google email to an existing handle:', email, handle, el('button', { class: 'btn', text: 'Link', onclick: async () => { try { show(await call('link-email', { email: email.value, handle: handle.value })); } catch (x) { fail(x); } } })),
      el('div', { class: 'tools' }, el('button', { class: 'btn', text: 'Budget', onclick: async () => { try { show(await call('budget')); } catch (x) { fail(x); } } }),
        el('button', { class: 'btn', text: 'Ledger (last 200)', onclick: async () => { try { show(await call('ledger', { limit: 200 })); } catch (x) { fail(x); } } })));
  }

  // ---------------------------------------------------------------- console
  const ops = (op, b) => call('ops/' + op, b);
  const ago = (t) => { if (!t) return ''; const s = Math.max(0, Date.now() / 1000 - t); return s < 90 ? Math.round(s) + 's' : s < 5400 ? Math.round(s / 60) + 'm' : s < 172800 ? Math.round(s / 3600) + 'h' : Math.round(s / 86400) + 'd'; };
  const mins = (s) => s == null ? '' : Math.round(s / 60) + 'm';
  const compact = (d) => Object.entries(d || {}).map(([k, v]) => k + '=' + (v && typeof v === 'object' ? JSON.stringify(v) : v)).join(' ');
  const tag = (t, c) => el('span', { class: 'tag ' + (c || ''), text: t });
  const h2 = (t, n) => el('h2', { class: 's', text: t + (n == null ? '' : ' (' + n + ')') });
  const warn = (t) => t ? el('p', { class: 'warn', role: 'alert', text: t }) : null;
  const btn = (text, onclick, c) => el('button', { class: 'btn sm ' + (c || ''), text, onclick });
  // rows: arrays of cells (text or nodes). On a phone each cell carries its column name.
  const table = (heads, rows, none) => rows.length
    ? el('div', { class: 'tw' }, el('table', { class: 'dense' }, el('thead', {}, el('tr', {}, heads.map((h) => el('th', { text: h })))),
      el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c, i) => el('td', { 'data-h': heads[i] }, c == null ? '' : c)))))))
    : el('p', { class: 'empty', text: none || 'Nothing here.' });

  // One dialog for every change: says what happens, takes the reason, shows the error in place.
  function ask(title, fields, label, run) {
    const err = el('p', { class: 'err', role: 'alert' });
    const inputs = fields.map((f) => el(f.options ? 'select' : f.area ? 'textarea' : 'input', { type: f.type, step: f.step, placeholder: f.ph, value: f.options ? null : f.value, required: f.req !== false, 'aria-label': f.name },
      f.options ? f.options.map(([v, t]) => el('option', { value: v, text: t })) : null));
    const ok = el('button', { class: 'btn solid', text: label });
    const form = el('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault(); ok.disabled = true; err.textContent = '';
      try { await run(Object.fromEntries(fields.map((f, i) => [f.name, inputs[i].value.trim()]))); dlg.close(); } catch (x) { err.textContent = x.message; ok.disabled = false; }
    } }, el('b', { text: title }), fields.map((f, i) => el('label', {}, f.label || f.name, inputs[i])), err,
    el('div', { class: 'tools' }, ok, el('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => dlg.close() })));
    const dlg = el('dialog', { onclose: () => dlg.remove() }, form);
    document.body.append(dlg); dlg.showModal();
  }

  const V = {};
  V.Overview = async (box) => {
    const d = await ops('overview');
    const c = (d.pool || {}).capacity || {}, f = c.free || {}, a = c.account || {}, g = d.generosity || {}, ab = d.abuse || {};
    const stat = (k, v, sub) => el('div', { class: 'stat' }, el('span', { text: k }), el('b', { text: v }), el('small', { text: sub || '' }));
    const set = () => ask('Generosity factor', [{ name: 'factor', label: 'Factor, 0.1 to 5 (1 = normal, 2 = twice the limits). Empty = automatic, it follows traffic.', type: 'number', step: '0.1', value: g.factor == null ? '' : g.factor, req: false }], 'Set',
      async (v) => { await ops('generosity', { factor: v.factor === '' ? null : Number(v.factor) }); go('Overview'); });
    return [el('div', { class: 'stats' },
      stat('Visitor machines', d.visitors.running, d.visitors.mem_gb + ' of ' + (d.tiers.budget_gb || '?') + ' GB, max ' + (d.tiers.max_running || '?')),
      stat('Guest pool', (f.awake || 0) + ' / ' + (f.slots || 0), f.state || ''), stat('Account pool', (a.awake || 0) + ' / ' + (a.slots || 0), a.state || ''),
      stat('Waiting', f.queued || 0, 'in line'), stat('Today', d.pool.sessions || 0, 'sessions, median ' + (d.pool.median_session_min || 0) + ' min'),
      stat('Generosity', g.factor == null ? 'n/a' : g.factor, g.supported ? (g.source === 'auto' ? 'automatic' : 'set by hand') : 'not in the launcher yet')),
    el('div', { class: 'tools' }, g.supported ? btn('Change generosity', set) : null,
      ab.guests_paused
        ? btn('Let new guests in', async () => { try { await ops('guests', { on: true }); go('Overview'); } catch (x) { fail(x); } }, 'solid')
        : btn('Pause new guests', () => ask('Pause new guests? People already in stay in.', [{ name: 'reason' }], 'Pause', async (v) => { await ops('guests', { on: false, reason: v.reason }); go('Overview'); })),
      ab.guests_paused ? tag('New guests paused: ' + (ab.reason || ''), 'no') : tag('New guests allowed', 'ok')),
    g.guest_min ? el('p', { class: 'dim', text: 'Minutes per ' + (g.window || '24h') + ' now: guest ' + g.guest_min + ', email ' + g.email_min + ', signed in ' + g.signed_min + ', full access ' + g.access_min }) : null,
    h2('Per tier'), table(['Tier', 'Accounts', 'Active 24h', 'Awake', 'GB'], Object.entries(d.tiers.tiers || {}).map(([k, t]) => [k, t.accounts, t.active_24h, t.awake, t.mem_gb])),
    h2('Last days (UTC)'), table(['Day', 'People', 'Minutes awake'], (d.days || []).map((x) => [x.day, x.people, x.minutes]))];
  };

  let mstate = 'running';
  // Rented cloud nodes (deployd/miso.py, movf.py): one isolated machine per node, or the overflow server.
  const onNode = (m) => m.node && m.node !== 't430' && !String(m.node).startsWith('moving');
  const nodeActs = (m) => m.node === 't430'
    ? (m.state === 'archived' ? null : btn('Isolate', () => ask('Isolate ' + m.name + ' (' + m.owner + ')? It stops, is snapshotted and moves to its own rented CubePath node (about $0.18 a day), cut off from our network. It starts there again if it was running; the owner keeps their files and keeps using it.', [{ name: 'reason' }], 'Isolate',
      async (v) => { await ops('isolate', { id: m.id, reason: v.reason }); go('Machines'); })))
    : onNode(m) ? btn('Bring back', () => ask('Bring ' + m.name + ' back to the T430 with the changes made on ' + m.node + '? It stops for the copy and starts here again if it was running.', [{ name: 'reason' }], 'Bring back',
      async (v) => { await ops('bring-back', { id: m.id, reason: v.reason }); go('Machines'); })) : null;
  const delNode = (name) => ask('Delete node ' + name + '? A machine still on it is brought back first; if the node does not answer, the machine goes back to its files from the moment it was isolated. Then the server is destroyed.', [{ name: 'reason' }], 'Delete node',
    async (v) => { await ops('node-delete', { name, reason: v.reason }); go('Machines'); });
  async function nodesPart() {
    let d;
    try { d = await ops('nodes'); } catch (x) { return [h2('Cloud nodes'), warn(x.message)]; }
    const live = (d.nodes || []).filter((n) => !n.deleted), ov = d.overflow || {}, sp = d.spent_today_usd || {}, caps = d.caps_usd || {};
    return [h2('Cloud nodes', live.length),
      el('p', { class: 'dim', text: 'Today: isolate $' + (sp.iso || 0).toFixed(2) + ' of $' + (caps.iso || 0) + ', overflow $' + (sp.ovf || 0).toFixed(2) + ' of $' + (caps.ovf || 0) +
        '. Overflow ' + (ov.on ? 'on: rents when more than ' + ov.at + ' signed-in people wait or the wait passes ' + ov.wait_min + ' min' : 'off') + (ov.why ? ' (now: ' + ov.why + ')' : '') + '.' }),
      table(['Node', 'Role', 'Machine', 'State', 'Plan', 'Up', 'Cost so far', ''], (d.nodes || []).map((n) => [el('b', { text: n.name }), n.role === 'iso' ? 'isolated machine' : n.role === 'ovf' ? 'overflow' : n.role,
        n.machine_id || '', tag(n.state, n.state === 'ready' ? 'ok' : n.state === 'deleted' ? '' : 'no'), (n.plan || '') + ' ' + (n.location || ''), ago(n.created), '$' + (n.cost_usd || 0).toFixed(3),
        n.deleted ? null : btn('Delete node', () => delNode(n.name))]), 'No rented nodes.')];
  }
  V.Machines = async (box) => {
    const [d, np] = await Promise.all([ops('machines', { state: mstate }), nodesPart()]);
    const sel = el('select', { 'aria-label': 'State', onchange: () => { mstate = sel.value; go('Machines'); } }, ['running', 'stopped', 'archived', 'all'].map((s) => el('option', { text: s, selected: s === mstate })));
    const gpu = (d.gpu || []).filter((g) => mstate === 'all' || !['ended', 'failed'].includes(g.state));
    return [el('div', { class: 'tools' }, sel, el('span', { class: 'dim', text: d.machines.length + ' machines' })),
      table(['Machine', 'Owner', 'Image', 'State', 'Age', 'Last used', 'Usage left', 'Memory', 'CPU', 'Node', ''], d.machines.map((m) => [
        el('b', { text: m.name }), el('span', {}, m.owner || '', m.registry_handle ? el('small', { text: ' @' + m.registry_handle }) : null, el('small', { text: ' ' + (m.plan || '') })),
        m.image + ' · ' + m.size, tag(m.frozen ? 'frozen' : m.state, m.state === 'running' ? 'ok' : ''), ago(m.created), ago(m.last_active),
        m.usage ? mins(m.usage.left_s) + ' of ' + m.usage.allow_min + 'm' : 'no limit', m.state === 'running' ? (m.mem || '?') + ' / ' + m.mem_limit : '', m.cpu || '', m.node,
        el('span', { class: 'acts' }, btn('Logs', () => logs(box, m)), nodeActs(m), m.state === 'running' ? btn('Stop', () => ask('Stop ' + m.name + ' (' + m.owner + ')? Their files are kept.', [{ name: 'reason' }], 'Stop machine',
          async (v) => { await ops('stop', { id: m.id, reason: v.reason }); go('Machines'); })) : null)]), 'No ' + mstate + ' machines.'),
      ...np,
      h2('Deployed apps', (d.apps || []).length), table(['App', 'Owner', 'Address', 'State', 'Last visit'], (d.apps || []).map((x) => [x.name, x.owner, x.host, tag(x.state, x.state === 'running' ? 'ok' : ''), ago(x.last_hit)])),
      h2('GPU machines', gpu.length), table(['Owner', 'GPU', 'State', 'Started', 'Cost'], gpu.map((x) => [x.handle, x.gpu, x.state, when(x.started), x.cost_usd == null ? '' : '$' + x.cost_usd]), 'None running.')];
  };
  async function logs(box, m) {
    box.textContent = 'Loading…';
    try {
      const d = await ops('machine', { id: m.id });
      box.replaceChildren(el('div', { class: 'tools' }, btn('Back', () => go('Machines')), el('b', { text: m.name + ' · ' + m.owner })),
        el('p', { class: 'dim', text: 'Commands people type are not recorded. These are the platform’s own events and logs. Opening this page is written to the ledger.' }),
        h2('Events'), table(['When', 'What', 'Detail'], d.events.map((e) => [when(e.ts), e.kind, compact(e.detail)]), 'No events.'),
        h2('Launcher log (7 days)'), el('pre', { text: d.launcher_log.join('\n') || 'Empty.' }), h2('Machine output'), el('pre', { text: d.machine_log.join('\n') || (m.state === 'running' ? 'Empty.' : 'Only while it runs.') }));
    } catch (x) { box.replaceChildren(warn(x.message), btn('Back', () => go('Machines'))); }
  }

  let aq = '';
  V.Accounts = async () => {
    const d = await ops('accounts', { q: aq });
    const q = el('input', { type: 'search', placeholder: 'handle, email or supportID', value: aq, 'aria-label': 'Search accounts' });
    const L = d.launcher || { accounts: [] };
    const banAcc = (u) => ask('Ban ' + u.handle + '? Running machines stop, files are kept.', [{ name: 'reason' }], 'Ban', async (v) => { await ops('ban', { kind: 'account', value: u.handle, reason: v.reason }); go('Accounts'); });
    return [el('form', { class: 'tools', onsubmit: (e) => { e.preventDefault(); aq = q.value.trim(); go('Accounts'); } }, q, el('button', { class: 'btn sm solid', text: 'Search' })),
      h2('LogicPacks accounts', d.total), table(['Handle', 'SupportID', 'Tier', 'State', 'Email', 'Joined', 'Last sign-in', 'Spaces', ''], d.accounts.map((u) => ['@' + u.handle, u.support_id, u.tier, u.state ? tag(u.state, u.state === 'active' ? 'ok' : 'no') : '', u.email, when(u.created), when(u.last_login), u.spaces,
        btn('Open', () => { whoBox = '@' + u.handle; go('People'); })])),
      warn(d.launcher_error), h2('Machine accounts (guests too)', L.total), table(['Account', 'Plan', 'LogicPacks', 'From', 'Network', 'Joined', 'Machines', 'Usage left', ''], L.accounts.map((u) => [u.handle, u.plan, u.registry_handle ? '@' + u.registry_handle : '', [u.country, u.via].filter(Boolean).join(' '), u.net, when(u.created), compact(u.machines), u.usage ? mins(u.usage.left_s) : '',
        u.plan === 'operator' || u.registry_handle ? '' : u.state === 'banned' ? btn('Lift ban', async () => { try { await ops('unban', { kind: 'account', value: u.handle }); go('Accounts'); } catch (x) { fail(x); } }) : btn('Ban', () => banAcc(u))]))];
  };

  let sst = 'open';
  V.Support = async () => {
    const d = await ops('support', { status: sst });
    const sel = el('select', { 'aria-label': 'Status', onchange: () => { sst = sel.value; go('Support'); } }, ['open', 'answered', 'closed', 'all'].map((s) => el('option', { text: s, selected: s === sst })));
    return [el('div', { class: 'tools' }, sel, el('span', { class: 'dim', text: d.open + ' open. People write at logicpacks.io/access/support or Help on machines.techrealm.online, and read answers there (one email per answer, at most hourly).' })),
      d.tickets.length ? d.tickets.map((t) => {
        const a = el('textarea', { placeholder: 'Reply', 'aria-label': 'Reply to ' + t.subject });
        const send = (close) => async () => { try { await ops('support-reply', { id: t.id, body: a.value, close }); go('Support'); } catch (x) { fail(x); } };
        return el('article', { class: 'ticket' }, el('div', { class: 'tools' }, el('b', { text: t.subject }), tag(t.status, t.status === 'open' ? 'wait' : ''), el('span', { class: 'dim', text: (t.handle.startsWith('guest:') ? t.handle : '@' + t.handle + ' ' + (t.support_id || '') + ' ' + (t.tier || '')) + ' ' + (t.email || '') + ' · ' + when(t.updated) })),
          t.context ? el('p', { class: 'dim', text: [t.context.from === 'machines' ? 'From machines' : '', t.context.machine ? 'machine ' + t.context.machine + (t.context.state ? ' (' + t.context.state + (t.context.image ? ', ' + t.context.image : '') + (t.context.size ? ', ' + t.context.size : '') + ')' : '') : 'no machine', t.context.account ? 'account ' + t.context.account : '', t.context.tier ? 'tier ' + t.context.tier : '', t.context.browser, t.context.screen].filter(Boolean).join(' · '), title: t.context.ua || '' }) : null,
          t.messages.map((m) => el('p', { class: m.staff ? 'msg us' : 'msg' }, el('small', { text: (m.staff ? m.who : '@' + m.who) + ' ' + when(m.ts) }), m.body)),
          a, el('div', { class: 'tools' }, btn('Reply', send(false), 'solid'), btn('Reply and close', send(true)), t.status !== 'closed' ? btn('Close', async () => { try { await ops('support-close', { id: t.id }); go('Support'); } catch (x) { fail(x); } }) : null));
      }) : el('p', { class: 'empty', text: 'No ' + (sst === 'all' ? '' : sst + ' ') + 'questions.' })];
  };

  V.Applications = async () => {
    const d = await ops('applications'), L = d.launcher || {};
    const box = el('div'), st = el('select', { 'aria-label': 'Status', onchange: () => queue(box, st.value) }, ['pending', 'approved', 'denied'].map((s) => el('option', { text: s })));
    queue(box, 'pending');
    return [el('div', { class: 'tools' }, el('b', { text: 'Access and credit requests' }), st), box, warn(d.launcher_error),
      h2('GPU grants', (L.gpu_grants || []).length), table(['When', 'Who', 'GPU', 'Minutes', 'Idea', 'Status'], (L.gpu_grants || []).map((g) => [when(g.created), g.handle, g.gpu, g.minutes, g.idea, g.status])),
      h2('Deploy waitlist', (L.waitlist || []).length), table(['When', 'Email', 'Country', 'From', 'Note'], (L.waitlist || []).map((w) => [when(w.created), w.email, w.country, w.source, w.note])),
      h2('Packs waiting for listing review', d.listing.length), table(['When', 'Pack', 'State', 'Reason'], d.listing.map((x) => [when(x.created), x.space + '/' + x.pack + ' ' + (x.version || ''), x.state, x.reason])),
      h2('Reviewers', d.reviewers.length), table(['Handle', 'Type', 'Since'], d.reviewers.map((x) => ['@' + x.handle, x.rtype, when(x.created)]))];
  };

  V.Risk = async () => {
    const d = await ops('risk'), L = d.launcher || {};
    const add = () => ask('Ban an address or range', [{ name: 'value', label: 'IP or range, e.g. 203.0.113.0/24', ph: '203.0.113.7' }, { name: 'hours', label: 'Hours', type: 'number', value: '24' }, { name: 'reason', label: 'Reason (they see it)' }], 'Ban',
      async (v) => { await ops('ban', { kind: 'net', value: v.value, hours: Number(v.hours), reason: v.reason }); go('Risk'); });
    return [warn(d.launcher_error), el('div', { class: 'tools' }, h2('Bans', (L.bans || []).length), d.launcher ? btn('Ban an IP', add, 'solid') : null),
      table(['What', 'Value', 'Until', 'Reason', 'By', ''], (L.bans || []).map((b) => [b.kind === 'net' ? 'IP' : b.kind, el('code', { text: b.value }), when(b.until), b.reason, b.by,
        btn('Lift', async () => { try { await ops('unban', { kind: b.kind, value: b.value }); go('Risk'); } catch (x) { fail(x); } })]), 'Nobody is banned.'),
      h2('People blocked or slowed', d.people.length), table(['Who', 'State', 'Reason', 'Since', ''], d.people.map((p) => ['@' + p.handle + ' ' + p.support_id, tag(p.state, 'no'), p.state_reason, when(p.updated), btn('Open', () => { whoBox = '@' + p.handle; go('People'); })])),
      h2('Abuse reports', (L.reports || []).length), table(['When', 'What', 'Detail', 'Contact', ''], (L.reports || []).map((r) => [when(r.ts), r.what, r.detail, r.contact, r.state === 'closed' ? 'closed' : btn('Close', async () => { try { await ops('report-close', { id: r.id }); go('Risk'); } catch (x) { fail(x); } })])),
      h2('Networks with 3 or more accounts'), table(['Network', 'Accounts', 'Latest'], (L.networks || []).map((n) => [n.net, n.accounts, when(n.last)])),
      h2('Flagged requests', d.flagged_requests.length), table(['When', 'Who', 'Type', 'Flags', 'Status'], d.flagged_requests.map((r) => [when(r.ts), '@' + r.handle, r.type, r.flags.join(', '), r.status])),
      h2('Abuse events, 7 days', (L.events || []).length), table(['When', 'What', 'Detail'], (L.events || []).map((e) => { const { what, ...x } = e.detail; return [when(e.ts), what || e.kind, compact(x)]; }))];
  };

  let pq = '', pst = '';
  V.Packs = async () => {
    const d = await ops('packs', { q: pq, state: pst });
    const q = el('input', { type: 'search', placeholder: 'pack, space or owner', value: pq, 'aria-label': 'Search packs' });
    const st = el('select', { 'aria-label': 'Visibility' }, [['', 'all'], ...Object.keys(d.by_visibility).map((k) => [k, k + ' (' + d.by_visibility[k] + ')'])].map(([v, t]) => el('option', { value: v, text: t, selected: v === pst })));
    const find = (e) => { if (e) e.preventDefault(); pq = q.value.trim(); pst = st.value; go('Packs'); };
    st.onchange = () => find();
    return [el('form', { class: 'tools', onsubmit: find }, q, st, el('button', { class: 'btn sm solid', text: 'Search' }), el('span', { class: 'dim', text: d.matched + ' found' + (d.matched > d.packs.length ? ', first ' + d.packs.length : '') })),
      table(['Pack', 'Owner', 'Visible', 'Level', 'Review', 'Uses', 'Updated'], d.packs.map((p) => [el('span', {}, el('b', { text: p.pack }), el('small', { text: ' ' + p.space + ' ' + (p.version || '') })), '@' + p.owner, p.visibility, p.level, p.review, p.uses, when(p.updated)])),
      h2('Spaces asking to change visibility', d.asking_to_be_public.length), table(['Space', 'Owner', 'Wants'], d.asking_to_be_public.map((s) => [s.id, '@' + s.owner, s.requested]))];
  };

  V.Events = async () => {
    const d = await ops('events', { limit: 300 });
    return [table(['When', 'What', 'Detail'], d.events.map((e) => [when(e.ts), e.kind, compact(e.detail)]))];
  };
  let whoBox = '';
  V.People = async () => { const p = person(), i = p.querySelector('input'); i.value = whoBox; if (whoBox) setTimeout(() => p.querySelector('button').click()); return [p]; };
  V.Tools = async () => [tools()];

  let cur = '', seq = 0;
  const body = el('div', { id: 'view' }), tabs = el('nav', { class: 'tabs', 'aria-label': 'Admin' });
  async function go(name, quiet) {
    if (!V[name]) name = 'Overview';
    const n = ++seq, same = cur === name;
    cur = name;
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', b.textContent === name ? 'page' : 'false'));
    if (!same) { out.hidden = true; body.textContent = 'Loading…'; }
    try { const k = await V[name](body); if (n === seq) body.replaceChildren(...k.flat().filter(Boolean)); }
    catch (x) { if (n === seq && !quiet) body.replaceChildren(warn(x.message), btn('Try again', () => go(name))); }
  }

  function render() {
    $.textContent = '';
    if (!me || !me.token) {
      $.append(el('h1', { class: 't', text: 'Admin' }), el('p', {}, el('a', { class: 'btn solid', href: API + '/v1/web/google/start?next=admin', text: 'Sign in with Google' }), ' or sign in on ', el('a', { href: '/u', text: '/u' }), ' first.'));
      return;
    }
    tabs.append(...Object.keys(V).map((k) => el('button', { type: 'button', text: k, onclick: () => go(k) })));
    $.append(tabs, body, out);
    go(decodeURIComponent(location.hash.slice(1)) || 'Overview');
    // live tabs refresh by themselves, unless someone is typing, reading a machine's logs or in a dialog
    setInterval(() => { if (['Overview', 'Machines'].includes(cur) && !document.hidden && !document.querySelector('dialog[open]') && !body.querySelector('pre')) go(cur, true); }, 20000);
  }
  render();
})();
