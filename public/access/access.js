/* logicpacks.io/access: Google or email-code sign-in, the access list form, the profile (tier, supportID, credits by type, invites, requests).
   Talks to the registry (registry/access.py): /v1/web/google/*, /v1/web/access/*. The session is the same web session as
   /u and /reviewers (localStorage lp-review-session). Nothing private is in this file or in the page source. */
(() => {
  'use strict';
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let API = 'https://api.logicpacks.io';
  if (LOCAL) {
    try { const q = new URLSearchParams(location.search).get('api'); if (q) sessionStorage.setItem('lp-api', q); API = sessionStorage.getItem('lp-api') || API; } catch { /* */ }
  }
  const KEY = 'lp-review-session';
  const CODE_KEY = 'lp-access-code';
  const MACHINES = 'https://machines.techrealm.online/';
  const $app = document.getElementById('app');
  const S = { me: null, prof: null, ai: null, msg: null, tab: 'grants' };

  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'class') n.className = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(String(k)));
    return n;
  };
  const icon = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; };

  async function call(path, body, method = 'POST', ms = 0) {   // ms: give up after that long (status 0, "slow")
    const ac = ms ? new AbortController() : null, t = ms ? setTimeout(() => ac.abort(), ms) : 0;
    let r;
    try { r = await fetch(API + path, Object.assign(method === 'GET' ? {} : { method, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body || {}) }, ac ? { signal: ac.signal } : {})); }
    catch (x) { const e = new Error(ac && ac.signal.aborted ? 'LogicPacks is taking too long to answer.' : 'We could not reach LogicPacks.'); e.status = 0; e.slow = !!(ac && ac.signal.aborted); throw e; }
    finally { clearTimeout(t); }
    let d = {}; try { d = await r.json(); } catch { /* */ }
    if (!r.ok) {
      const e = new Error(d.error || (r.status >= 500 ? 'LogicPacks did not answer (error ' + r.status + '). Try again in a minute.' : 'That did not work (error ' + r.status + ').')); e.status = r.status;
      // 401 for this browser's own session: it ended (signed out in another tab, on the launcher, or it ran out). The page goes to
      // signed out at once instead of showing "sign-in expired" under a signed-in header (r2-signin-signout-other-tab-stale-signed-in).
      if (r.status === 401 && body && body.token && S.me && body.token === S.me.token) { ended(); e.ended = true; }
      throw e;
    }
    return d;
  }
  function ended(msg) {
    forget(); S.msg = msg || 'Your sign-in ended. Sign in again.';
    document.querySelectorAll('dialog').forEach((d) => { try { d.close(); } catch { /* */ } d.remove(); });
    setTimeout(() => { if (!S.me) render(); }, 0);   // after the caller's own catch, so every action ends on the sign-in view
  }
  const save = (v) => { S.me = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* */ } };
  const forget = () => { S.me = null; S.prof = null; S.trouble = null; try { localStorage.removeItem(KEY); } catch { /* */ } };
  const savedCode = () => { try { return sessionStorage.getItem(CODE_KEY) || ''; } catch { return ''; } };
  const keepCode = (c) => { try { c ? sessionStorage.setItem(CODE_KEY, c) : sessionStorage.removeItem(CODE_KEY); } catch { /* */ } };
  const day = (t) => t ? new Date(t * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';
  const num = (n) => (n == null ? '–' : (Math.round(n * 100) / 100).toLocaleString());

  function nav() {
    const r = document.getElementById('navR'); r.textContent = '';
    // one header for every logicpacks.io page (fresh eyes #22): Workspaces · Pricing · Docs · Grants, then the account's own links
    r.append(el('a', { class: 'quiet wide', href: MACHINES, text: 'Workspaces' }), el('a', { class: 'quiet wide', href: '/pricing', text: 'Pricing' }),
      el('a', { class: 'quiet', href: '/docs', text: 'Docs' }), el('a', { class: 'quiet wide', href: '/grants/', text: 'Grants' }));
    if (S.me) r.append(S.me.handle ? el('a', { class: 'me', href: '/u/' + S.me.handle, text: '@' + S.me.handle }) : '',
      el('a', { class: 'quiet', href: '/access/support/', text: 'Support' }),
      el('button', { class: 'quiet', type: 'button', text: 'Sign out', onclick: async (e) => {
        // signed out in this browser at once (and so in every tab), then the server is told, for at most 5 s: a stalled network
        // never leaves the page signed in with no feedback (r2-signin-signout-stalled-network-no-feedback)
        const b = e.currentTarget, tok = S.me.token; b.disabled = true; b.textContent = 'Signing out…'; forget();
        try { await call('/v1/web/logout', { token: tok }, 'POST', 5000); } catch { /* */ }
        location.href = MACHINES + '?signout=1';   // the launcher's session ends too, then it sends you back here
      } }));
  }

  // New people finish sign-up in the launcher's onboarding (machines.techrealm.online), unless something waits on this page:
  // an invite or credits code, `lp login` (next=device), a change to confirm (next=confirm), a GPU grant to claim (next=gpu) or a request. Then the old form here makes the account.
  // the $1 plan from /pricing (?plan=1) also waits here: the checkout box opens once signed in, through Google, an email code or a new account
  const wantsPlan = () => { try { return sessionStorage.getItem('lp-access-plan') === '1'; } catch { return false; } };
  // Add credits (?credits=1, the link in every "out of credits" refusal) waits here the same way: the box is brought into view once signed in
  const wantsCredits = () => { try { return sessionStorage.getItem('lp-access-credits') === '1'; } catch { return false; } };
  const stay = () => { try { return !!(savedCode() || wantsPlan() || wantsCredits() || sessionStorage.getItem('lp-access-request') || ['device', 'confirm', 'gpu'].includes(sessionStorage.getItem('lp-access-next'))); } catch { return false; } };
  function googleUrl(next) { return API + '/v1/web/google/start?next=' + (stay() ? 'stay' : next || 'access'); }
  const onboard = (url, ticket, handle) => { location.href = url.split('#')[0] + '#g=' + encodeURIComponent(ticket) + '&h=' + encodeURIComponent(handle || ''); };

  // creative grants are shown as credits (1 credit = 1 cent of the charged price, as in Creative Studio), never in dollars
  const cc = (n) => Math.round((n || 0) * 100);
  const creditText = (g) => Object.entries(g).map(([t, n]) => t === 'creative' ? num(cc(n)) + ' creative credits' : num(n) + (t === 'gpu' ? ' heavy compute' : ' compute') + ' credits').join(' and ');

  function codeField({ light, onDone } = {}) {
    const inp = el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Credits or invite code', placeholder: 'Credits or invite code', value: savedCode() });
    const err = el('p', { class: 'err' });
    const f = el('form', { class: 'code' + (light ? ' light' : ''), onsubmit: async (e) => {
      e.preventDefault(); err.textContent = '';
      const v = inp.value.trim();
      // r2-site-code-box-no-route-error: a code is letters, digits, '-' and '_' (spaces are dropped). Empty or anything else is answered
      // here; '/' or '<' in the address got the registry router's raw 'no route' before.
      if (!v) { err.className = 'err'; err.textContent = 'Type your code first.'; inp.focus(); return; }
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(v.replace(/\s/g, ''))) { err.className = 'err'; err.textContent = 'That code is not valid (or used up). Check it and try again.'; return; }
      try {
        if (S.me) { const r = await call('/v1/web/access/code', { token: S.me.token, code: v }); keepCode(''); S.prof = r.profile; S.msg = r.redeemed.plan ? (r.redeemed.plan === 'pending' ? 'Invite accepted: your Free plan unlocks when your sign-up is approved.' : 'You\'re in: Free plan unlocked.') : r.redeemed.friend ? 'Added: ' + r.redeemed.names.join(', ') + '.' : r.redeemed.credits ? 'Added: ' + creditText(r.redeemed.credits) + '.' : r.redeemed.already ? (r.redeemed.note || 'That code was already used on your account.') : r.redeemed.invited ? '$1 plan invite accepted. Get the $1 plan below.' : 'Code accepted. You have full access.'; render(); if (r.redeemed.invited && !r.redeemed.already && S.prof && S.prof.paid && !['active', 'granted', 'canceling', 'past_due'].includes(S.prof.paid.state)) payDlg(S.prof.paid); }
        else {
          const r = await call('/v1/web/access/check-code/' + encodeURIComponent(v.replace(/\s/g, '')), null, 'GET');
          if (!r.valid) { err.className = 'err'; err.textContent = 'That code is not valid (or used up). Check it and try again.'; return; }
          keepCode(v); err.textContent = ''; err.className = 'a-note'; err.textContent = (r.kind === 'founder' ? '$1 plan invite.' : r.kind === 'plan' ? 'Free plan invite.' : r.kind === 'event' ? 'Free plan event code.' : r.credits ? 'Good for ' + creditText(r.credits) + '.' : r.gets ? (r.from ? 'Invite from @' + r.from + '. ' : 'Friend invite. ') + 'For a new account: ' + r.gets.join(', ') + '.' : r.from ? 'Invite from @' + r.from + ' works.' : 'Code works.') + ' Sign in to use it.';
        }
        if (onDone) onDone();
      } catch (x) { err.className = 'err'; err.textContent = x.status === 404 ? 'That code is not valid (or used up). Check it and try again.' : x.message; }
    } }, inp, el('button', { type: 'submit', text: 'Use code' }));
    return el('div', {}, f, err);
  }

  // ------------------------------------------------------------------ email code
  const TURNSTILE = '0x4AAAAAAGimQJ7p4kupfG4J';
  let tsToken = '', tsId = null;
  function turnstile(box) {
    if (LOCAL) return;   // a local registry has no human check
    const draw = () => { try { tsId = window.turnstile.render(box, { sitekey: TURNSTILE, theme: 'dark', size: window.innerWidth < 360 ? 'compact' : 'normal', callback: (t) => { tsToken = t; }, 'expired-callback': () => { tsToken = ''; } }); } catch { /* */ } };
    if (window.turnstile) return draw();
    const s = el('script', { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', async: true });
    s.onload = draw; document.head.append(s);
  }
  // r2-signin-email-code-box-lost-on-reload: the emailed code's id and address are kept in this tab (sessionStorage) for 10 minutes
  const MAIL_KEY = 'lp-access-mailcode';
  const mailSent = () => { try { const m = JSON.parse(sessionStorage.getItem(MAIL_KEY) || 'null'); return m && m.id && Date.now() - m.t < 6e5 ? m : null; } catch { return null; } };
  const keepMail = (m) => { try { m ? sessionStorage.setItem(MAIL_KEY, JSON.stringify(m)) : sessionStorage.removeItem(MAIL_KEY); } catch { /* */ } };
  function emailField() {
    const box = el('div', { class: 'mailin' }), ts = el('div');
    const err = el('p', { class: 'err', role: 'alert' });
    const askMail = () => {
      keepMail(null);
      const inp = el('input', { type: 'email', required: true, autocomplete: 'email', inputmode: 'email', 'aria-label': 'Email', placeholder: 'you@example.com' });
      const btn = el('button', { type: 'submit', text: 'Email me a code' });
      box.replaceChildren(el('form', { class: 'code plain', onsubmit: async (e) => {
        e.preventDefault(); err.textContent = '';
        if (!LOCAL && !tsToken) { err.textContent = 'One second, checking you are human. Then try again.'; return; }
        btn.disabled = true;
        try { const r = await call('/v1/web/access/email-code', { email: inp.value.trim(), turnstile: tsToken }); askCode(r.id, inp.value.trim()); }
        catch (x) { err.textContent = x.message; btn.disabled = false; }
        if (tsId !== null && window.turnstile) { try { window.turnstile.reset(tsId); } catch { /* */ } tsToken = ''; }
      } }, inp, btn), ts, err);
    };
    const askCode = (id, mail) => {
      keepMail({ id, mail, t: (mailSent() || {}).id === id ? mailSent().t : Date.now() });
      const inp = el('input', { type: 'text', required: true, inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7, 'aria-label': '6-digit code', placeholder: '6-digit code' });
      const btn = el('button', { type: 'submit', text: 'Sign in' });
      box.replaceChildren(el('form', { class: 'code plain', onsubmit: async (e) => {
        e.preventDefault(); err.textContent = ''; btn.disabled = true;
        try {
          const r = await call('/v1/web/access/email-verify', { id, code: inp.value });
          keepMail(null); S.msg = null;
          if (r.token) { save({ token: r.token, handle: r.handle }); load(); } else if (r.onboard && !stay()) onboard(r.onboard, r.ticket, r.handle); else viewJoin(r.ticket, r.handle);
        } catch (x) { err.textContent = x.message; btn.disabled = false; inp.select(); }
      } }, inp, btn), el('p', { class: 'a-note' }, 'Sent to ' + mail + '. Check spam too. ', el('button', { class: 'quiet', type: 'button', text: 'Use another email', onclick: askMail })), ts, err);
      inp.focus();
    };
    const sent = mailSent();
    if (sent) askCode(sent.id, sent.mail); else askMail();
    turnstile(ts);
    return box;
  }

  // ------------------------------------------------------------------ views
  // Fresh eyes #17: coming to sign in (Log in or Switch account on the launcher, next=machines, or just signed out) shows sign-in words, not
  // the access list's sign-up ones. The same buttons make an account for someone new.
  const signingIn = () => { const q = new URLSearchParams(location.search); return q.get('next') === 'machines' || q.get('switch') === '1' || !!S.note; };
  function viewOut() {
    $app.textContent = '';
    const back = signingIn(), sw = new URLSearchParams(location.search).get('switch') === '1';
    const plan = wantsPlan(), pr = S.price, add = !plan && wantsCredits();
    if (plan && S.price === undefined) {   // the price as the server says it, never a number of our own
      S.price = null;
      call('/v1/web/access/price', null, 'GET').then((p) => { S.price = p && p.on !== false ? p : null; if (!S.me) render(); }).catch(() => {});
    }
    $app.append(el('section', { class: 'a-hero' },
      el('p', { class: 'a-k', text: plan ? '$1 plan' : add ? 'add credits' : 'sign in' }),
      el('h1', { class: 'a-big', text: plan ? 'You\'re getting the $1 plan.' : add ? 'Sign in to add credits.' : renewWanted() ? 'Sign in to renew.' : back ? (sw ? 'Switch account.' : 'Welcome back.') : 'Sign in to LogicPacks.' }),
      el('p', { class: 'a-lede', text: plan ? 'The $1 plan is invite-only during launch. Sign in, enter your founder code, then pay on a secure card page' + (pr && pr.total ? ': ' + money(pr.price) + ' a month + ' + money(pr.fee) + ' card fee = ' + money(pr.total) + '.' : '.') + ' It adds AI to everything Free has: coding AI, creative credits for images & video, more monthly hours. No code? Free works, with pay as you go.'
        : add ? 'Then add $5, $25 or any amount up to $500 on a secure card page. The card fee is shown before you pay. Credits never expire.'
        : renewWanted() ? 'Once you are signed in, your weekly workspace is renewed if it is in its last 3 days, and you go straight back to it. Your files are kept.'
        : back ? (sw ? 'Sign in with the account you want to use.' : 'Sign in to your workspaces. New here? The same buttons make your account.')
        : 'New here? Signing in makes your account. Workspaces: invite code or add credits. AI with your own key or pay as you go.' }),
      el('div', { class: 'a-row' }, el('a', { class: 'gbtn', href: googleUrl(new URLSearchParams(location.search).get('next')) }, icon('g'), 'Sign in with Google')),
      el('div', { class: 'a-row' }, emailField()),
      el('div', { class: 'a-row' }, codeField()),
      S.note ? el('p', { class: 'a-note', role: 'status', text: S.note }) : null,
      S.msg ? el('p', { class: 'err', role: 'alert', text: S.msg }) : null,
      el('p', { class: 'a-note' }, 'Already have a space? ', el('a', { href: '/u', text: 'Sign in with your passkey' }), ', then come back here.'),
      el('p', { class: 'a-note' }, 'Can\'t sign in? ', el('a', { href: '/access/support/', text: 'Get help' }), '.')));
  }

  const fromSpace = () => new URLSearchParams(location.search).get('from') === 'space';
  function viewJoin(ticket, suggested) {
    $app.textContent = '';
    const err = el('p', { class: 'err', role: 'alert' });
    const handle = ticket ? el('input', { name: 'handle', required: true, value: suggested || '', pattern: '[a-z][a-z0-9_]{2,29}', autocomplete: 'username', spellcheck: 'false' }) : null;
    const building = el('textarea', { name: 'building', maxlength: 500, placeholder: 'Optional: a booking page for my salon, an agent that answers WhatsApp…' });
    const links = el('input', { name: 'links', placeholder: 'https://x.com/you, https://github.com/you' });
    const code = el('input', { name: 'code', value: savedCode(), placeholder: 'Optional', autocapitalize: 'characters', spellcheck: 'false' });
    const pub = el('input', { type: 'checkbox', checked: true });
    const btn = el('button', { class: 'go big', type: 'submit' }, icon('mark'), ticket ? 'Create my account' : 'Finish setup');
    const f = el('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; btn.disabled = true;
      try {
        const body = { building: building.value, public: pub.checked,
          links: links.value.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean).map((s) => /^https?:\/\//.test(s) ? s : 'https://' + s), code: code.value.trim() || undefined };
        if (ticket) { body.google = ticket; body.handle = handle.value.trim().replace(/^@/, '').toLowerCase(); } else body.token = S.me.token;
        const r = await call('/v1/web/access/join', body);
        if (r.token) save({ token: r.token, handle: r.handle });
        keepCode(''); S.prof = r.profile; if (r.code_error) S.msg = r.code_error; history.replaceState(null, '', location.pathname); render();
        if (payNow()) return;
        creditsNow();
        if (await renewNow()) return;
        if (afterNext()) return;
      } catch (x) { err.textContent = x.message; btn.disabled = false; }
    } },
    handle ? el('label', {}, 'Your handle', el('span', { text: 'Your address: logicpacks.io/@handle' }), el('div', { class: 'pre' }, el('b', { text: '@' }), handle)) : null,
    el('label', {}, 'What will you build?', el('span', { text: 'Optional' }), building),
    el('label', {}, 'Links', el('span', { text: 'Optional: socials, GitHub, your site' }), links),
    el('label', {}, 'Credits or invite code', code),
    el('label', { class: 'chk' }, pub, 'Show what I am building on my share card'),
    err, el('div', {}, btn));
    $app.append(el('section', { class: 'a-hero' }, el('p', { class: 'a-k', text: ticket ? 'new account' : 'one step left' }), el('h1', { class: 'a-big', text: ticket ? 'Almost in.' : 'Finish setup.' }),
      S.msg ? el('p', { class: 'a-note', role: 'status', text: S.msg }) : null,
      // `lp space web` for an account with no space page opens /access?from=space (registry webspaces.py session): say where packs are
      // instead of a bare setup form (r2-packs-space-web-opens-finish-setup)
      !ticket && fromSpace() ? el('p', { class: 'a-note', text: 'Spaces on the web are not open for your account yet. Your packs stay in lp on your computer, as before. This page is your account: finish setup to get a workspace, API keys and grants.' }) : null),
      el('section', { class: 'sheet' }, f));
  }

  function credit(name, key, c, extra) {
    const pend = (c.pending || []).length;
    const asks = (c.history || []).filter((h) => h.kind !== 'grant' && h.status !== 'approved');   // grants are in "Your grants"
    const v = c.balance != null ? c.balance : c.granted;
    const asked = key === 'ai' && c.have;
    return el('div', { class: 'acard' },
      el('h2', { text: name }),
      el('p', { class: 'v' }, num(c.unit === 'usd' ? cc(v) : v || 0), el('small', { text: c.unit === 'usd' ? 'credits' : c.unit || '' })),
      c.balance != null ? el('p', { text: num(c.unit === 'usd' ? cc(c.granted) : c.granted) + ' granted in total' }) : null,
      extra || null,
      el('div', { class: 'act' },
        pend ? el('span', { class: 'tag wait', text: 'Request waiting' }) : asked ? null : el('button', { class: 'btn', type: 'button', text: v ? 'Ask for more' : 'Request', onclick: () => ask(key, name, c.offer) })),
      asks.length ? el('ul', { class: 'hist' }, asks.slice(0, 5).map((h) => el('li', {}, el('span', {}, day(h.ts) + ' ', h.url ? el('a', { href: h.url, text: 'asked' }) : h.kind === 'request' ? 'asked' : h.name || h.kind), el('span', { text: (h.amount != null ? num(h.amount) + (key === 'ai' ? ' tokens ' : ' ') : '') + (h.status || '') })))) : null);
  }

  function ask(type, name, offer) {
    const d = el('dialog');
    const reason = el('textarea', { required: true, placeholder: 'What will you use it for?', style: 'width:100%;min-height:90px' });
    const amt = el('input', { type: 'number', min: '0', step: 'any', placeholder: type === 'creative' ? 'Credits, e.g. 500' : type === 'email' ? 'New daily limit, e.g. 300' : 'Amount (optional)', style: 'width:100%' });
    const mail = el('input', { type: 'email', maxlength: '200', autocomplete: 'email', placeholder: 'you@example.com', style: 'width:100%' });
    const err = el('p', { class: 'err' });
    d.append(el('form', { class: 'form', method: 'dialog', onsubmit: async (e) => {
      e.preventDefault();
      try { await call('/v1/web/access/request', { token: S.me.token, type, reason: reason.value, amount: amt.value ? (type === 'creative' ? Number(amt.value) / 100 : Number(amt.value)) : undefined, email: mail.value.trim() || undefined }); d.close(); d.remove(); S.msg = 'Sent. A person on our team looks at it, usually within a day.'; load(); }
      catch (x) { err.textContent = x.message; }
    } }, el('h2', { text: type === 'unblock' ? 'Tell us what happened' : type === 'ai' ? 'Ask for AI credits' : 'Ask for ' + name.toLowerCase(), style: 'margin:0' }),
    type === 'ai' ? el('p', { text: 'An approved request gives ' + (offer || 'AI credits') + ' for your managed key, OpenCode and your apps.' }) : type === 'unblock' ? null : el('label', {}, 'How much', amt),
    el('label', {}, 'Why', reason), S.prof && S.prof.grant_mail ? el('label', {}, 'Email (optional). Leave an email and we can reply to you.', mail) : null, err,
    el('div', { class: 'act', style: 'display:flex;gap:10px' }, el('button', { class: 'btn solid', type: 'submit', text: 'Send' }), el('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => { d.close(); d.remove(); } }))));
    document.body.append(d); d.showModal(); reason.focus();
  }

  // ------------------------------------------------------------------ the Free plan (invite only), the waitlist, creative -> coding
  const planCall = (b) => call('/v1/web/access/plan', Object.assign({ token: S.me.token }, b));
  const computeLeft = (p) => { const c = (p.credits || {}).compute || {}; return Number(c.balance != null ? c.balance : c.granted) || 0; };
  function planCard(p) {
    const pl = p.plan || {}, it = pl.items || {};
    const grant = el('button', { class: 'btn', type: 'button', text: 'Request a grant', onclick: () => ask('ai', 'AI credits', ((p.credits || {}).ai || {}).offer) });
    const pd = p.paid;
    if (pd && ['active', 'canceling', 'past_due'].includes(pd.state)) return paidCard(pd, grant);
    // invite-only launch (Waleed 2026-12-24): without a founder code, "Have an invite code?" and pay as you go is the way up
    const gated = !!(pd && pd.invite_only && !pd.invited), pg = (p.payg || {}).on;
    const toCredits = () => { const c = document.getElementById('credits'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); const i = c.querySelector('input, button'); if (i) i.focus(); } };
    const pro = pd && pd.on ? (gated
      ? el('span', { style: 'display:contents' }, pg ? el('button', { class: 'btn solid', type: 'button', text: 'Add credits (pay as you go)', onclick: toCredits }) : null,
        el('button', { class: 'btn', type: 'button', text: 'Have an invite code?', onclick: () => payDlg(pd) }))
      : el('button', { class: 'btn' + (pl.state === 'active' || pl.pool ? '' : ' solid'), type: 'button', text: 'Upgrade for $1', onclick: () => payDlg(pd) }))
      : el('button', { class: 'btn', type: 'button', disabled: true, text: 'Pro: coming soon' });
    if (pl.state === 'active' || pl.pool) return poolCard(pl, grant, pro);
    if (pl.state === 'pending') return el('div', { class: 'acard' }, el('h2', { text: 'Your plan' }), el('p', { class: 'v', text: 'Free plan' }), el('p', { text: pl.text || '' }));
    // Plans (Waleed 2026-12-23): Free = compute only; AI (coding, images & video) is on the $1 plan
    return el('div', { class: 'acard' }, el('h2', { text: 'Your plan' }), el('p', { class: 'v', text: 'Free · compute only' }),
      pd && pd.text ? el('p', {}, el('span', { class: 'tag wait', text: pd.text })) : null,
      el('p', { text: 'Workspaces, terminal, editor and deploys.' + (computeLeft(p) > 0 ? '' : ' No workspace time on your account? Use an invite code or add credits.') }),
      el('p', { text: gated ? 'AI: use your own key' + (pg ? ', or add credits (pay as you go)' : '') + '. The $1 plan is invite only (founder code) during launch.'
        : 'AI is on the $1 plan: coding AI, images & video in Creative Studio, and more.' }),
      codeField({ light: true }),
      el('div', { class: 'act', style: 'display:flex;gap:10px;flex-wrap:wrap' }, pro, grant));
  }
  // ------------------------------------------------------------------ the $1 plan (registry/paidplan.py; card fee on top)
  const payCall = (b) => call('/v1/web/access/pay', Object.assign({ token: S.me.token }, b));
  const money = (v) => '$' + String(v).replace(/\.00$/, '');
  const longDay = (t) => t ? new Date(t * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const payItems = (it) => it.pool && it.pool.text ? it.pool.text.replace(/^Your \$1 month: /, '').replace(/\.$/, '') : num(it.ai_tokens) + ' coding tokens (up to ' + num(it.ai_day_tokens) + ' a day) · ' + num(it.creative_credits) + ' creative credits (up to ' + num(it.creative_day_credits) + ' a day) · free daily compute';
  function payDlg(pd) {
    if (pd.invite_only && !pd.invited) return inviteDlg(pd);
    const pr = pd.price || {}, it = pd.items || {};
    const d = el('dialog', { class: 'paydlg' }), err = el('p', { class: 'err' });
    const go = el('button', { class: 'btn solid', type: 'submit', text: 'Pay ' + money(pr.total) + '' });
    const row = (a, b, cls) => el('div', { class: 'prow' + (cls ? ' ' + cls : '') }, el('span', { text: a }), el('b', { text: b }));
    d.append(el('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; go.disabled = true; go.textContent = 'Opening checkout…';
      try { const r = await payCall({ action: 'checkout' }); location.href = r.url; }
      catch (x) { err.textContent = x.message; go.disabled = false; go.textContent = 'Pay ' + money(pr.total) + ''; }
    } }, el('p', { class: 'plabel', text: pr.label || 'Launch price' }),
    el('h2', { style: 'margin:0' }, pr.reference ? el('s', { class: 'k-dim', text: money(pr.reference) + ' ' }) : null, '$1 plan'),
    el('p', { text: 'Every month: ' + payItems(it) + '.' }),
    el('div', { class: 'prows' }, row('$1 plan, monthly', money(pr.price)), row('Card fee', money(pr.fee)), row('Total each month', money(pr.total), 'tot')),
    el('p', { class: 'k-dim', text: 'Renews each month until you cancel here. What is left of the month does not carry over. You pay on a secure card page next.' }), err,
    el('div', { class: 'act', style: 'display:flex;gap:10px;flex-wrap:wrap' }, go, el('button', { class: 'btn', type: 'button', text: 'Not now', onclick: () => { d.close(); d.remove(); } }))));
    document.body.append(d); d.showModal();
  }
  // the $1 plan is invite-only during launch: a founder code first (registry pay {action: code}), then the usual checkout box
  function inviteDlg(pd) {
    const d = el('dialog', { class: 'paydlg' }), err = el('p', { class: 'err', role: 'alert' });
    const inp = el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'Invite code', 'aria-label': 'Invite code', required: true });
    const go = el('button', { class: 'btn solid', type: 'submit', text: 'Use code' });
    const shut = () => { d.close(); d.remove(); };
    d.append(el('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; go.disabled = true;
      try { const r = await payCall({ action: 'code', code: inp.value }); S.prof.paid = r; shut(); payDlg(r); }
      catch (x) { err.textContent = x.message; go.disabled = false; }
    } }, el('h2', { style: 'margin:0' }, '$1 plan · invite only'),
    el('p', { text: 'The $1 plan is invite-only during launch. Have a founder code? Enter it here.' }), inp, err,
    el('div', { class: 'act', style: 'display:flex;gap:10px;flex-wrap:wrap' }, go, el('button', { class: 'btn', type: 'button', text: 'Not now', onclick: shut }))));
    document.body.append(d); d.showModal(); inp.focus();
  }
  function paidCard(pd, grant) {
    const it = pd.items || {}, end = longDay(pd.period_end);
    const status = pd.state === 'past_due' && pd.cancel_at_period_end ? 'The renewal payment did not go through, and you cancelled. Your plan ends on ' + end + '.' : pd.state === 'canceling' ? 'Ends on ' + end + '. It will not renew.' : pd.state === 'past_due' ? 'The renewal payment did not go through. Your plan runs until ' + end + '; the card is tried again. If your card changed or ran out, check it with your bank or write to support; nothing is lost until ' + end + '.' : 'Renews on ' + end + ' for ' + money((pd.price || {}).total) + '.';
    const ch = async (e, action) => { e.target.disabled = true; try { const r = await payCall({ action }); S.prof.paid = r; S.msg = action === 'cancel' ? 'Done: your $1 plan ends on ' + end + '.' : r.state === 'past_due' ? 'Done: your plan will renew once the card payment goes through.' : 'Done: your $1 plan renews again.'; render(); } catch (x) { S.msg = x.message; render(); } };
    const rec = (pd.receipts || []).map((r) => el('li', {}, el('span', { text: longDay(r.ts) }), el('span', { text: money(r.total) + (r.refunded ? ' · refunded' : '') }),
      el('button', { class: 'quiet', type: 'button', text: 'Receipt', onclick: async (e) => { e.target.disabled = true; try { const x = await payCall({ action: 'receipt', id: r.id }); window.open(x.url, '_blank', 'noopener'); } catch (y) { S.msg = y.message; render(); } e.target.disabled = false; } })));
    return el('div', { class: 'acard paid' }, el('h2', { text: 'Your plan' }), el('p', { class: 'v', text: '$1 plan' }),
      el('p', {}, el('span', { class: 'tag ' + (pd.state === 'active' ? 'ok' : 'wait'), text: status })),
      pd.text ? el('p', {}, el('span', { class: 'tag wait', text: pd.text })) : null,
      el('p', { text: 'Every month: ' + payItems(it) + '.' }),
      pd.market && pd.market.left ? el('p', { class: 'a-k', text: 'AI left this month: ' + pd.market.left }) : null,
      rec.length ? el('div', {}, el('p', { class: 'a-k', text: 'Receipts' }), el('ul', { class: 'receipts' }, rec)) : null,
      el('div', { class: 'act', style: 'display:flex;gap:10px;flex-wrap:wrap' },
        pd.cancel_at_period_end ? el('button', { class: 'btn', type: 'button', text: 'Keep my plan', onclick: (e) => ch(e, 'resume') })
          : el('button', { class: 'btn', type: 'button', text: 'Cancel plan', onclick: (e) => { if (confirm('Cancel your $1 plan? It stays on until ' + end + ', then it ends.')) ch(e, 'cancel'); } }),
        grant));
  }
  // The plan's pool: four buckets, moved with Rebalance (the server works in "units"; never shown as money)
  const POOL_KEYS = ['coding', 'creative', 'gpu', 'compute'];
  function poolAbout(k, n, ab) {
    ab = ab || {};
    if (k === 'coding') { const d = n / (ab.tokens_per_day || 150000); return n <= 0 ? 'nothing here now' : d < 1 ? 'about part of a day of coding' : '≈ ' + num(Math.round(d)) + (Math.round(d) === 1 ? ' day' : ' days') + ' of coding'; }
    if (k === 'creative') { const i = Math.floor(n / (ab.credits_per_image || 5)), v = Math.floor(n / (ab.credits_per_video || 34)); return n <= 0 ? 'nothing here now' : '≈ ' + num(i) + ' images or ' + num(v) + ' short videos'; }
    if (k === 'gpu') { const h = n / (ab.gpu_credits_per_hour || 50); return n <= 0 ? 'nothing here now' : h < 1 ? '≈ ' + Math.max(1, Math.round(h * 60)) + ' min on an ' + (ab.gpu_name || 'RTX 4090') : '≈ ' + (h < 10 ? h.toFixed(1).replace(/\.0$/, '') : num(Math.round(h))) + ' h on an ' + (ab.gpu_name || 'RTX 4090'); }
    return n <= 0 ? 'nothing here now' : '≈ ' + num(Math.floor(n)) + (Math.floor(n) === 1 ? ' hour' : ' hours') + ' of a workspace';
  }
  const poolNative = (b, units) => b.key === 'coding' ? Math.round(units * b.per_unit / 1000) * 1000 : Math.floor(units * b.per_unit + 1e-6);
  const poolUnit = (b) => b.key === 'coding' ? 'tokens' : b.key === 'creative' ? 'credits' : b.key === 'gpu' ? 'GPU credits' : 'credits (hours)';
  function poolCard(pl, grant, pro) {
    const box = el('div', { class: 'acard pool' }, el('h2', { text: pl.state === 'active' ? 'Your plan' : 'Your credits' }),
      el('p', { class: 'v', text: pl.state === 'active' ? 'Free plan' : 'Credits from LogicPacks' }),
      el('div', { class: 'pbars' }, POOL_KEYS.map((k) => el('div', { class: 'pbar skel' }, el('b', { text: { coding: 'Coding', creative: 'Images & video', gpu: 'GPU', compute: 'Workspaces' }[k] }), el('i', {}, el('span', {})), el('em', { text: '…' })))));
    const foot = el('div', { class: 'pfoot' }, el('span', { text: 'Need more? ' }), grant, pro);
    box.append(foot);
    planCall({ action: 'pool' }).then((v) => {
      S.pool = v;
      const bars = el('div', { class: 'pbars' }, v.buckets.map((b) => el('div', { class: 'pbar' }, el('b', { text: b.name }),
        el('i', {}, el('span', { style: 'width:' + (v.total_units ? Math.round(100 * b.units / v.total_units) : 0) + '%' })),
        el('strong', { text: num(b.left) }), el('small', { text: ' ' + poolUnit(b) + ' left' }), el('em', { text: poolAbout(b.key, b.left, v.about) }))));
      box.querySelector('.pbars').replaceWith(bars);
      if (v.total_units > 0) bars.after(el('div', { class: 'act' }, el('button', { class: 'btn solid', type: 'button', text: 'Rebalance', onclick: () => rebalanceDlg(v) }),
        el('span', { class: 'k-dim', text: 'Move what you have not used between coding, images & video, GPU and workspaces.' })));
    }).catch((x) => { const q = box.querySelector('.pbars'); if (q) q.replaceWith(el('p', { class: 'err', text: x.message })); });
    return box;
  }
  function rebalanceDlg(v) {
    const T = v.total_units, B = v.buckets, val = {};
    B.forEach((b) => { val[b.key] = b.units; });
    const d = el('dialog', { class: 'rebal' }), err = el('p', { class: 'err' });
    const rows = {};
    const paint = () => B.forEach((b) => { const r = rows[b.key]; r.inp.value = String(val[b.key]);
      const n = poolNative(b, val[b.key]); r.now.textContent = num(b.left) + ' → ' + num(n); r.ab.textContent = poolAbout(b.key, n, v.about);
      r.inp.style.setProperty('--p', (T ? 100 * val[b.key] / T : 0) + '%'); });
    const setOne = (k, x) => {   // the others share what is left, keeping their proportions
      x = Math.max(0, Math.min(T, Math.round(x)));
      const others = POOL_KEYS.filter((o) => o !== k), sum = others.reduce((a, o) => a + val[o], 0), rest = T - x;
      let given = 0;
      others.forEach((o, i) => { const y = i === others.length - 1 ? rest - given : Math.round(sum ? rest * val[o] / sum : rest / others.length); val[o] = Math.max(0, y); given += val[o]; });
      val[k] = T - others.reduce((a, o) => a + val[o], 0);
      paint();
    };
    const preset = (sp) => { let g = 0; POOL_KEYS.forEach((k, i) => { val[k] = i === 3 ? T - g : Math.round(T * (sp[k] || 0)); g += val[k]; }); paint(); };
    const list = el('div', { class: 'rrows' }, B.map((b) => {
      const inp = el('input', { type: 'range', min: '0', max: String(T), step: '1', 'aria-label': b.name, oninput: (e) => setOne(b.key, Number(e.target.value)) });
      if (!b.reachable) inp.disabled = true;
      rows[b.key] = { inp, now: el('span', { class: 'rnum' }), ab: el('small', {}) };
      return el('div', { class: 'rrow' }, el('div', { class: 'rtop' }, el('b', { text: b.name }), rows[b.key].now), inp, rows[b.key].ab);
    }));
    const ps = el('div', { class: 'rpre' }, [['Even split', { coding: .25, creative: .25, gpu: .25, compute: .25 }], ['All to coding', { coding: 1 }], ['All to images', { creative: 1 }],
      ['All to GPU', { gpu: 1 }], ['All to workspaces', { compute: 1 }]].map(([t, sp]) => el('button', { class: 'btn', type: 'button', text: t, onclick: () => preset(sp) })));
    const go = el('button', { class: 'btn solid', type: 'submit', text: 'Confirm' });
    d.append(el('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = ''; go.disabled = true;
      try { await planCall({ action: 'rebalance', split: val }); d.close(); d.remove(); S.msg = 'Done: your plan is rebalanced.'; load(); }
      catch (x) { err.textContent = x.message; go.disabled = false; }
    } }, el('h2', { text: 'Rebalance', style: 'margin:0' }), el('p', { text: 'Only what you have not used moves. Daily limits stay as they are.' }), ps, list, err,
    el('div', { class: 'act', style: 'display:flex;gap:10px' }, go, el('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => { d.close(); d.remove(); } }))));
    document.body.append(d); paint(); d.showModal();
  }
  function convertDlg(cv) {
    const d = el('dialog'), err = el('p', { class: 'err' });
    const n = el('input', { type: 'number', min: '1', max: String(cv.left), step: '1', value: String(cv.left), style: 'width:100%' });
    const say = el('p', { class: 'v', style: 'font-size:22px' });
    const upd = () => { const k = Math.max(0, Math.min(cv.left, Math.floor(Number(n.value) || 0))); say.textContent = num(k) + ' creative credits → ' + num(k * cv.tokens_per_credit) + ' AI tokens'; };
    n.oninput = upd; upd();
    d.append(el('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault(); err.textContent = '';
      try { const r = await planCall({ action: 'convert', credits: Math.floor(Number(n.value)) }); d.close(); d.remove(); S.msg = 'Done: ' + num(r.credits) + ' creative credits became ' + num(r.tokens) + ' AI tokens for coding.'; load(); }
      catch (x) { err.textContent = x.message; }
    } }, el('h2', { text: 'Use my creative credits for coding instead', style: 'margin:0' }),
    el('p', { text: 'One way: credits you move become AI tokens for coding and cannot come back. You have ' + num(cv.left) + ' creative credits.' }),
    el('label', {}, 'Creative credits to move', n), say, err,
    el('div', { class: 'act', style: 'display:flex;gap:10px' }, el('button', { class: 'btn solid', type: 'submit', text: 'Move them' }), el('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => { d.close(); d.remove(); } }))));
    document.body.append(d); d.showModal();
  }

  // ------------------------------------------------------------------ pay as you go (registry/payg.py): dollars of credits, card fee on top, never expire
  // Free and $1 plan accounts alike. Shown only when /me carries payg.on. The price list is asked for only when "What a call costs" opens.
  const usd = (v) => (Number(v) < 0 ? '-$' : '$') + Math.abs(Number(v) || 0).toFixed(2);
  const listPrice = (v) => { const n = Number(v), t = String(+n.toPrecision(6)); return '$' + ((t.split('.')[1] || '').length < 2 ? n.toFixed(2) : t); };   // $0.30, $0.105, $0.0336
  const about = (v) => num(+Number(v).toPrecision(2));   // "about 4,000,000 tokens": no false precision
  async function paygGo(amount, btn, err) {
    err.textContent = ''; const kids = [...btn.childNodes]; btn.disabled = true; btn.textContent = 'Opening checkout…';
    try {
      const r = await payCall({ action: 'payg_checkout', amount });
      if (!/^https:\/\//.test(r.url || '')) throw new Error('Checkout did not open. Nothing was charged. Try again in a minute.');
      location.href = r.url;   // the card page, in this tab (as the $1 plan does); it sends people back to /access/?credits=done
    } catch (x) {
      if (x.status === 404) { S.prof.payg = { on: false }; S.msg = x.message; render(); return; }   // switched off: no box
      err.textContent = x.message; btn.disabled = false; btn.replaceChildren(...kids);
    }
  }
  function paygPrices(box, pr) {
    const row = (...c) => el('tr', {}, c.map((t) => el('td', { text: t })));
    const chat = (pr.chat || []).map((r) => row(r.label, 'about ' + about(r.tokens_per_usd) + ' tokens per $1',
      listPrice(r.in_per_m) + ' in · ' + listPrice(r.out_per_m) + ' out per 1M tokens' + (r.note ? ' · ' + r.note : '') +
      (r.until && r.next ? ' · from ' + r.next.from + ': ' + listPrice(r.next.in_per_m) + ' / ' + listPrice(r.next.out_per_m) : r.until ? ' · until ' + r.until : '')));
    const media = (pr.media || []).map((r) => {
      const t = Object.entries(r.tiers || {}), unit = r.unit || 'image';
      return row(r.label, (t.length > 1 ? 'up to about ' : 'about ') + about(r.per_usd) + ' ' + unit + 's per $1',
        t.map(([k, v]) => (k === '*' ? '' : k + ' ') + listPrice(v)).join(' · ') + ' per ' + unit);
    });
    box.replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, ['Model', 'For $1', 'List price'].map((t) => el('th', { text: t })))), el('tbody', {}, chat, media)),
      pr.gpu ? el('p', { class: 'k-dim' }, 'GPUs: ', el('a', { href: '/gpu', text: pr.gpu }), '.') : null);
  }
  function paygCard(pg) {
    const err = el('p', { class: 'err', role: 'alert' }), quote = el('p', { class: 'k-dim pq', 'aria-live': 'polite' });
    const left = pg.left_usd != null ? pg.left_usd : pg.balance_usd;
    const lo = pg.min || 5, hi = pg.max || 500;
    const amt = el('input', { type: 'number', inputmode: 'decimal', min: String(lo), max: String(hi), step: '0.01', placeholder: lo + ' to ' + hi, 'aria-label': 'Other amount in dollars' });
    let qt = 0, qn = 0;
    amt.addEventListener('input', () => {   // the server's own total for the typed amount, a moment after typing stops
      clearTimeout(qt); const v = Number(amt.value), n = ++qn; quote.textContent = '';
      if (!amt.value) return;
      if (!(v >= lo && v <= hi)) { quote.textContent = 'Add from $' + lo + ' to $' + hi + '.'; return; }
      qt = setTimeout(async () => {
        try { const q = await payCall({ action: 'payg_quote', amount: v }); if (n === qn) quote.textContent = usd(q.credits) + ' credits + ' + usd(q.fee) + ' card fee = ' + usd(q.total); }
        catch (x) { if (n === qn) quote.textContent = x.message; }
      }, 250);
    });
    const add = el('button', { class: 'btn solid', type: 'submit', text: 'Add' });
    const costs = el('div', { class: 'k-dim', text: 'Loading…' });
    const hist = (pg.history || []).slice(0, 20);
    const what = { credit: 'Added', claw: 'Taken back', charge: 'Call', resolved: 'Settled', refund: 'Refund' };
    return el('div', { class: 'acard payg', id: 'credits' },
      el('h2', { text: 'Add credits' }),
      el('p', { class: 'k-dim', text: 'Pay as you go, on any plan: AI, images, video, GPUs and extra workspace hours (20 hours per $1), at the model makers\' public prices.' }),
      S.paygNote ? el('p', { class: 'tag ok pnote', role: 'status', text: S.paygNote }) : null,
      pg.balance_unknown || left == null ? el('p', { class: 'v', text: '–' }) : el('p', { class: 'v' }, usd(left), el('small', { text: pg.negative ? 'credits' : 'credits left · never expire' })),
      pg.negative ? el('p', { class: 'pneg', text: 'Below zero because a payment was refunded or disputed. Add credits to use it again.' }) : null,
      pg.order ? el('p', { text: pg.order }) : null,
      (pg.pending || []).map((x) => el('p', {}, el('span', { class: 'tag wait', text: usd(x.credits) + (x.state === 'review' ? ': payment being checked' : ': on the way') }))),
      el('div', { class: 'act pgo' }, (pg.presets || []).map((x) => el('button', { class: 'btn', type: 'button', onclick: (e) => paygGo(x.amount, e.currentTarget, err) },
        'Add ' + money(x.amount), el('small', { text: usd(x.total) + ' with card fee' })))),
      el('form', { class: 'pcustom', onsubmit: (e) => { e.preventDefault(); if (amt.reportValidity()) paygGo(Number(amt.value), add, err); } },
        el('label', {}, el('b', { text: '$' }), amt), add),
      quote,
      pg.new_account_text ? el('p', { class: 'k-dim', text: pg.new_account_text + (pg.new_account_room != null ? ' You can add ' + usd(pg.new_account_room) + ' more today.' : '') }) : null,
      err,
      el('details', { class: 'pmore', ontoggle: (e) => {
        if (!e.target.open || costs.dataset.done) return;
        costs.dataset.done = '1';
        (S.paygPrices ? Promise.resolve(S.paygPrices) : payCall({ action: 'payg' }).then((r) => (S.paygPrices = r.prices || {})))
          .then((pr) => paygPrices(costs, pr)).catch((x) => { costs.textContent = x.message; delete costs.dataset.done; });
      } }, el('summary', { text: 'What a call costs' }), costs),
      hist.length ? el('details', { class: 'pmore' }, el('summary', { text: 'History' }),
        pg.day_max_usd ? el('p', { class: 'k-dim', text: 'Used today: ' + usd(pg.today_usd) + ' of ' + usd(pg.day_max_usd) + ' a day.' }) : null,
        el('ul', { class: 'hist' }, hist.map((h) => el('li', {}, el('span', { text: day(h.ts) + ' ' + (h.kind === 'charge' && h.model ? h.model : what[h.kind] || h.kind) + (h.status && h.status !== 'ok' && h.status !== 'applied' ? ' · ' + h.status : '') }),
          el('span', { text: (h.usd > 0 ? '+' : '') + usd(h.usd) }))))) : null);
  }
  // ?credits=1 (kept through sign-in) or back from the card page: the box in view, once
  function creditsNow() {
    if (!(S.wantCredits || wantsCredits()) || !S.prof || !S.prof.onboarded) return false;
    S.wantCredits = false; try { sessionStorage.removeItem('lp-access-credits'); } catch { /* */ }
    if (!(S.prof.payg && S.prof.payg.on)) { S.msg = 'Pay as you go is not open yet.'; render(); return false; }
    if (S.tab !== 'grants') { S.tab = 'grants'; render(); }
    const b = document.getElementById('credits'); if (!b) return false;
    b.scrollIntoView({ block: 'start' }); const f = b.querySelector('.pgo button'); if (f) f.focus({ preventScroll: true });
    return true;
  }
  async function pollCredits() {   // back from the card page: the webhook may take a moment; ask a few times until the balance moves
    if (!S.me || !S.prof || S.creditsBack > 8) { S.creditsBack = 0; return; }
    S.creditsBack++;
    try {
      const r = await payCall({ action: 'payg' });
      if (r.prices) S.paygPrices = r.prices;
      const moved = r.balance_usd != null && r.balance_usd !== S.creditsFrom;
      const pend = JSON.stringify(r.pending || []) !== JSON.stringify((S.prof.payg || {}).pending || []);
      if (moved || pend) S.prof.payg = Object.assign({}, S.prof.payg, r);
      if (moved) { S.creditsBack = 0; S.paygNote = 'Credits added: ' + usd(r.left_usd != null ? r.left_usd : r.balance_usd) + ' credits left.'; render(); return; }
      if (pend) render();
    } catch { /* the next try */ }
    setTimeout(pollCredits, 4000);
  }

  function viewProfile() {
    const p = S.prof;
    $app.textContent = '';
    const share = location.origin + '/a/' + p.support_id;
    const text = `I'm building on LogicPacks. My supportID: ${p.support_id}`;
    const rv = p.tier === 'guest' ? p.review : null;   // a flag holds this sign-up for a person
    const hero = el('section', { class: 'a-hero' + (p.tier === 'guest' ? '' : ' slim') },
      el('p', { class: 'a-k', text: p.tier === 'access' ? 'full access · supportID' : p.tier === 'signed' ? 'signed in · supportID' : rv ? 'in review · supportID' : 'one step left · supportID' }),
      el('h1', { class: 'a-big sid', text: p.support_id }),
      el('p', { class: 'a-lede', text: rv ? rv.text : p.tier === 'guest' ? 'Finish setup and your workspace is ready.' : 'Share it: founders and the team can find you by this ID.' }),
      el('div', { class: 'share' },
        (p.tier !== 'guest' || rv) && p.state === 'active' ? el('button', { class: 'go', type: 'button', text: 'Open my workspace', onclick: openMachine }) : null,
        el('button', { type: 'button', text: 'Copy link', onclick: (e) => { navigator.clipboard.writeText(share); e.target.textContent = 'Copied'; } }),
        el('a', { href: 'https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(share), target: '_blank', rel: 'noopener', text: 'Post on X' }),
        el('a', { href: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(share), target: '_blank', rel: 'noopener', text: 'LinkedIn' })),
      S.msg ? el('p', { class: 'a-note', role: 'status', text: S.msg }) : null,
      // the spam hint only while a reply by email can come (a request still open); before, every profile showed it with no email sent
      p.mail && (p.requests || []).some((r) => r.status === 'pending') ? el('p', { class: 'a-k', text: 'Check spam if our email doesn\'t arrive.' }) : null);
    const sheet = el('section', { class: 'sheet' });
    if (p.state !== 'active') {
      const unb = (p.requests || []).find((r) => r.type === 'unblock' && r.status === 'pending');
      sheet.append(el('div', { class: 'blocked' }, el('h2', { text: p.state === 'banned' ? 'Your workspaces are paused' : 'Your workspaces are slowed down' }),
        el('p', { text: p.state_reason || 'We saw something unusual on your account.' }), el('p', { text: 'Why so? Tell us and we will look at it.' }),
        unb ? el('span', { class: 'tag wait', text: 'We are looking at your answer' }) : el('button', { class: 'btn solid', type: 'button', text: 'Answer', onclick: () => ask('unblock', 'unblock') })));
    }
    const tierReq = (p.requests || []).find((r) => r.type === 'tier' && r.status === 'pending');
    const cards = el('div', { class: 'grid' });
    cards.append(planCard(p));
    if (p.payg && p.payg.on) cards.append(paygCard(p.payg));
    // tier + machine
    const m = p.machine || {};
    cards.append(el('div', { class: 'acard' }, el('h2', { text: 'Your access' }),
      el('p', { class: 'v', text: p.tier === 'access' ? 'Full' : p.tier === 'signed' ? 'Weekly workspace' : rv ? 'In review' : 'Finish setup' }),
      p.tier === 'signed' && m.until ? el('p', { text: 'Your workspace is kept until ' + new Date(m.until * 1000).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) + '. Renew it in the last 3 days.' }) : null,
      p.tier === 'access' ? el('p', { text: 'More workspace time every day, compute credits and a creative grant.' }) : null,
      rv ? el('p', { text: rv.text }) : tierReq ? el('p', {}, el('span', { class: 'tag wait', text: 'Approving…' })) : null,
      p.tier === 'guest' && !rv && !tierReq ? el('div', { class: 'act' }, el('button', { class: 'btn solid', type: 'button', text: 'Finish setup', onclick: () => viewJoin(null) })) : null,
      el('div', { class: 'act' },
        p.tier === 'signed' ? el('button', { class: 'btn', type: 'button', text: 'Renew', onclick: async () => { try { S.msg = renewed(await call('/v1/web/access/renew', { token: S.me.token })); load(); } catch (x) { S.msg = x.message; render(); } } }) : null)));
    if ((p.plan || {}).state !== 'none') cards.append(el('div', { class: 'acard' }, el('h2', { text: 'Enter a code' }), codeField({ light: true })));   // without the plan, the code box is in the plan card
    const c = p.credits || {};
    cards.append(credit('Compute credits', 'compute', c.compute || {}, el('p', { text: 'Workspaces and apps, after any time your plan includes. 1 credit = 1 hour of a small workspace.' })));
    const cr = c.creative || {};
    cards.append(credit('Creative credits', 'creative', cr, el('div', {},
      cr.notice ? el('p', { style: 'background:#fef3c7;color:#78350f;border-radius:10px;padding:8px 12px', text: cr.notice }) : null,
      cr.media_left != null ? el('p', { text: num(cr.media_left) + ' creative credits left' + (cr.starter && cr.starter.day_credits ? ' · up to ' + num(cr.starter.day_credits) + ' a day' : '') }) : null,
      el('p', { text: 'Credits for AI images and video.' }),
      null)));
    const at = c.ai || {};
    const st = at.starter && at.starter.state !== 'expired' && at.starter.state !== 'revoked' ? at.starter : null;   // the sign-up AI starter
    cards.append(credit('AI credits', 'ai', at, el('div', {},
      at.notice ? el('p', { style: 'background:#fef3c7;color:#78350f;border-radius:10px;padding:8px 12px', text: at.notice }) : null,   // AI budget: new starters in line, or free AI paused for a while
      at.left != null ? el('p', { text: num(at.left) + ' tokens left' + (st && st.day_tokens ? ' · up to ' + num(st.day_tokens) + ' a day' : '') }) : null,
      el('p', { text: st && !at.have ? (st.name + ', for your managed key, OpenCode and your apps.') : at.have || at.left > 0 ? 'For your managed key, OpenCode and your apps.' : 'Ask for ' + (at.offer || 'AI credits') + ' for your managed key, OpenCode and your apps.' }))));
    const gpu = c.gpu || {};
    const em = c.email || {};
    if (em.state && em.state !== 'off') {
      const box = el('div');
      const make = async (rotate) => {
        try {
          const r = await call('/v1/web/access/email', { token: S.me.token, rotate: !!rotate });
          box.textContent = '';
          if (r.api_key) box.append(el('p', { text: r.note }), el('p', { class: 'code-out', style: 'font-family:var(--mono);word-break:break-all', text: r.api_key }));
          else box.append(el('p', { text: r.note || '' }));
          if (!rotate && r.api_key) { const prof = await call('/v1/web/access/me', { token: S.me.token }); S.prof = prof; }
        } catch (x) { box.textContent = x.message || 'Could not reach the mail service.'; }
      };
      const act = em.account
        ? el('div', {}, el('a', { class: 'btn', href: 'https://mail.logicpacks.io/dashboard', target: '_blank', rel: 'noopener', text: 'Open dashboard' }), ' ', el('button', { class: 'btn', type: 'button', text: 'New API key', onclick: () => make(true) }))
        : em.state === 'ready' ? el('button', { class: 'btn solid', type: 'button', text: 'Make my email account', onclick: () => make(false) }) : null;
      cards.append(el('div', { class: 'acard' }, el('h2', { text: 'LogicPacks Email' }),
        el('p', { class: 'v' }, em.account ? num(em.granted) : '–', el('small', { text: 'recipients a day' })),
        el('p', { text: em.state === 'needs access' ? 'Comes with full access: send from your apps with an API key, add your own domain.' : em.account ? 'Send from your apps. Add your own domain on the dashboard.' : 'Send from your apps with an API key. ' + (em.entitled_cap || 50) + ' recipients a day; add your own domain on the dashboard.' }),
        act, box,
        em.account ? el('div', { class: 'act' }, (em.pending || []).length ? el('span', { class: 'tag wait', text: 'Request waiting' }) : el('button', { class: 'btn', type: 'button', text: 'Ask for a higher limit', onclick: () => ask('email', 'email limit') })) : null));
    }
    cards.append(credit('Heavy compute', 'gpu', gpu, el('p', { text: 'Rented GPUs for 3D, rendering and video models.' + (gpu.price && !gpu.price.includes('$') ? ' ' + gpu.price : '') })));
    cards.append(el('div', { class: 'acard' }, el('h2', { text: 'Free domain' }),
      el('p', { class: 'v', text: '.cyou or .shop' }),
      el('p', { text: (c.domain || {}).state === 'coming' ? 'Coming soon. Free for one year; after that you renew it yourself.' : (c.domain || {}).state === 'needs access' ? 'Comes with full access.' : 'Claim it below.' }),
      el('div', { class: 'act' }, el('span', { class: 'tag', text: (c.domain || {}).state === 'coming' ? 'Coming' : (c.domain || {}).state || '' }))));
    // invites: the older full-access code (if any) and friend invites
    const inv = (p.invites || []).filter((x) => x.uses_left);
    const fi = p.friend_invites || {};
    const copy = (code) => (e) => { navigator.clipboard.writeText(location.origin + '/access?code=' + code); e.target.textContent = 'Copied'; };
    if (fi.can_invite || inv.length) {
      const list = (fi.codes || []).slice(0, 12);
      const err = el('p', { class: 'err' });
      cards.append(el('div', { class: 'acard invites' }, el('h2', { text: 'Invite friends' }),
        fi.friend_gets && fi.friend_gets.length ? el('p', { text: 'A friend who signs up with a new account gets ' + fi.friend_gets.join(', ') + '. They can invite friends too.' }) : null,
        inv.map((x) => el('p', { class: 'inv' }, el('code', { text: x.code }), el('span', { class: 'tag ok', text: 'full access' }), el('button', { class: 'btn', type: 'button', text: 'Copy link', onclick: copy(x.code) }))),
        list.length ? el('ul', { class: 'invl' }, list.map((x) => el('li', {}, el('code', { text: x.code }),
          el('span', { class: 'tag' + (x.status === 'used' ? ' ok' : x.status === 'expired' ? ' no' : ''), text: x.status }),
          x.status === 'unused' ? el('button', { class: 'btn', type: 'button', text: 'Copy link', onclick: copy(x.code) }) : null))) : null,
        fi.can_invite ? el('p', { class: 'k-dim', text: fi.active + ' unused of ' + fi.limits.active + ' at once · ' + fi.made + ' of ' + fi.limits.total + ' made · ' + fi.redeemed + ' joined' }) : null,
        fi.can_invite ? el('div', { class: 'act' }, el('button', { class: 'btn solid', type: 'button', text: 'Make an invite', onclick: async () => {
          try { const r = await call('/v1/web/access/invites/new', { token: S.me.token }); S.prof.friend_invites = r.invites; try { await navigator.clipboard.writeText(r.link); S.msg = 'Invite ' + r.code + ' made and its link copied.'; } catch { S.msg = 'Invite ' + r.code + ' made.'; } render(); }
          catch (x) { err.textContent = x.message; }
        } })) : null, err));
    }
    // code field
    
    // google
    if (!p.google) cards.append(el('div', { class: 'acard' }, el('h2', { text: 'Sign in with Google' }), el('p', { text: 'Connect Google so you can also sign in with your Google account, on any device.' }),
      el('div', { class: 'act' }, el('button', { class: 'btn', type: 'button', text: 'Connect Google', onclick: async () => { try { location.href = (await call('/v1/web/google/link', { token: S.me.token })).url; } catch (x) { S.msg = x.message; render(); } } }))));
    if (p.admin) cards.append(el('div', { class: 'acard' }, el('h2', { text: 'Team' }), el('div', { class: 'act' }, el('a', { class: 'btn solid', href: '/access/admin', text: 'Open the queue' }))));
    const gs = p.grants || [];
    if (gs.length) cards.prepend(el('div', { class: 'acard grants' }, el('h2', { text: 'Your grants' }),
      el('ul', {}, gs.map((g) => el('li', {}, el('b', { text: g.name }), el('span', { text: [g.amount == null ? '' : g.unit === 'usd' ? num(cc(g.amount)) + ' credits' : g.unit === 'tokens' ? num(g.amount) + ' tokens' : g.unit === 'recipients/day' ? num(g.amount) + ' recipients a day' : num(g.amount) + ' credits', g.name !== g.for ? g.for : '', g.ready ? '' : 'being set up'].filter(Boolean).join(' · ') }), el('time', { text: day(g.ts) }))))));
    const ctx = { el, call, token: S.me.token, num, day };
    const panes = { grants: ['Grants', cards], keys: ['API keys', el('div', { class: 'k-list' })], ai: ['Ask your AI', el('div', { class: 'k-list' })] };
    // every active account gets the tabs, guests too: the registry makes and takes keys by grant, not by tier, so a guest must be able to list and revoke them
    if (p.state === 'active' && window.LPKeys) {
      const tabs = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Your account' });
      const show = (id) => {
        S.tab = id;
        for (const b of tabs.children) { const on = b.id === 'tab-' + id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
        for (const [k, [, pane]] of Object.entries(panes)) pane.hidden = k !== id;
        if (id === 'keys' && !panes.keys[1].childNodes.length) window.LPKeys.keys(panes.keys[1], ctx);
        if (id === 'ai' && !panes.ai[1].childNodes.length) window.LPKeys.prompts(panes.ai[1], ctx);
      };
      for (const [id, [name, pane]] of Object.entries(panes)) {
        pane.id = 'pane-' + id; pane.setAttribute('role', 'tabpanel'); pane.setAttribute('aria-labelledby', 'tab-' + id);
        tabs.append(el('button', { id: 'tab-' + id, type: 'button', role: 'tab', 'aria-controls': 'pane-' + id, text: name, onclick: () => show(id),
          onkeydown: (e) => { const ids = Object.keys(panes), i = ids.indexOf(id), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i + ids.length - 1 : -1; if (n < 0) return; const t = ids[n % ids.length]; show(t); document.getElementById('tab-' + t).focus(); } }));
      }
      sheet.append(tabs, cards, panes.keys[1], panes.ai[1]); show(S.tab);
    } else sheet.append(cards);
    $app.append(hero, sheet);
    if (tierReq) setTimeout(load, rv ? 60000 : Math.max(2000, ((tierReq.wait_s || 0) + 1) * 1000));
  }

  async function openMachine() {
    let url = MACHINES;
    try { const r = await call('/v1/web/link-code', { token: S.me.token, aud: 'machines' }); url += '?lp=' + encodeURIComponent(r.code); }
    catch (x) { if (x.ended) return; }   // the session ended: this page shows sign-in (call -> ended); else the launcher's own sign-in still works
    location.href = url;
  }

  // /access?renew=1&next=machines (the launcher's "Renew licence (one click)", Waleed 2026-12-28): signed in, or once signed in, the weekly
  // workspace is renewed and the person goes straight back to the launcher, which reopens where they were (its own lpm-back). Without this,
  // next=machines sent a signed-in person back before Renew showed: the launcher's 402 again, a loop. Not renewable (full access, or the
  // registry says no): the page as always, with what it said, and nothing sends them away. Kept 30 minutes through sign-in (sessionStorage).
  // what a renewal answer means: {note} = nothing renewed (the registry says why); else {machine_until} = kept until then (now + 7 days, not 7 more)
  const renewed = (r) => (r && r.note) || ('Renewed. Your workspace is kept until ' + (r && r.machine_until ? new Date(r.machine_until * 1000).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) : '7 days from now') + '.');
  const renewWanted = () => { try { const t = +sessionStorage.getItem('lp-access-renew') || 0; return t && Date.now() - t < 18e5; } catch { return false; } };
  async function renewNow() {
    if (!renewWanted() || !S.me || !S.prof) return false;
    if (S.prof.tier === 'guest') return false;   // setup not finished: that first, the renewal waits (renewNow runs again after it)
    const drop = (k) => { try { sessionStorage.removeItem(k); } catch { /* */ } };
    drop('lp-access-renew');
    if (S.prof.tier !== 'signed' || !(S.prof.machine || {}).renew) {
      drop('lp-access-next');
      S.msg = S.prof.tier === 'access' ? 'Full access has no weekly licence: there is nothing to renew. Your workspaces start as they are.' : 'This account has no weekly workspace to renew.';
      render(); return true;
    }
    S.msg = 'Renewing your weekly workspace…'; render();
    let r;
    try { r = await call('/v1/web/access/renew', { token: S.me.token }); }
    catch (x) { drop('lp-access-next'); S.msg = x.message; render(); return true; }
    drop('lp-access-next');
    // 200 with a note ('You can renew in the last 3 days.') renewed nothing: say that and stay (e2e r2-signin-renew-false-success,
    // r1-signin-renew-false-renewed-message); a real renewal says the date the workspace is kept until
    if (r && r.note) { S.msg = r.note; render(); return true; }
    S.msg = renewed(r) + ' Taking you back to your workspace…'; render();
    openMachine(); return true;
  }

  function afterNext() {
    const n = sessionStorage.getItem('lp-access-next');
    if (n === 'machines' && S.prof && (S.prof.tier !== 'guest' || S.prof.review)) { sessionStorage.removeItem('lp-access-next'); openMachine(); return true; }
    if (n === 'support' && S.me) { sessionStorage.removeItem('lp-access-next'); location.href = '/access/support/'; return true; }   // signed in from the support page: back to it
    if (n === 'device' && S.me) { sessionStorage.removeItem('lp-access-next'); const c = sessionStorage.getItem('lp-device-code') || ''; location.href = '/access/device/' + (c ? '?code=' + encodeURIComponent(c) : ''); return true; }
    if (n === 'confirm' && S.me) { sessionStorage.removeItem('lp-access-next'); const c = sessionStorage.getItem('lp-confirm') || ''; sessionStorage.removeItem('lp-confirm'); location.href = '/access/confirm/' + (c ? '?c=' + encodeURIComponent(c) : ''); return true; }
    if (n === 'gpu' && S.me) { sessionStorage.removeItem('lp-access-next'); const g = sessionStorage.getItem('lp-gpu-grant') || ''; sessionStorage.removeItem('lp-gpu-grant'); if (/^g[gr]_[\w-]{10,40}$/.test(g)) { location.href = (g[1] === 'g' ? '/gpu/status?id=' : '/request?id=') + g; return true; } }
    return false;
  }

  function render() {
    nav();
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('g')) return viewJoin(h.get('g'), h.get('h'));
    if (!S.me) return viewOut();
    if (!S.prof) return S.trouble ? viewTrouble() : viewLoading();   // never an empty page
    if (!(S.prof.onboarded != null ? S.prof.onboarded : S.prof.building)) return viewJoin(null);   // signed in, setup not finished
    return viewProfile();
  }

  function viewLoading() {
    $app.replaceChildren(el('section', { class: 'a-hero' }, el('p', { class: 'a-k', text: 'your account' }), el('h1', { class: 'a-big', text: 'Loading…' }),
      el('p', { class: 'a-lede', text: 'Getting your account.' })));
  }

  function viewTrouble() {   // the profile did not load: say so, a way to try again, and support
    $app.replaceChildren(el('section', { class: 'a-hero' },
      el('p', { class: 'a-k', text: 'your account' }),
      el('h1', { class: 'a-big', text: 'Your account did not load.' }),
      el('p', { class: 'err', role: 'alert', text: String(S.trouble || 'Something went wrong.').replace(/([^.!?])$/, '$1.') + ' You are still signed in.' }),
      el('div', { class: 'a-row' }, el('button', { class: 'go big', type: 'button', text: 'Try again', onclick: () => load() })),
      el('p', { class: 'a-note' }, 'Still stuck? ', el('a', { href: '/access/support/', text: 'Write to support' }), '.')));
  }

  // ?plan=1 (or the plan carried through sign-in): the checkout box, once, when signed in and set up; nothing is charged before the card page
  function payNow() {
    if (!(S.wantPay || wantsPlan()) || !S.prof || !S.prof.paid || !S.prof.onboarded) return false;
    S.wantPay = false; try { sessionStorage.removeItem('lp-access-plan'); } catch { /* */ }
    if (!S.prof.paid.on || ['active', 'canceling', 'past_due'].includes(S.prof.paid.state)) return false;
    payDlg(S.prof.paid); return true;
  }

  async function load() {
    if (!S.me) return render();
    S.prof = null; S.trouble = null; render();   // a line at once, never a blank page
    for (let i = 0; ; i++) {
      try { S.prof = await call('/v1/web/access/me', { token: S.me.token }, 'POST', 12000); break; }
      catch (x) {
        if (x.status === 401) { forget(); S.msg = S.fromLink ? 'That sign-in link was used or has expired. Sign in again.' : 'Your sign-in expired. Sign in again.'; return render(); }
        if (i === 0 && x.status === 0 && !x.slow) { await new Promise((ok) => setTimeout(ok, 800)); continue; }   // a dropped connection: once more
        S.trouble = x.message; return render();
      }
    }
    S.fromLink = false;
    if (S.prof.handle !== S.me.handle) save({ token: S.me.token, handle: S.prof.handle });
    // (no /ai/v1/account/balance call: nothing here showed it, and it logged a 403 on every load for accounts without the AI service)
    if (S.paidBack && S.prof && S.prof.paid) {   // back from the card page: the webhook may take a few seconds
      if (['active', 'canceling'].includes(S.prof.paid.state)) { S.paidBack = 0; S.msg = 'Payment received. Your $1 plan is on.'; }
      else if (S.paidBack++ < 10) { S.msg = 'Thanks. We are confirming your payment…'; setTimeout(load, 3000); }
      else { S.paidBack = 0; S.msg = 'We have not seen a payment yet. If you paid, it shows here within a few minutes and the card page emails you a receipt. If you did not finish paying, nothing was charged.'; }
    }
    if (S.creditsBack === 1 && S.prof && S.prof.payg && S.prof.payg.on) {   // back from the card page with ?credits=done
      S.creditsFrom = S.prof.payg.balance_usd; S.creditsBack = 2; S.paygNote = 'Payment received: your credits show here within a few minutes.'; setTimeout(pollCredits, 4000);
    }
    if (S.prof && S.prof.plan && S.prof.plan.toast) { S.msg = 'You\'re in: Free plan unlocked.'; planCall({ action: 'seen' }).catch(() => {}); }
    if (S.prof && S.prof.onboarded && savedCode() && !S.codeTried) {   // a code from a link (?code= or #code=), used once signed in
      S.codeTried = true;
      try { const r = await call('/v1/web/access/code', { token: S.me.token, code: savedCode() }); S.prof = r.profile; S.msg = r.redeemed.plan ? (r.redeemed.plan === 'pending' ? 'Invite accepted: your Free plan unlocks when your sign-up is approved.' : 'You\'re in: Free plan unlocked.') : r.redeemed.already ? (r.redeemed.note || 'That code was already used on your account.') : 'Code accepted.'; }
      catch (x) { S.msg = x.message; }
      keepCode('');
    }
    render();
    if (!payNow()) creditsNow();
    if (await renewNow()) return;
    if (afterNext()) return;
    let want = null; try { want = sessionStorage.getItem('lp-access-request'); } catch { /* */ }
    if (want && S.prof && S.prof.building && S.prof.state === 'active') {
      try { sessionStorage.removeItem('lp-access-request'); } catch { /* */ }
      const c = (S.prof.credits || {})[want] || {};
      const names = { ai: 'AI credits', creative: 'Creative grant', gpu: 'Heavy compute', compute: 'Compute credits', email: 'email limit' };
      if (names[want] && !(c.pending || []).length && !(want === 'ai' && c.have)) ask(want, names[want], c.offer);
      else if (want === 'ai' && c.have) { S.msg = 'You already have AI credits.'; render(); }
    }
  }

  async function tokenLink(t) {
    const cur = S.me;
    if (!cur || !cur.token || cur.token === t) { S.fromLink = true; return save({ token: t, handle: '' }); }
    const who = async (tok) => { try { return await call('/v1/web/access/me', { token: tok }, 'POST', 12000); } catch (x) { return x.status === 401 ? null : { failed: true }; } };
    const [mine, theirs] = await Promise.all([who(cur.token), who(t)]);
    if (theirs === null) { S.msg = 'That sign-in link was used or has expired. You are still signed in here.'; return; }
    if (mine === null) return save({ token: t, handle: '' });                        // the session here had ended: nothing to keep
    if (!mine.failed && !theirs.failed && mine.handle && mine.handle === theirs.handle) return save({ token: t, handle: theirs.handle });   // your own link
    const a = mine.handle || cur.handle, b = theirs.handle;
    const ok = await new Promise((done) => {
      const d = el('dialog', { class: 'switchdlg', 'aria-labelledby': 'swt' });
      const stay = el('button', { class: 'btn solid', type: 'button', text: 'Stay here', onclick: () => { d.close(); d.remove(); done(false); } });
      d.append(el('h2', { id: 'swt', style: 'margin:0', text: 'Switch accounts?' }),
        el('p', { text: 'This browser is signed in as ' + (a ? '@' + a : 'another LogicPacks account') + '. The link you opened signs in as ' + (b ? '@' + b : 'a different account') + '.' }),
        el('p', { class: 'k-dim', text: 'If someone sent you this link and you did not ask for it, stay here.' }),
        el('div', { class: 'act', style: 'display:flex;gap:10px;flex-wrap:wrap' }, stay,
          el('button', { class: 'btn', type: 'button', text: b ? 'Switch to @' + b : 'Switch accounts', onclick: () => { d.close(); d.remove(); done(true); } })));
      d.addEventListener('cancel', (e) => { e.preventDefault(); d.close(); d.remove(); done(false); });   // Esc = Stay here
      document.body.append(d); d.showModal(); stay.focus();
    });
    if (ok) { save({ token: t, handle: b || '' }); call('/v1/web/logout', { token: cur.token }, 'POST', 5000).catch(() => {}); }
    else S.msg = 'You stayed signed in as ' + (a ? '@' + a : 'before') + '.';
  }

  // Another tab signed out or switched accounts (the session is one localStorage key for every tab): follow it at once instead of
  // acting as the old account (r2-signin-signout-other-tab-stale-signed-in, r4-signin-switch-account-other-tab-stale).
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* */ }
    const tok = s && s.token ? s.token : null;
    if ((S.me && S.me.token) === tok) return;
    document.querySelectorAll('dialog').forEach((d) => { try { d.close(); } catch { /* */ } d.remove(); });
    S.prof = null; S.trouble = null; S.tab = 'grants';
    if (!tok) { S.me = null; S.msg = null; S.note = 'You signed out in another tab.'; return render(); }
    S.me = s; S.msg = 'You switched accounts in another tab.'; load();
  });

  // ------------------------------------------------------------------ start
  const qs = new URLSearchParams(location.search);
  if (['keys', 'ai'].includes(qs.get('tab'))) S.tab = qs.get('tab');
  if (qs.get('code')) keepCode(qs.get('code'));
  if (qs.get('paid')) { S.paidBack = 1; history.replaceState(null, '', location.pathname); }
  if (qs.get('credits') === 'done') { S.creditsBack = 1; S.wantCredits = true; S.tab = 'grants'; history.replaceState(null, '', location.pathname); }
  else if (qs.get('credits')) { S.wantCredits = true; S.tab = 'grants'; try { sessionStorage.setItem('lp-access-credits', '1'); } catch { /* */ } }   // "Add credits" links (gateway refusals): kept through sign-in
  if (qs.get('plan')) { S.wantPay = true; try { sessionStorage.setItem('lp-access-plan', '1'); } catch { /* */ } }   // /pricing "Get the $1 plan": kept through sign-in, the checkout box opens once signed in
  { const hc = new URLSearchParams(location.hash.slice(1)).get('code'); if (hc) { keepCode(hc); history.replaceState(null, '', location.pathname + location.search); } }
  if (qs.get('request')) try { sessionStorage.setItem('lp-access-request', qs.get('request')); } catch { /* */ }
  if (qs.get('next')) try { sessionStorage.setItem('lp-access-next', qs.get('next')); } catch { /* */ }
  if (qs.get('renew') === '1') try { sessionStorage.setItem('lp-access-renew', String(Date.now())); } catch { /* */ }   // renewNow
  // #err= comes from the registry's Google sign-in (registry/access.py google_callback, google/start), but anyone can write a link with
  // their own text in it. Only the registry's own sentences are shown; anything else gets one plain line of ours (no spoofed notices).
  const SIGNIN_ERRS = [
    'Google sign-in was cancelled or took too long. Try again.', 'Google did not answer. Try again.', 'Google did not say who you are. Try again.',
    'This account was removed.', 'This email already has another LogicPacks account.', 'This email already has a LogicPacks account: sign in instead.',
    'Your email is not verified. Verify it with Google, or sign in with an email code.', 'Please use a lasting email address, not a throwaway one.',
    'Google sign-in opens very soon. Have a space already? Sign in with your passkey.',
  ];
  const signinErr = (t) => SIGNIN_ERRS.includes(t) || /^That Google account already signs in as @[a-z][a-z0-9_]{2,29}\.$/.test(t) ? t : 'Sign-in did not finish. Try again.';
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.get('next')) try { sessionStorage.setItem('lp-access-next', hp.get('next')); } catch { /* */ }
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.token) S.me = s; } catch { /* */ }
  // A sign-in link (#t=, the Google callback and `lp space web`) never silently swaps one account for another (e2e 28 Dec, login CSRF):
  // signed in to a different account here -> "Switch accounts?" with Stay here first, as the launcher asks for ?lp= links.
  // No session here, the same account, or a session that has already expired -> straight in.
  let gate = Promise.resolve();
  if (hp.get('t')) { const t = hp.get('t'); history.replaceState(null, '', location.pathname + location.search); gate = tokenLink(t); }
  if (hp.get('err')) { S.msg = signinErr(hp.get('err')); history.replaceState(null, '', location.pathname + location.search); }
  if (hp.get('linked')) { S.msg = 'Google is connected.'; history.replaceState(null, '', location.pathname + location.search); }
  // Signed out on the launcher (?signout=1) or here and back from it (?signed_out=1): this session ends too, so the next Sign in shows
  // Google's account chooser or an empty email box instead of going straight back into the same account (Waleed 2026-12-23).
  const out = qs.get('signout') === '1', outDone = qs.get('signed_out') === '1';
  if (out || outDone) {
    qs.delete('signout'); qs.delete('signed_out'); history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : ''));
    (async () => {
      if (S.me) { try { await call('/v1/web/logout', { token: S.me.token }); } catch { /* */ } }
      forget(); S.note = qs.get('switch') === '1' ? 'You are signed out of both. Now sign in with the other one.' : 'You are signed out. Sign in with any account.'; render();
    })();
  } else if (hp.get('g')) render(); else gate.then(load);
})();
