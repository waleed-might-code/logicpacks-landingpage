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

  // grants give exactly what they say (Waleed 2026-12-24): GPU, workspace hours, coding AI, images & video, or the whole $1 plan
  const GN = { compute: 'Workspace credits (hours)', app: 'Workspace credits (hours)', creative: 'Images & video ($ at price)', video: 'Images & video ($ at price)', llm: 'Coding AI ($ at price)', ai: 'Coding AI ($ at price)', gpu: 'Heavy compute (GPU credits)', plan: '$1 plan (months, 1-12)', email: 'Email daily limit', domain: 'Domain' };
  const GA = { compute: 'hours', creative: '$ at price', ai: '$ at price', gpu: 'GPU credits', plan: 'months', email: 'per day', domain: 'count' };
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
    const type = el('select', { 'aria-label': 'Grant type' }, ['compute', 'gpu', 'ai', 'creative', 'plan', 'email', 'domain'].map((t) => el('option', { value: t, text: GN[t] })));
    const gname = el('input', { placeholder: 'grant name they see (anything)', style: 'width:220px' });
    const amount = el('input', { type: 'number', step: 'any', placeholder: 'hours', 'aria-label': 'amount', style: 'width:110px' });
    type.onchange = () => { amount.placeholder = GA[type.value] || 'amount'; amount.step = type.value === 'plan' ? '1' : 'any'; };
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
    // $1 plan invites (invite-only launch, Waleed 2026-12-24): founder codes, admins only; each use is logged on the person's ledger
    const fn = num('1', 'how many founder codes'), fu = num('1', 'uses each founder code'), fd = el('input', { type: 'number', min: '0', placeholder: 'days (optional)', 'aria-label': 'days valid, blank for no expiry', style: 'width:150px' });
    const fnote = el('input', { placeholder: 'who it is for (required)', 'aria-label': 'who the invite is for' });
    const flist = el('div', { class: 'flist', style: 'margin:0 0 22px' });
    const fload = async () => {   // every founder code: who it is for, uses, expiry, and who redeemed it when
      try {
        const d = await ops('founder-codes');
        flist.replaceChildren(el('h2', { text: 'Founder codes' + (d.invite_only ? '' : ' (the $1 plan is open to all right now)') }),
          table(['Code', 'For', 'Used', 'Left', 'Expires', 'Made', 'Redeemed by'], (d.codes || []).map((c) => [el('code', { text: c.code }), c.note,
            String(c.uses), String(c.uses_left), c.expires ? (c.expired ? 'ended ' : '') + when(c.expires) : 'never', when(c.created),
            c.redeemed.length ? c.redeemed.map((r) => '@' + r.handle + ' · ' + when(r.ts)).join(', ') : '']), 'No founder codes yet.'));
      } catch (x) { fail(x); }
    };
    // end a $1 plan an admin gave (plan-grant-end, coordinator 2026-12-24): founder and QA accounts; a paid plan is never touched
    const gwho = el('input', { placeholder: '@handle', 'aria-label': 'whose $1 plan grant to end' }), gout = el('p', { class: 'mute', style: 'margin:0 0 22px' });
    const gend = async () => {
      const who = gwho.value.trim().replace(/^@?/, '@');
      if (who.length < 2) return fail(new Error('Say whose grant to end (@handle).'));
      if (!window.confirm('End the $1 plan grant of ' + who + ' now?\n\nWhat is left of this month ends with it. A paid plan is not touched.')) return;
      try {
        const r = await ops('plan-grant-end', { who });
        gout.textContent = 'Ended the $1 plan grant of @' + r.handle + ' at ' + when(Math.floor(Date.now() / 1000)) + (r.until_was ? ' (it ran until ' + when(r.until_was) + ')' : '') + '. Ledger #' + r.ledger + '.';
        gwho.value = '';
      } catch (x) { gout.textContent = ''; fail(x); }
    };
    const label = el('input', { placeholder: 'token label, e.g. haroon-agent' });
    const scopes = ['read', 'approve', 'grant', 'ban'].map((s) => el('label', { style: 'display:inline-flex;gap:4px' }, el('input', { type: 'checkbox', value: s, checked: s === 'read' || s === 'approve' }), s));
    const email = el('input', { placeholder: 'verified Google email' });
    const handle = el('input', { placeholder: '@handle' });
    return el('div', {},
      el('div', { class: 'tools' }, 'Full access codes:', n, 'uses each', uses, note, el('button', { class: 'btn', text: 'Make codes', onclick: async () => { try { show(await call('codes', { count: Number(n.value), uses: Number(uses.value), note: note.value })); } catch (x) { fail(x); } } })),
      el('div', { class: 'tools' }, 'Credits codes:', cn, 'uses each', cu, 'compute', cc, 'creative $', ca, 'heavy compute', cg, 'days', cd, cnote, el('button', { class: 'btn', text: 'Make credits codes', onclick: async () => { try { show(await call('codes', { kind: 'credits', count: Number(cn.value), uses: Number(cu.value), expires_days: Number(cd.value) || undefined, note: cnote.value, name: cnote.value, grants: { compute: Number(cc.value), creative: Number(ca.value), gpu: Number(cg.value) } })); } catch (x) { fail(x); } } })),
      el('div', { class: 'tools' }, '$1 plan invites (founder codes):', fn, 'uses each', fu, fd, fnote, el('button', { class: 'btn', text: 'Make founder codes', onclick: async () => { try { show(await call('codes', { kind: 'founder', count: Number(fn.value), uses: Number(fu.value), expires_days: Number(fd.value) || undefined, note: fnote.value })); fload(); } catch (x) { fail(x); } } }),
        el('button', { class: 'btn', text: 'List founder codes', onclick: fload })), flist,
      el('div', { class: 'tools' }, 'End a $1 plan grant:', gwho, el('button', { class: 'btn', text: 'End grant', onclick: gend })), gout,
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

  // AI budget (registry/aibudget.py): the gateway's spend, the tiers, the starter line, the influx throttle, one person.
  // Tokens are what people see; the dollars (upstream = what DeepSeek bills us, charged = what balances pay) are for us only.
  const nf = (n) => n == null ? '—' : Number(n).toLocaleString('en-US');
  const usd$ = (n, d) => n == null ? '—' : '$' + Number(n).toFixed(d == null ? 2 : d);
  let aiq = '', aitier = '';
  // The Free plan event code: one reusable code to say out loud at events; Rotate stops it and makes a new one
  function eventBox(ev) {
    ev = ev || {};
    const rot = () => ask('Rotate the event code? The current one stops working at once; a new one is made.', [
      { name: 'uses', label: 'How many people', type: 'number', value: String(ev.cap || 100) },
      { name: 'days', label: 'Works for days', type: 'number', value: String(ev.days || 14) },
      { name: 'note', label: 'Event name / note', value: ev.note || 'events' }], 'Rotate',
    async (v) => { await ops('event-code-rotate', { uses: Number(v.uses), days: Number(v.days), note: v.note }); go('AI'); });
    const edit = () => ask('Change the event code (same code)', [
      { name: 'uses', label: 'Cap: people in all', type: 'number', value: String(ev.cap) },
      { name: 'days', label: 'Works for days (from when it was made)', type: 'number', value: String(ev.days) },
      { name: 'note', label: 'Event name / note', value: ev.note || '', req: false }], 'Save',
    async (v) => { await ops('event-code-set', { uses: Number(v.uses), days: Number(v.days), note: v.note }); go('AI'); });
    const head = el('div', { class: 'tools' }, h2('Event code (Free plan, reusable)'),
      btn(ev.code ? 'Rotate' : 'Make the event code', rot, 'solid'),
      ev.code ? btn(ev.state === 'paused' ? 'Resume' : 'Pause', async () => { try { await ops('event-code-pause', { paused: ev.state !== 'paused' }); go('AI'); } catch (x) { fail(x); } }) : null,
      ev.code ? btn('Edit cap / end', edit) : null);
    if (!ev.code) return el('div', {}, head, el('p', { class: 'dim', text: 'No event code yet.' }));
    const big = el('code', { text: ev.code, style: 'font-size:30px;font-weight:800;letter-spacing:.06em;padding:6px 12px;background:#eef3fc;border-radius:10px;user-select:all' });
    const copy = btn('Copy', async (e) => { try { await navigator.clipboard.writeText(ev.code); e.target.textContent = 'Copied'; } catch (x) { /* select it by hand */ } });
    return el('div', {}, head,
      el('div', { class: 'tools', style: 'align-items:center;flex-wrap:wrap' }, big, copy, tag(ev.state, ev.state === 'open' ? 'ok' : ev.state === 'paused' ? '' : 'no')),
      el('p', { class: 'dim', text: nf(ev.uses) + ' of ' + nf(ev.cap) + ' used · ' + nf(ev.people) + ' people have the plan' + (ev.held ? ' (+' + ev.held + ' held for review)' : '') +
        ' · about ' + usd$(ev.cost_usd) + ' our cost so far (at most ' + usd$(ev.cost_per_person_usd) + ' each) · ends ' + when(ev.expires) + (ev.note ? ' · ' + ev.note : '') +
        '. Once per person; flagged sign-ups wait for review; the influx throttle applies.' }),
      ev.history && ev.history.length ? el('p', { class: 'dim', text: 'Earlier: ' + ev.history.slice(0, 5).map((x) => x.code + ' (' + nf(x.uses) + ' used)').join(', ') }) : null);
  }
  // "Give @handle $N": dollars of OUR cost into the person's pool (split like the Free plan; they rebalance). They never see dollars.
  function giveBox(rates) {
    const who = el('input', { placeholder: '@handle', autocomplete: 'off', 'aria-label': 'who', style: 'width:180px' });
    const list = el('datalist', { id: 'give-people' }); who.setAttribute('list', 'give-people');
    let t = null;
    who.oninput = () => { clearTimeout(t); const q = who.value.trim().replace(/^@/, ''); if (q.length < 2) return;
      t = setTimeout(async () => { try { const r = await fetch(API + '/v1/web/access/people', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ token: me && me.token, q }) }).then((x) => x.json());
        list.replaceChildren(...(r.results || []).map((p) => el('option', { value: '@' + p.handle, text: p.name || '' }))); } catch (x) { /* typing goes on */ } }, 150); };
    const amt = el('input', { type: 'number', min: '0.05', step: '0.5', value: '1', 'aria-label': 'dollars', style: 'width:80px' });
    const note = el('input', { placeholder: 'note (why)', style: 'width:200px' });
    const pre = [1, 2, 5, 10].map((v) => btn('$' + v, () => { amt.value = String(v); }));
    const r1 = (rates || {}).per_usd;
    const give = async (confirm) => {
      try {
        const r = await ops('grant-usd', { who: who.value.trim(), usd: Number(amt.value), note: note.value, confirm: !!confirm });
        if (r.needs_confirm) { if (window.confirm(r.text)) return give(true); return; }
        show(r); go('AI');
      } catch (x) { fail(x); }
    };
    return el('div', {}, el('div', { class: 'tools' }, h2('Give credits'), who, list, '$', amt, ...pre, note, btn('Give', () => give(false), 'solid')),
      el('p', { class: 'dim', text: (r1 ? r1.line.replace(/≈/, '≈') : '') + '. It lands in their plan’s pool (split like the Free plan) and they move it with Rebalance; they never see dollars. Over $20 for one person asks first.' }));
  }
  V.AI = async () => {
    const [d, u, pc, wl, rates, ev] = await Promise.all([ops('ai-budget'), ops('ai-users', { q: aiq, tier: aitier || undefined }), ops('plan-codes'), ops('waitlist'), ops('pool-rates').catch(() => null), ops('event-code').catch(() => ({}))]);
    const cr = d.creative || {}, pl = d.plan || {};
    const t = d.today, c = d.capacity, s = d.starters, th = d.throttle, st = th.state || {};
    const stat = (k, v, sub) => el('div', { class: 'stat' }, el('span', { text: k }), el('b', { text: v }), el('small', { text: sub || '' }));
    const act = (op, body) => async () => { try { await ops(op, body); go('AI'); } catch (x) { fail(x); } };
    const num = (v) => v === '' ? null : Number(v);
    const editTier = (x) => ask(x.name + ': AI settings', [
      { name: 'on', label: 'New accounts in this tier get AI tokens', options: [['1', 'On'], ['0', 'Off']] },
      { name: 'grant_tokens', label: x.tier === 'signed' ? 'Starter size (tokens, new accounts)' : 'Grant size (tokens, new grants)', type: 'number', value: x.grant_tokens },
      { name: 'day_tokens', label: 'Daily cap per person (tokens). Empty = no tier cap', type: 'number', value: x.day_tokens == null ? '' : x.day_tokens, req: false },
      { name: 'refill_tokens', label: 'Refill to (tokens). Empty = no refill', type: 'number', value: x.refill_tokens == null ? '' : x.refill_tokens, req: false },
      { name: 'refill_days', label: 'Refill every N days', type: 'number', value: x.refill_days },
      ...(x.tier === 'signed' ? [
        { name: 'auto_starter', label: 'Every plain sign-up gets the AI starter (off = only the Free plan: invite, waitlist)', options: x.auto_starter ? [['1', 'On'], ['0', 'Off']] : [['0', 'Off'], ['1', 'On']] },
        { name: 'creative_on', label: 'Free plan includes the creative starter', options: x.creative_on ? [['1', 'On'], ['0', 'Off']] : [['0', 'Off'], ['1', 'On']] },
        { name: 'creative_credits', label: 'Creative starter (credits; 1 = 1 cent charged, our cost is 1/' + (cr.multiplier || 4) + ')', type: 'number', value: x.creative_credits },
        { name: 'creative_day_credits', label: 'Creative credits a day per person. Empty = no cap', type: 'number', value: x.creative_day_credits == null ? '' : x.creative_day_credits, req: false }] : [])], 'Save',
    async (v) => { await ops('ai-set', Object.assign({ tier: x.tier, on: v.on === '1', grant_tokens: num(v.grant_tokens), day_tokens: num(v.day_tokens), refill_tokens: num(v.refill_tokens), refill_days: num(v.refill_days) },
      x.tier === 'signed' ? { auto_starter: v.auto_starter === '1', creative_on: v.creative_on === '1', creative_credits: num(v.creative_credits), creative_day_credits: num(v.creative_day_credits) } : {})); go('AI'); });
    const editThrottle = () => ask('Influx throttle', [
      { name: 'on', label: 'Watch for an influx', options: [['1', 'On'], ['0', 'Off']] },
      { name: 'signups_per_hour', label: 'New starters per hour that count as an influx', type: 'number', value: th.signups_per_hour },
      { name: 'spend_pct', label: 'Or today’s spend at this % of the ceiling', type: 'number', value: th.spend_pct },
      { name: 'action', label: 'Then', options: [['shrink', 'Shrink new starters'], ['queue', 'Queue new starters']] },
      { name: 'shrink_tokens', label: 'Shrunk starter size (tokens)', type: 'number', value: th.shrink_tokens },
      { name: 'shrink_creative_credits', label: 'Shrunk creative starter (credits)', type: 'number', value: th.shrink_creative_credits },
      { name: 'hours', label: 'For how many hours', type: 'number', value: th.hours }], 'Save',
    async (v) => { await ops('ai-set', { throttle: { on: v.on === '1', signups_per_hour: num(v.signups_per_hour), spend_pct: num(v.spend_pct), action: v.action, shrink_tokens: num(v.shrink_tokens), shrink_creative_credits: num(v.shrink_creative_credits), hours: num(v.hours) } }); go('AI'); });
    const ceiling = () => ask('Daily AI ceiling (all people together, upstream cost)', [{ name: 'usd', label: 'USD a day, at most $' + d.ceiling.max_usd + ' (only an env change raises that)', type: 'number', step: '0.5', value: d.ceiling.usd }], 'Set',
      async (v) => { await ops('ai-ceiling', { usd: Number(v.usd) }); go('AI'); });
    const userActs = (x) => el('span', { class: 'acts' },
      btn('Top up', () => ask('Top up @' + x.handle + ' (stays in its tier)', [{ name: 'tokens', label: 'Tokens', type: 'number', value: '50000' }, { name: 'reason', req: false }], 'Top up',
        async (v) => { await ops('ai-user', { who: '@' + x.handle, action: 'topup', tokens: Number(v.tokens), reason: v.reason }); go('AI'); })),
      btn('Cap', () => ask('Daily cap for @' + x.handle, [{ name: 'day_tokens', label: 'Tokens a day. Empty = the tier’s cap', type: 'number', value: x.cap_from === 'own' ? x.day_cap_tokens : '', req: false }], 'Set',
        async (v) => { await ops('ai-user', { who: '@' + x.handle, action: 'cap', day_tokens: num(v.day_tokens) }); go('AI'); })),
      x.tokens_left > 0 ? btn('Take back', () => ask('Take the unused AI tokens back from @' + x.handle + '? (a starter: only its unspent part)', [{ name: 'reason' }], 'Take back',
        async (v) => {
          const r = await ops('ai-user', { who: '@' + x.handle, action: 'revoke', reason: v.reason });
          if (r.ok === false) throw new Error(r.note || 'Nothing was taken back. Try again.');   // stays in the dialog
          await go('AI'); if (r.note) { out.hidden = false; out.textContent = r.note; }
        })) : null);
    const q = el('input', { type: 'search', placeholder: 'handle', value: aiq, 'aria-label': 'Search AI accounts' });
    const ts = el('select', { 'aria-label': 'Tier' }, [['', 'all tiers'], ...d.tiers.filter((x) => x.tier).map((x) => [x.tier, x.name])].map(([v, n]) => el('option', { value: v, text: n, selected: v === aitier })));
    const find = (e) => { if (e) e.preventDefault(); aiq = q.value.trim(); aitier = ts.value; go('AI'); };
    ts.onchange = () => find();
    const ds = (d.providers || {}).deepseek || {};
    return [
      st.active ? warn('Influx throttle on since ' + when(st.since) + ': ' + st.why + '. New starters ' + (st.action === 'queue' ? 'wait in line' : 'are ' + nf(th.shrink_tokens) + ' tokens') + ' until ' + when(st.until) + '.') : null,
      el('div', { class: 'stats' },
        stat('Today', nf(t.tokens) + ' tokens', usd$(t.upstream_usd, 3) + ' of ' + usd$(t.ceiling_usd) + ' ceiling (' + (t.pct_of_ceiling || 0) + '%)'),
        stat('Active today', nf(t.active_people), (t.active - t.active_people) + ' team · ' + nf(t.calls) + ' calls'),
        stat('Per active person', nf(c.avg_tokens_per_active_user_day) + ' tokens', 'a day, last 7 days · ' + usd$(c.avg_upstream_usd_per_active_user_day, 4)),
        stat('Ceiling covers', c.covers_users_per_day == null ? '—' : '~' + nf(c.covers_users_per_day), 'active people a day'),
        stat('Not used yet', nf(d.outstanding.tokens) + ' tokens', 'allowances, ' + usd$(d.outstanding.upstream_usd) + ' upstream if all used'),
        stat('DeepSeek balance', ds.known ? usd$(ds.usd) : 'unknown', c.provider_days_left == null ? (ds.error || '') : '~' + c.provider_days_left + ' days at this rate'),
        stat('Creative not used', nf(cr.outstanding_credits) + ' credits', usd$(cr.outstanding_cost_usd) + ' our cost · today ' + nf(cr.today_credits) + ' used'),
        stat('Free plan', nf(pl.active) + ' people', 'costs us at most ' + usd$(pl.cost_per_free_user_usd) + ' each · ' + nf(pl.waitlist) + ' waiting')),
      el('div', {}, d.lines.map((l) => el('p', { class: 'dim', text: l }))),
      el('div', { class: 'tools' }, btn('Change ceiling', ceiling),
        s.paused ? btn('Resume new starters', () => ask('Resume new starters? People in line get theirs oldest first.', [{ name: 'n', label: 'How many now (empty = all; the rest come ' + s.drip + ' every 5 minutes)', type: 'number', req: false }], 'Resume',
          async (v) => { await ops('ai-resume', { what: 'starters', n: v.n === '' ? undefined : Number(v.n) }); go('AI'); }), 'solid')
          : btn('Pause new starters', () => ask('Pause new AI starters? New accounts wait in line (they see a calm note) until you resume.', [{ name: 'reason' }], 'Pause',
            async (v) => { await ops('ai-pause', { what: 'starters', reason: v.reason }); go('AI'); })),
        s.queued_now ? tag('New starters queued · ' + nf((s.states || {}).pending || 0) + ' in line', 'no') : tag('New starters: ' + nf(s.size_now) + ' tokens', 'ok'),
        el('span', { class: 'dim', text: s.last_hour + ' new in the last hour, ' + s.last_day + ' in 24h' })),
      h2('Tiers'), table(['Tier', 'Accounts', 'Active today', 'Tokens today', 'Tokens left', 'New get', 'Daily cap', 'Refill', 'State', ''], d.tiers.filter((x) => x.accounts || x.grant_tokens != null).map((x) => [
        el('b', { text: x.name }), x.accounts, x.active_today, nf(x.tokens_today), nf(x.tokens_left),
        x.grant_tokens == null ? '' : x.on ? nf(x.tier === 'signed' ? s.size_now : x.grant_tokens) : 'off',
        x.gateway_day_cap_tokens == null ? (x.tier === 'team' ? 'none' : 'default') : nf(x.gateway_day_cap_tokens),
        x.refill_tokens ? 'to ' + nf(x.refill_tokens) + ' every ' + x.refill_days + 'd' : (x.grant_tokens == null ? '' : 'none'),
        x.grant_tokens == null ? '' : x.frozen ? tag('paused', 'no') : tag('on', 'ok'),
        x.grant_tokens == null ? null : el('span', { class: 'acts' }, btn('Edit', () => editTier(x)),
          x.frozen ? btn('Resume', act('ai-resume', { what: x.tier }), 'solid')
            : btn('Pause', () => ask('Pause free AI for ' + x.name + '? Balances stay; calls are refused with a calm note until you resume.', [{ name: 'reason' }], 'Pause',
              async (v) => { await ops('ai-pause', { what: x.tier, reason: v.reason }); go('AI'); })),
          x.refill_tokens ? btn('Refill now', act('ai-refill', { tier: x.tier, now: true })) : null)])),
      el('p', { class: 'dim', text: d.guests + (d.first_use_bonus_tokens ? ' Every account the gateway sees for the first time also gets its own one-time bonus of ' + nf(d.first_use_bonus_tokens) + ' tokens (gateway setting free_allowance_micro), on top of the amounts above.' : '') }),
      eventBox(ev),
      giveBox(rates),
      el('div', { class: 'tools' }, h2('Free plan (invite only)'),
        btn('Make invite codes', () => ask('Free plan invite codes (single use)', [{ name: 'count', label: 'How many', type: 'number', value: '1' },
          { name: 'expires_days', label: 'Valid for days', type: 'number', value: '30' }, { name: 'note', label: 'Note (who it is for)', req: false },
          { name: 'email', label: 'Their email (optional: it then applies by itself when they sign in)', type: 'email', req: false }], 'Make',
        async (v) => { const r = await ops('plan-code-new', { count: Number(v.count), expires_days: Number(v.expires_days), note: v.note, email: v.email || undefined }); await go('AI'); show(r); }), 'solid'),
        btn('Give it to one person', () => ask('Give the Free plan to one person', [{ name: 'who', label: '@handle, supportID or email' }], 'Give',
          async (v) => { await ops('plan-grant', { who: v.who }); go('AI'); })),
        el('span', { class: 'dim', text: nf(pl.active) + ' have it, ' + nf(pl.pending) + ' held until approval, ' + nf(pc.open) + ' open codes. New people get: ' + nf(s.size_now) + ' AI tokens + ' + nf(cr.starter_credits) + ' creative credits (' + usd$(pl.cost_per_free_user_usd) + ' at most). Plain sign-ups: ' + (pl.auto_starter ? 'AI starter on' : 'compute only') + '.' })),
      table(['Code', 'State', 'Note', 'For', 'Made', 'Expires', 'Used by', ''], pc.codes.slice(0, 50).map((x) => [el('code', { text: x.code }), tag(x.state, x.state === 'open' ? 'ok' : ''), x.note, x.for_email || '', when(x.created), when(x.expires), x.used_by || '',
        x.state === 'open' ? btn('Revoke', act('plan-code-revoke', { code: x.code })) : null]), 'No invite codes yet.'),
      el('div', { class: 'tools' }, h2('Waitlist', wl.count),
        wl.count ? btn('Invite next N', () => ask('Invite the next people on the waitlist? They get the Free plan at once (nothing to type) and see “You’re in” next time they open LogicPacks. No email is sent.', [{ name: 'n', label: 'How many, oldest first', type: 'number', value: String(Math.min(10, wl.count)) }], 'Invite',
          async (v) => { await ops('waitlist-invite', { n: Number(v.n) }); go('AI'); }), 'solid') : null,
        pl.next_50_usd_day != null && wl.count ? el('span', { class: 'dim', text: 'The next 50 add about ' + usd$(pl.next_50_usd_day) + ' a day at today’s average (at most ' + usd$(pl.next_50_max_usd) + ' in all).' }) : null,
        el('span', { class: 'dim', text: nf(wl.invited) + ' invited so far.' })),
      table(['#', 'Who', 'Tier', 'Joined', ''], wl.waiting.map((x, i) => [i + 1, el('span', {}, '@' + x.handle, x.support_id ? el('small', { text: ' ' + x.support_id }) : null), x.tier, ago(x.joined_at),
        el('span', { class: 'acts' }, btn('Invite', act('waitlist-invite', { who: '@' + x.handle })), btn('Remove', act('waitlist-remove', { who: '@' + x.handle })))]), 'Nobody is waiting.'),
      el('div', { class: 'tools' }, h2('Influx throttle'), btn('Change', editThrottle), st.active ? btn('End it now', act('ai-resume', { what: 'throttle' })) : null),
      el('p', { class: 'dim', text: th.on ? 'On: ' + th.signups_per_hour + ' new starters an hour or ' + th.spend_pct + '% of the ceiling → ' + (th.action === 'queue' ? 'queue new starters' : 'new starters get ' + nf(th.shrink_tokens) + ' tokens and ' + nf(th.shrink_creative_credits) + ' creative credits') + ' for ' + th.hours + 'h, and an alert to Waleed' + (d.alerts ? '' : ' (ledger only: LP_AI_ALERT_URL is not set)') + '.' : 'Off.' }),
      h2('Last 7 days (UTC)'), table(['Day', 'People', 'Team', 'Calls', 'Tokens', 'Upstream', 'Charged'], d.days.slice().reverse().map((x) => [x.day, x.active_people, x.active - x.active_people, nf(x.calls), nf(x.lp_tokens), usd$(x.upstream_usd, 3), usd$(x.charged_usd, 3)])),
      h2('People'), el('form', { class: 'tools', onsubmit: find }, q, ts, el('button', { class: 'btn sm solid', text: 'Search' })),
      table(['Who', 'Tier', 'Tokens left', 'Today', '7 days', 'Daily cap', 'Starter', 'Last use', ''], u.users.map((x) => [
        el('span', {}, '@' + x.handle, x.support_id ? el('small', { text: ' ' + x.support_id }) : null), x.tier + (x.frozen ? ' (paused)' : ''),
        nf(x.tokens_left), nf(x.tokens_today), nf(x.tokens_7d), x.day_cap_tokens == null ? 'default' : nf(x.day_cap_tokens) + (x.cap_from === 'own' ? ' (own)' : ''),
        x.starter || '', ago(x.last_use), userActs(x)]), 'No AI accounts match.')];
  };

  let mstate = 'running';
  // Rented cloud nodes (deployd/miso.py, movf.py): one isolated machine per node, or the overflow server.
  // A machine on our main host: the launcher says home: true (newer) or gives no rented node (lp-*), copy (fo:*) or move. This file is
  // public, so it names no host, supplier or price; where Isolate rents and about what it costs come from the admin API
  // (ops nodes -> isolate.text), only for a signed-in operator.
  let isoText = '';
  const atHome = (m) => typeof m.home === 'boolean' ? m.home : !m.node || !/^(lp-|fo:|moving)/.test(String(m.node));
  const onNode = (m) => !atHome(m) && !String(m.node).startsWith('moving');
  const nodeActs = (m) => atHome(m)
    ? (m.state === 'archived' ? null : btn('Isolate', () => ask('Isolate ' + m.name + ' (' + m.owner + ')? It stops, is snapshotted and moves to its own rented node' + (isoText ? ' (' + isoText + ')' : '') + ', cut off from our network. It starts there again if it was running; the owner keeps their files and keeps using it.', [{ name: 'reason' }], 'Isolate',
      async (v) => { await ops('isolate', { id: m.id, reason: v.reason }); go('Machines'); })))
    : onNode(m) ? btn('Bring back', () => ask('Bring ' + m.name + ' back to our main host with the changes made on ' + m.node + '? It stops for the copy and starts here again if it was running.', [{ name: 'reason' }], 'Bring back',
      async (v) => { await ops('bring-back', { id: m.id, reason: v.reason }); go('Machines'); })) : null;
  const delNode = (name) => ask('Delete node ' + name + '? A machine still on it is brought back first; if the node does not answer, the machine goes back to its files from the moment it was isolated. Then the server is destroyed.', [{ name: 'reason' }], 'Delete node',
    async (v) => { await ops('node-delete', { name, reason: v.reason }); go('Machines'); });
  async function nodesPart() {
    let d;
    try { d = await ops('nodes'); } catch (x) { return [h2('Cloud nodes'), warn(x.message)]; }
    const live = (d.nodes || []).filter((n) => !n.deleted), ov = d.overflow || {}, sp = d.spent_today_usd || {}, caps = d.caps_usd || {};
    isoText = String((d.isolate || {}).text || '');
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
        m.usage ? mins(m.usage.left_s) + ' of ' + m.usage.allow_min + 'm' : 'no limit', m.state === 'running' ? (m.mem || '?') + ' / ' + m.mem_limit : '', m.cpu || '', atHome(m) ? 'main host' : m.node,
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

  // every grant request: GPU, credits from /access, the form on /grants. What people wrote is shown as text, never as markup.
  const MAILED = { sent: 'mailed.', 'no-email': 'not mailed: they left no email.', 'not-confirmed': 'not mailed: they haven\u2019t confirmed their email.', stopped: 'not mailed: they stopped the mails.', old: 'not mailed: this request is from before we had mails.',
    skipped: 'not mailed again: they haven\u2019t opened the page since the last mail.', off: 'not mailed: mails are switched off.', 'daily-limit': 'not mailed: today\u2019s mail limit is reached.' };
  const mailed = (what, st) => (what === 'decided' ? 'Decision ' : 'Reply ') + (MAILED[st] || 'not mailed: sending failed.') + (st === 'sent' ? '' : ' They see it when they open their page.').replace(/(before we had mails\.).*/, '$1 They don\u2019t have the link to their page.');
  const BEFORE = { none: 'No email: a reply is only on their page.', 'not confirmed': 'Email not confirmed: a reply is only on their page.', stopped: 'They stopped the mails: a reply is only on their page.', 'confirm mail not sent': 'Our confirm mail didn\u2019t go out: a reply is only on their page.', old: 'Old request: we send no mails about it, and they don\u2019t have the link to their page. Write to them by hand.' };
  const once = (text, f, c) => { const b = btn(text, async () => { b.disabled = true; try { await f(); } catch (x) { fail(x); } b.disabled = false; }, c); return b; };     // no second click while it sends
  const span = (t) => { const s = Math.max(0, Date.now() / 1000 - t), n = s < 3600 ? [Math.max(1, Math.round(s / 60)), 'minute'] : s < 86400 ? [Math.floor(s / 3600), 'hour'] : [Math.floor(s / 86400), 'day']; return n[0] + ' ' + n[1] + (n[0] === 1 ? '' : 's'); };
  const said = (t) => { out.hidden = false; out.textContent = t; };
  V.Grants = async () => {
    const d = await ops('grants');
    return [warn(d.grants_error), el('div', { class: 'tools' }, el('span', { class: 'dim', text: d.waiting + ' waiting. The person sees replies and decisions on the request\u2019s page, and by mail if they confirmed an email.' })),
      d.grants.length ? d.grants.map((g) => {
        const a = el('textarea', { placeholder: 'Reply', 'aria-label': 'Reply to the ' + g.what + ' request', maxlength: 4000 });
        const usd = g.type === 'creative', amt = (v) => (v == null ? '' : usd ? Math.round(v * 100) : v);
        const decide = (yes) => () => ask((yes ? 'Approve' : 'Reject') + ' this ' + g.what + ' request', [
          ...(yes && g.type !== 'tier' && g.type !== 'unblock' && g.type !== 'ai' && (g.kind !== 'form' || g.type) ? [{ name: 'amount', label: 'Credits', type: 'number', step: '1', value: g.kind === 'gpu' ? '60' : String(amt(g.asks) || '') }] : []),
          { name: 'note', label: 'Note (they see it on their page)', area: true, req: false }], yes ? 'Approve' : 'Reject',
        async (v) => { const r = await ops('grant-decide', { ref: g.ref, approve: yes, amount: v.amount ? Number(v.amount) / (usd ? 100 : 1) : undefined, note: v.note }); go('Grants'); said((yes ? 'Approved. ' : 'Rejected. ') + mailed('decided', r.mail)); });
        const state = [g.unanswered ? tag('unanswered for ' + span(g.since), g.late ? 'no' : 'wait') : tag(span(g.created) + ' old', g.late ? 'no' : ''), g.late ? tag('past 24 hours', 'no') : null];
        const last = (g.lastmail || '').split(' ');
        return el('article', { class: 'ticket' }, el('div', { class: 'tools' }, el('b', { text: g.what }), tag(g.status, g.status === 'pending' ? 'wait' : ''), state,
          el('span', { class: 'dim', text: [g.who ? '@' + g.who : 'no account', g.email, 'mails: ' + g.mails, when(g.created)].filter(Boolean).join(' \u00b7 ') })),
        el('p', { text: g.text || '' }), el('p', { class: 'dim' }, g.kind === 'gpu' ? g.asks + ' ' : '', g.link ? el('a', { href: /^https:\/\/github\.com\//.test(g.link) ? g.link : null, rel: 'noreferrer noopener', target: '_blank', text: g.link }) : null, ' ', el('a', { href: g.url, text: 'Their page' }),
          g.status === 'approved' && g.kind !== 'access' ? (g.claimed ? ' Claimed.' : ' Not claimed yet.') : '', g.note ? ' Note: ' + g.note : ''),
        g.messages.map((m) => el('p', { class: m.from === 'LogicPacks' ? 'msg us' : 'msg' }, el('small', { text: (m.by || 'Applicant') + ' ' + when(m.ts) }), m.body)),
        last[1] ? el('p', { class: last[1] === 'sent' || last[1] === 'skipped' ? 'dim' : 'warn', text: mailed(last[0], last[1]) }) : null,
        a, BEFORE[g.mails] ? el('p', { class: 'dim', text: BEFORE[g.mails] }) : null,
        el('div', { class: 'tools' }, once('Reply', async () => { const r = await ops('grant-reply', { ref: g.ref, body: a.value }); go('Grants'); said(mailed('replied', r.mail)); }, 'solid'),
          g.status === 'pending' ? btn('Approve', decide(true)) : null, g.status === 'pending' ? btn('Reject', decide(false)) : null,
          once('Mark as seen', async () => { await ops('grant-seen', { ref: g.ref }); said('Marked as seen. You hear about this request again when they write.'); })));
      }) : el('p', { class: 'empty', text: 'No grant requests.' })];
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
