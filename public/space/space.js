/* LogicPacks space page: /@<handle> (public), /u/<handle> and /u/<alias> (the owner's door), /u (claim or sign in).
   Public data may be embedded by the Pages function (#lp-space-data); otherwise it is read from the registry here.
   Private data is ONLY ever fetched with the signed-in person's session, straight from the registry, which decides
   what they may see. Nothing private is in this file, in the page source, or in any signed-out answer.
   Registry routes: logicpacks-spaces registry/webspaces.py (+ /v1/web/signup|login|me from webreview.py). */
(() => {
  'use strict';
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let API = 'https://api.logicpacks.io';
  if (LOCAL) {   // local testing only: ?api=http://127.0.0.1:19650 (never honoured on a real host)
    try {
      const q = new URLSearchParams(location.search).get('api');
      if (q) sessionStorage.setItem('lp-api', q);
      API = sessionStorage.getItem('lp-api') || API;
    } catch { /* */ }
  }
  const OWN_API = API !== 'https://api.logicpacks.io';
  const TURNSTILE = '0x4AAAAAAGimQJ7p4kupfG4J';
  const KEY = 'lp-review-session';   // the same web account as logicpacks.io/reviewers
  const SITE = 'logicpacks.io';
  // Slots for the account service (credits) and managed keys. Shown only when these answer in the expected shape.
  const SLOTS = { balance: '/ai/v1/account/balance', tokens: '/ai/v1/account/tokens' };
  const HEALTH = 'https://demo-status.logicpacks.io/demos.json';
  const HANDLE = /^[a-z][a-z0-9_]{2,29}$/;
  // What a person typed, tidied but never turned into a different name: case, a leading @ or address, spaces. Dots stay.
  const typed = (v) => String(v || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^(www\.)?logicpacks\.io\/(u\/|@)?/, '').replace(/^@+/, '').replace(/[^a-z0-9_.-]/g, '').slice(0, 60);
  // Whose space a typed name is. The registry looks at aliases first (waleeds.world, with or without its dot), then handles.
  // -> { handle, via: 'alias'|'handle', alias, web_signin: { password, passkey } }, or null when there is no such space.
  async function who(name) {
    const n = typed(name);
    if (n.length < 3) return null;
    try { return await get('/v1/web/who/' + encodeURIComponent(n)); } catch (e) { if (e.status === 404) return null; throw e; }
  }

  const S = { me: null, handle: null, pub: null, own: null, catalog: { apps: [], logos: {}, images: {} }, launchUp: null, keys: {}, credits: null, q: '', all: false, label: null, cat: '', type: '', sort: '', more: 0, thumbs: null };
  const root = document.getElementById('space');
  const sheet = document.getElementById('sheet');

  // ---------------------------------------------------------------- tiny DOM helpers (text only: no HTML from data)
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, ...kids) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
    for (const c of kids.flat()) if (c) n.append(c);
    return n;
  }
  const icon = (id, cls) => sv('svg', { class: cls || null, viewBox: id.startsWith('i-') ? '0 0 20 20' : '0 0 32 32', 'aria-hidden': 'true' }, sv('use', { href: '#' + id }));
  let toastT;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2200);
  }
  async function copy(text, said) {
    try { await navigator.clipboard.writeText(text); toast(said || 'Copied'); } catch { prompt('Copy this', text); }
  }

  // ---------------------------------------------------------------- registry calls
  async function call(method, path, body) {
    let r;
    try {
      r = await fetch(API + path, method === 'GET' ? { cache: 'no-store' } : { method, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body || {}) });
    } catch { throw Object.assign(new Error('Could not reach LogicPacks. Check your connection and try again.'), { status: 0 }); }
    let j = null;
    try { j = await r.json(); } catch { /* */ }
    if (!r.ok) throw Object.assign(new Error((j && j.error) || 'Something went wrong (' + r.status + ').'), { status: r.status, data: j });
    return j;
  }
  const post = (path, body) => call('POST', path, body);
  const get = (path) => call('GET', path);
  const authed = (path, body) => post(path, { ...(body || {}), token: S.me.token }).catch((e) => {
    if (e.status === 401) { signOut(true); }
    throw e;
  });

  function loadMe() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.token && s.handle) S.me = { token: s.token, handle: s.handle }; } catch { /* */ }
  }
  function saveMe(v) {
    S.me = { token: v.token, handle: v.handle };
    try { localStorage.setItem(KEY, JSON.stringify({ ...v })); } catch { /* private mode */ }
  }
  function signOut(silent) {
    const t = S.me && S.me.token;
    S.me = null; S.own = null;
    try { localStorage.removeItem(KEY); } catch { /* */ }
    if (t) post('/v1/web/logout', { token: t }).catch(() => {});
    if (!silent) location.href = '/@' + (S.handle || '');
    else boot2();
  }

  // ---------------------------------------------------------------- assets by catalogue key or https URL
  function asset(v, kind) {
    if (!v) return null;
    if (/^https:\/\//.test(v)) return v;
    const f = (kind === 'logo' ? S.catalog.logos : S.catalog.images)[v];
    return f ? (kind === 'logo' ? '/space/logos/' : '/space/apps/') + f : null;
  }
  const img = (src, cls, alt) => el('img', { src, class: cls || null, alt: alt || '', loading: cls === 's' ? 'lazy' : null, decoding: 'async', referrerpolicy: 'no-referrer' });

  // ---------------------------------------------------------------- model
  function model() {
    const apps = [], shelves = [];
    if (S.own) {
      for (const sh of S.own.shelves) {
        const plain = [];
        for (const p of sh.packs) {
          if (p.app) apps.push({ ...p.app, shelf: sh, shared_with: p.shared_with || [], share: sh.share === 'private' && (p.shared_with || []).length ? 'invited' : sh.share });
          else plain.push(p);
        }
        if (plain.length) shelves.push({ ...sh, packs: plain });
      }
    } else if (S.pub) {
      for (const a of S.pub.apps || []) apps.push({ ...a, share: a.visibility || 'public' });
      for (const sh of S.pub.shelves || []) shelves.push({ ...sh, share: sh.visibility || 'public' });
    }
    return { apps, shelves };
  }
  const isOwner = () => !!(S.own && S.me && S.me.handle === S.handle);
  const SHARE = { private: ['g-private', 'Only me'], invited: ['g-invited', 'Invited'], link: ['g-link', 'Link'], public: ['g-public', 'Public'], pending: ['g-link', 'In review'] };

  // ---------------------------------------------------------------- hero
  function net(apps, shelves) {
    const pos = [[118, 78], [96, 232], [300, 300], [452, 214], [438, 70], [262, 40], [200, 170]];
    const c = [296, 170];
    const g = sv('svg', { class: 'net', viewBox: '0 0 520 340', role: 'img', 'aria-label': apps.length ? apps.length + ' apps in this space' : 'An empty space' });
    const shown = apps.slice(0, 6);
    const packsOnly = !shown.length && shelves > 0;   // a space of packs: small solid atoms, one per shelf (up to six)
    const n = shown.length || (packsOnly ? Math.min(6, shelves) : 3);
    for (let i = 0; i < n; i++) {
      const [x, y] = pos[i];
      g.append(sv('line', { class: 'bond' + (shown.length || packsOnly ? '' : ' empty'), x1: c[0], y1: c[1], x2: x, y2: y }));
      if (shown.length) g.append(sv('circle', { class: 'dot', cx: (c[0] + x) / 2, cy: (c[1] + y) / 2, r: 3 }));
    }
    for (let i = 0; i < n; i++) {
      const [x, y] = pos[i];
      const a = shown[i];
      if (packsOnly) { g.append(sv('circle', { class: 'node', cx: x, cy: y, r: 13 }), sv('circle', { class: 'dot', cx: x, cy: y, r: 4 })); continue; }
      const logo = a && asset(a.logo, 'logo');
      g.append(sv('circle', { class: 'node' + (a ? '' : ' empty'), cx: x, cy: y, r: 31 }));
      if (logo) {
        g.append(sv('circle', { class: 'lg-bg', cx: x, cy: y, r: 23 }));
        const im = sv('image', { href: logo, x: x - 15, y: y - 15, width: 30, height: 30, preserveAspectRatio: 'xMidYMid meet' });
        g.append(im);
      } else if (a) {
        g.append(sv('use', { href: '#g-' + (a.role === 'backend' ? 'private' : 'public'), x: x - 15, y: y - 15, width: 30, height: 30, style: 'color:#86efac' }));
      }
    }
    g.append(sv('circle', { cx: c[0], cy: c[1], r: 62, fill: '#04060c' }));
    g.append(sv('use', { class: 'core', href: '#mark', x: c[0] - 58, y: c[1] - 58, width: 116, height: 116 }));
    return g;
  }

  function hero(m) {
    const d = S.own || S.pub;
    const who = d.display_name || d.bio ? el('p', { class: 'who' }, d.display_name || '', d.bio ? el('small', { text: d.bio }) : null) : null;
    const nPacks = m.shelves.reduce((a, s) => a + s.packs.length, 0);
    const counts = el('ul', { class: 'counts' },
      m.apps.length ? el('li', null, el('b', { text: m.apps.length }), m.apps.length === 1 ? 'app' : 'apps') : null,
      nPacks ? el('li', null, el('b', { text: nPacks }), nPacks === 1 ? 'pack' : 'packs') : null);
    const acts = el('div', { class: 'hero-a' });
    if (isOwner()) {
      acts.append(el('button', { class: 'go big', onclick: () => addSheet() }, icon('mark'), el('span', { text: 'Add an app' })));
      acts.append(el('button', { class: 'quiet', onclick: () => profileSheet(), text: d.display_name ? 'Edit name' : 'Add your name' }));
      if (canAddPasskey()) acts.append(el('button', { class: 'quiet', 'data-act': 'passkey', onclick: addPasskey, text: 'Add a passkey' }));
      if (S.credits) acts.append(el('span', { class: 'credit', 'data-slot': 'credits' }, 'Credits', el('b', { text: S.credits.balance }), S.credits.used != null ? S.credits.used + ' used' : null));
    }
    const h1 = el('h1', { class: 'handle', text: '@' + S.handle });
    if (isOwner()) {
      acts.append(el('button', { class: 'quiet', type: 'button', 'data-act': 'avatar', onclick: pickAvatar, text: S.avatar ? 'Change picture' : 'Add a picture' }));
      acts.append(el('a', { class: 'quiet', href: '/spaces/start', text: 'How to fill your space' }));
    }
    const ava = S.avatar ? el('img', { class: 'hero-ava', src: S.avatar, alt: '@' + S.handle, width: 96, height: 96, decoding: 'async' }) : null;
    const t = el('div', { class: 'hero-t' }, el('p', { class: 'addr', text: SITE + '/@' + S.handle }), ava, h1, who, counts.children.length ? counts : null, acts.children.length ? acts : null);
    requestAnimationFrame(() => {   // long handles: shrink to the column instead of clipping
      const w = t.clientWidth;
      if (h1.scrollWidth > w && w > 0) h1.style.fontSize = Math.floor(parseFloat(getComputedStyle(h1).fontSize) * w / h1.scrollWidth) + 'px';
    });
    return el('section', { class: 'hero' }, t, net(m.apps, m.shelves.length));
  }

  // ---------------------------------------------------------------- profile picture: stored by the site (/api/avatar), two squares made here
  async function loadAvatar() {
    try { const r = await fetch('/api/avatar/' + S.handle + '?has=1', { cache: 'no-store' }); const d = r.ok ? await r.json() : null; S.avatar = d && d.has ? '/api/avatar/' + S.handle + '?t=' + Date.now().toString(36) : null; } catch { S.avatar = null; }
  }
  function square(img, n) {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const s = Math.min(img.naturalWidth, img.naturalHeight);
    c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, n, n);
    return c.toDataURL('image/jpeg', n > 100 ? 0.86 : 0.8).split(',')[1];
  }
  function pickAvatar() {
    const f = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true });
    f.onchange = async () => {
      const file = f.files && f.files[0];
      f.remove();
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) return toast('That picture is over 8 MB. Pick a smaller one.');
      const img = new Image();
      const url = URL.createObjectURL(file);
      try {
        await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
        const r = await fetch('/api/avatar', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ token: S.me.token, s256: square(img, 256), s64: square(img, 64) }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return toast(j.error || 'The picture was not saved.');
        S.avatar = j.avatar;
        render();
        toast('Picture saved.');
      } catch { toast('That file is not a picture this browser can read.'); } finally { URL.revokeObjectURL(url); }
    };
    document.body.append(f);
    f.click();
  }

  // ---------------------------------------------------------------- app cards
  function promptFor(a) {
    const where = 'https://' + SITE + '/@' + S.handle;
    if (a.prompt) return a.prompt;
    return 'Use LogicPacks to run ' + a.title + ' for me on my own machine: ' + a.launch_url + ' (from ' + where + '). Read https://logicpacks.io/setup.md first. When it is up, give me its address.';
  }

  // "A free version of ChatGPT": several names cycle in place (~2 s each, fade); every name sits in the same grid cell so the
  // widest one reserves the width and nothing shifts. Screen readers get the full list; reduced motion gets "A, B and more".
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const listOf = n => n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  function altNames(names) {
    names = names.filter(x => typeof x === 'string' && x).slice(0, 8);
    if (names.length < 2) return names[0] || '';
    if (RM) return names.slice(0, 2).join(', ') + ' and more';
    const box = el('span', { class: 'alt-cyc', role: 'text', 'aria-label': listOf(names) }, ...names.map((n, i) => el('span', { class: i ? '' : 'on', 'aria-hidden': 'true', text: n })));
    let i = 0, seen = false;
    const t = setInterval(() => {
      if (!box.isConnected) { if (seen) clearInterval(t); return; }   // re-rendered away: stop
      seen = true; box.children[i].classList.remove('on'); i = (i + 1) % names.length; box.children[i].classList.add('on');
    }, 2200);
    return box;
  }

  const altLine = (a, cls) => a && a.role !== 'backend' && a.alt_to && a.alt_to.length ? el('p', { class: cls + ' alt' }, el('span', { class: 'lead', text: 'A free version of ' }), altNames(a.alt_to)) : null;

  // a launch route can land on the Machines before the registry learns about it: apps.live.json (same file the landing reads) wins then
  function liveLaunch(a) {
    const L = S.live || {}, keys = [a.pack, a.run && a.run.launcher].filter(Boolean);
    for (const k of keys) { const x = L[k]; if (x && typeof x.launch === 'string' && /^https:\/\/machines\.techrealm\.online\/\?run=[a-z0-9-]+$/.test(x.launch)) return x.launch; }
    return null;
  }
  // which Machines routes open only after sign-in: the Machines' own list (CORS-readable); unknown = say nothing
  const runKey = (u) => { const m = /^https:\/\/machines\.techrealm\.online\/\?run=([a-z0-9][a-z0-9:._\/-]*)$/.exec(u || ''); return m ? m[1] : null; };
  const needsSignin = (u) => { const k = runKey(u), K = S.runKeys; return !!(k && K && K[k] && K[k].signin === true); };
  async function loadRunKeys() {
    try {
      const c = new AbortController(); setTimeout(() => c.abort(), 5000);
      const j = await (await fetch('https://machines.techrealm.online/api/run-keys', { cache: 'no-store', signal: c.signal })).json();
      if (j && j.keys && typeof j.keys === 'object') { S.runKeys = j.keys; if (S.pub && (S.pub.apps || []).some((a) => needsSignin(a.launch_url))) render(); }
    } catch { /* unknown: no note */ }
  }
  async function loadLive() {
    try { const r = await fetch('/apps.live.json', { cache: 'no-store' }); if (r.ok) { S.live = await r.json(); if (S.pub && (S.pub.apps || []).some(a => !a.runs_today && liveLaunch(a))) render(); } } catch { /* the registry's answer stands */ }
  }

  // the launch line-up (2026-12-17): what the Machines open for visitors. Any other launcher route says Coming soon, whatever the registry answers; an app on its own address (pay.logicpacks.io) is not a machine and still opens.
  const LINEUP = ['terminal', 'cyber', 'python', 'jupyter', 'excalidraw', 'opencode'];
  function runBtn(a) {
    if (!a.runs_today && liveLaunch(a)) a = Object.assign({}, a, { runs_today: true, launch_url: liveLaunch(a) });
    const inst = a.instance;
    if (a.role === 'backend') return null;
    if (inst && inst.state === 'running' && inst.url) return el('a', { class: 'go', href: inst.url, target: '_blank', rel: 'noopener' }, icon('mark'), el('span', { text: 'Open' }));
    if (!a.runs_today || (runKey(a.launch_url) && !LINEUP.includes(runKey(a.launch_url)))) return el('span', { class: 'go wait' }, el('span', { text: 'Coming soon' }));
    if (S.launchUp === false) return el('span', { class: 'go wait' }, el('span', { text: 'Back in a bit' }));
    const go = el('a', { class: 'go', href: a.launch_url, target: '_blank', rel: 'noopener', 'data-run': a.pack }, icon('mark'), el('span', { text: 'Run' }));
    if (a.reviewed === false && !isOwner()) go.addEventListener('click', (e) => { e.preventDefault(); warnRun(a); });
    if (needsSignin(a.launch_url)) return el('span', { class: 'run-w' }, go, el('span', { class: 'needs-in', text: 'needs sign-in', title: 'This app opens after you sign in to LogicPacks Machines.' }));
    return go;
  }

  // ---------------------------------------------------------------- not reviewed by LogicPacks: said once per visit to a space, and before each run
  const NOT_REVIEWED = () => "You're viewing packs by @" + S.handle + '. They are not reviewed by LogicPacks and LogicPacks is not affiliated with them.';
  function warnRun(a) {
    const close = openSheet(el('div', { class: 'card warn-run', role: 'dialog', 'aria-label': 'Before you run it' },
      el('h3', { text: 'Before you run ' + (a.title || a.pack) }), el('p', { text: NOT_REVIEWED() }),
      el('div', { class: 'row' },
        el('a', { class: 'go', href: a.launch_url, target: '_blank', rel: 'noopener', 'data-run-ok': a.pack, onclick: () => setTimeout(() => close(), 0) }, icon('mark'), el('span', { text: 'Run it anyway' })),
        el('button', { class: 'quiet', type: 'button', onclick: () => close(), text: 'Not now' }))));
  }
  function unreviewedBar() {
    const d = S.pub;
    if (!d || d.reviewed !== false || isOwner()) return null;
    const key = 'lp-unrev:' + S.handle;
    try { if (localStorage.getItem(key)) return null; } catch { /* private mode: show it */ }
    const bar = el('aside', { class: 'unrev', role: 'note' }, el('p', { text: NOT_REVIEWED() }),
      el('button', { class: 'quiet', type: 'button', 'aria-label': 'Dismiss', onclick: () => { try { localStorage.setItem(key, '1'); } catch { /* ignore */ } bar.remove(); }, text: 'Got it' }));
    return bar;
  }
  // the owner, when the registry has no space page for them yet: its words and where their packs are
  function notOpenBar() {
    if (!S.ownNote || !S.me || S.me.handle !== S.handle || S.own) return null;
    return el('section', { class: 'listing', role: 'status', 'data-testid': 'space-not-open' }, el('h2', { text: 'Your space page is not open yet' }),
      el('p', { class: 'sub', text: S.ownNote + ' Your packs, keys and sharing are on your account page; this page shows only what is public.' }),
      el('p', {}, el('a', { href: '/access/', text: 'Open your account page' })));
  }
  // the owner: what is waiting for review, and why something was not listed
  function listingBar() {
    if (!isOwner() || !S.own.listing) return null;
    const rows = Object.entries(S.own.listing).filter(([, v]) => v.state !== 'approved');
    if (!rows.length) return null;
    return el('section', { class: 'listing' }, el('h2', { text: 'Listing in Spaces' }),
      el('p', { class: 'sub', text: 'LogicPacks reviews a pack before it shows in logicpacks.io/spaces and search.' }),
      el('ul', {}, ...rows.map(([k, v]) => el('li', { 'data-state': v.state },
        el('strong', { text: k.split('/').pop() + ' ' + v.version }),
        el('span', { text: v.state === 'rejected' ? 'Not listed: ' + (v.reason || 'no reason given') : v.listed_version ? 'In review. ' + v.listed_version + ' stays listed meanwhile.' : 'In review.' })))));
  }

  function stateOf(a) {
    // Keys ready: the app uses LogicPacks keys and this account can pay for a call (or already holds a token for the app).
    const k = a.keys === 'managed' && S.acct ? { ready: S.acct.funded || S.acct.packs.includes(a.space + '/' + a.pack) } : null;
    if (a.instance && a.instance.state === 'running') return el('span', { class: 'state on', text: 'Running' });
    if (a.instance && a.instance.state === 'starting') return el('span', { class: 'state on', text: 'Starting' });
    if (a.role === 'backend') return el('span', { class: 'state' + (a.private && a.private.api_url ? ' on' : ''), text: a.private && a.private.api_url ? 'API ready' : 'No API address yet' });
    if (k && k.ready) return el('span', { class: 'state keys', 'data-slot': 'keys', text: 'Keys ready' });
    if (k && k.ready === false) return el('span', { class: 'state', 'data-slot': 'keys', text: 'Keys need credits' });
    if (a.instance && a.instance.state === 'stopped') return el('span', { class: 'state', text: 'Stopped' });
    return null;
  }

  function seg(cur, pending, onPick, opts) {
    const o = opts || {};
    const mk = (k, glyph, label, open) => el('button', { type: 'button', class: open ? 'open' : null, 'aria-pressed': String(cur === k), 'aria-label': label, title: label, disabled: o.lock && k !== 'private',
      onclick: () => { if (cur !== k) onPick(k); } }, icon(glyph), el('span', { text: label }));
    const priv = cur === 'invited' ? mk('invited', 'g-invited', 'Invited') : mk('private', 'g-private', 'Only me');
    if (cur === 'invited') priv.addEventListener('click', () => {});
    return el('div', { class: 'seg', role: 'group', 'aria-label': 'Who can see it' }, priv,
      mk('link', 'g-link', 'By link', true), mk(pending ? 'pending' : 'public', 'g-public', pending ? 'In review' : 'Public', true));
  }

  function card(a) {
    const owner = isOwner();
    const shot = el('div', { class: 'shot' });
    const im = asset(a.image, 'image') || (a.run && a.run.launcher ? asset(a.run.launcher, 'image') : null);
    const logo = asset(a.logo, 'logo') || (a.run && a.run.launcher ? asset(a.run.launcher, 'logo') : null);
    if (im) shot.append(img(im, 's', a.title + ' screenshot'));
    else {
      shot.classList.add('plate');
      const r = a.run || {};
      const from = r.repo ? r.repo.replace(/^https?:\/\//, '').replace(/\.git$/, '') : (r.image || (r.launcher ? 'machines / ' + r.launcher : ''));
      shot.append(icon(a.role === 'backend' ? 'g-private' : 'mark', 'bg'),
        el('p', { class: 'pt', text: a.title }),
        from ? el('p', { class: 'pf' }, from, r.port ? el('b', { text: ':' + r.port }) : null) : null);
    }
    const [vg, vlabel] = SHARE[a.share] || SHARE.private;
    const head = el('div', { class: 'app-h' }, logo ? img(logo, 'lg', '') : el('span', { class: 'lg' }, icon(a.role === 'backend' ? 'g-private' : 'mark')), el('h3', { text: a.title }),
      owner ? el('span', { class: 'vis ' + a.share, title: vlabel, 'aria-label': vlabel }, icon(vg)) : null);
    let line, sub = null;
    if (a.role === 'backend') line = el('p', { class: 'line' }, 'Backend. ', el('span', { class: 'lead', text: 'Reached only through its API.' }));
    else if (a.alt_to && a.alt_to.length) { line = el('p', { class: 'line' }, el('span', { class: 'lead', text: 'A free version of ' }), altNames(a.alt_to)); sub = a.outcome || null; }
    else line = a.outcome || a.summary ? el('p', { class: 'line', text: a.outcome || a.summary }) : null;   // the name is already in the head row
    const body = el('div', { class: 'app-b' }, head, line, sub ? el('p', { class: 'sub', text: sub }) : null,
      el('div', { class: 'acts' }, stateOf(a), el('span', { class: 'sp' }),
        a.role === 'backend' ? null : el('button', { class: 'tb', type: 'button', onclick: () => copy(promptFor(a), 'Prompt copied. Paste it to your agent.') }, icon('i-copy'), 'Agent prompt'),
        runBtn(a)));
    const c = el('article', { class: 'app', 'data-pack': a.pack, 'data-share': a.share }, shot, body);
    if (owner) {
      const pending = a.share === 'pending';
      const cur = pending ? 'pending' : a.share;
      c.append(el('div', { class: 'own' },
        seg(cur, pending, (k) => act(() => authed('/v1/web/space/app/visibility', { space: a.space, pack: a.pack, visibility: k === 'invited' ? 'private' : k }),
          (r) => r.note || ({ private: 'Only you see it now.', link: 'Anyone with the link can open it now.', public: 'Public.' })[k]), { lock: a.role === 'backend' }),
        el('span', { class: 'sp' }),
        a.role === 'backend' ? null : el('button', { class: 'tb', type: 'button', onclick: () => shareSheet({ space: a.space, pack: a.pack, title: a.title, shelf: a.shelf, people: a.shared_with }) }, 'Share'),
        el('button', { class: 'tb', type: 'button', 'aria-label': 'Remove ' + a.title, title: 'Remove', onclick: () => { if (confirm('Remove ' + a.title + ' from your space?')) act(() => authed('/v1/web/space/app/remove', { space: a.space, pack: a.pack }), () => 'Removed.'); } }, icon('i-x'))));
    }
    return c;
  }

  function picks(big) {
    const row = el('div', { class: 'picks' });
    for (const x of S.catalog.apps) {
      row.append(el('button', { class: 'pick', type: 'button', 'data-pick': x.key, onclick: () => act(() => authed('/v1/web/space/app', {
        name: x.key, visibility: 'private', app: { title: x.name, logo: x.key, image: x.key, alt_to: x.alt_to, outcome: x.outcome, run: { launcher: x.key } } }), () => x.name + ' is in your space. Only you see it.') },
        img(asset(x.key, 'logo'), null, ''), x.name));
    }
    row.append(el('button', { class: 'pick own-code', type: 'button', onclick: () => addSheet(true) }, 'Your own code'));
    return el('div', { class: 'slot', id: 'add' }, el('h2', { text: big ? 'Put your first app here' : 'Add an app' }), row);
  }

  function appsSection(m) {
    const owner = isOwner();
    if (!m.apps.length && !owner) return m.shelves.length ? null : el('section', { class: 'apps' }, el('p', { class: 'none', text: 'Nothing public here yet.' }));
    const taken = inCats();
    const shown = m.apps.filter((a) => !taken.has(keyOf(a.space, a.pack)) && match(keyOf(a.space, a.pack), [a.pack, a.title, a.summary, a.outcome]));
    if (!shown.length && !owner) return null;
    const grid = el('div', { class: 'grid' }, shown.map(card));
    if (owner) grid.append(picks(!m.apps.length));
    return el('section', { class: 'apps', id: 'apps' }, grid);
  }

  // ---------------------------------------------------------------- pack shelves
  const packPrompt = (sid, p) => 'Use the LogicPacks pack ' + sid + '/' + p.name + '. Read https://logicpacks.io/setup.md first, then run: logicpacks pack use ' + sid + '/' + p.name;

  // The visibility glyph already says public or private: "Accounting (public packs)" reads as "Accounting".
  const shelfName = (sh) => String(sh.title || sh.id).replace(/\s*[(\[]\s*(public|private|unlisted|team)(\s+packs?)?\s*[)\]]\s*$/i, '').trim() || sh.id;

  // ---------------------------------------------------------------- pinned: the owner's pick, first on the page
  const pinsOf = () => ((S.own || S.pub || {}).pinned || []);
  const isPinned = (sid, name) => pinsOf().some((p) => p.space === sid && p.pack === name);
  const setPin = (sid, name, on) => act(() => authed('/v1/web/space/pin', { space: sid, pack: name, pinned: on }), () => (on ? 'Added to Favourites.' : 'Taken out of Favourites.'));
  const KIND = { app: 'App with a screen', api: 'API', skill: 'Skill for your agent' };
  const LEVEL = { L1: 'Checked', L2: 'Tested', L3: 'Proven' };
  const UPPER = new Set(['crm', 'kpi', 'erp', '3d', 'ui', 'api', 'sso', 'rbac', 'glb', 'pbr', 'r3f', 'csv', 'html', 'css', 'llm', 'ocr', 'rag', 'seo', 'ai', 'xr', 'cad', 'hr', 'pnl', 'lora', 'gpu', 'pdf', 'sql', 'oss']);
  const nice = (n) => { const t = String(n || '').split(/[-_]+/).filter(Boolean).map((w) => (UPPER.has(w) ? w.toUpperCase() : w)).join(' '); return t.charAt(0).toUpperCase() + t.slice(1); };

  // ---------------------------------------------------------------- the owner's arrangement: categories, labels, layouts
  // A category holds packs the owner put there (pack page Edit, `logicpacks space assign`, or pack.yaml category:). Packs in
  // none keep the automatic groups below. The registry sends only packs the reader may see, so this never shows more.
  const keyOf = (sid, name) => sid + '/' + name;
  const D = () => S.own || S.pub || {};
  const labelsOf = (k) => (D().labels || {})[k] || [];
  const catsOf = () => D().categories || [];
  const pinRow = () => { const r = D().pinned_row || { id: 'pinned', title: 'Favourites', layout: 'grid', orient: 'landscape' }; return r.title === 'Pinned' ? { ...r, title: 'Favourites' } : r; };
  const inCats = () => new Set(catsOf().flatMap((c) => c.packs));
  const catOf = (k) => catsOf().find((c) => c.packs.includes(k)) || null;
  // the page's one search and the label filter: name, summary, labels, category
  function match(k, words) {
    if (S.label && !labelsOf(k).includes(S.label)) return false;
    const q = S.q.trim().toLowerCase();
    if (!q) return true;
    const c = catOf(k);
    return (words.concat(labelsOf(k), c ? [c.title] : [], [k]).filter(Boolean).join(' ').toLowerCase()).includes(q);
  }
  function chips(k) {
    const xs = labelsOf(k);
    if (!xs.length) return null;
    return el('ul', { class: 'chips' }, xs.map((x) => el('li', null, el('button', { type: 'button', 'aria-pressed': String(S.label === x), onclick: () => { S.label = S.label === x ? null : x; render(); }, text: x }))));
  }
  function listRow(p) {
    const k = keyOf(p.space, p.pack), owner = isOwner();
    return el('li', { 'data-pin': p.pack }, el('a', { class: 'pn', href: '/@' + S.handle + '/' + p.pack, text: p.app ? p.app.title : p.pack }),
      el('span', { class: 'ps' }, p.summary || (p.app && p.app.outcome) || '', chips(k)),
      owner ? el('button', { class: 'tb', type: 'button', 'data-edit': p.pack, onclick: () => packSheet(p.space, p.pack) }, 'Edit') : null,
      el('button', { class: 'tb', type: 'button', title: 'Copy a prompt for your agent', onclick: () => copy(p.app ? promptFor(p.app) : packPrompt(p.space, { name: p.pack }), 'Prompt copied. Paste it to your agent.') }, icon('i-copy'), el('span', { class: 'sr', text: 'Copy prompt for ' + p.pack })));
  }
  // one pack, owner: its category, labels, pin
  function packSheet(sid, name) {
    const draw = () => {
      const k = keyOf(sid, name), cur = catOf(k);
      const sel = el('select', { class: 'in', 'aria-label': 'Category', onchange: async () => { await act(() => authed('/v1/web/space/assign', { space: sid, pack: name, category: sel.value || null }), () => (sel.value ? 'Moved.' : 'Back in the automatic groups.')); draw(); } },
        el('option', { value: '', text: 'None (automatic group)' }), catsOf().map((c) => el('option', { value: c.id, text: c.title, selected: cur && cur.id === c.id })));
      const err = el('p', { class: 'err' });
      const inp = el('input', { class: 'in', maxlength: 24, placeholder: 'Add a label', 'aria-label': 'New label', autocapitalize: 'off' });
      const setL = async (body, said) => { try { await authed('/v1/web/space/labels', { space: sid, pack: name, ...body }); await loadOwn(); render(); draw(); toast(said); } catch (x) { err.textContent = x.message; } };
      const pinned = isPinned(sid, name), full = pinsOf().length >= ((S.own || {}).max_pins || 12);
      card.replaceChildren(card.firstChild, el('h2', { text: name }), el('p', { class: 'addr', text: SITE + '/@' + S.handle + '/' + name }),
        el('label', null, 'Category', sel),
        el('label', null, 'Labels'), el('ul', { class: 'chips edit' }, labelsOf(k).map((x) => el('li', null, x, el('button', { type: 'button', 'aria-label': 'Remove ' + x, onclick: () => setL({ remove: [x] }, 'Label removed.') }, icon('i-x'))))),
        el('form', { class: 'inv-row', onsubmit: (e) => { e.preventDefault(); if (inp.value.trim()) setL({ add: [inp.value.trim()] }, 'Label added.'); } }, inp, el('button', { class: 'go ink', type: 'submit' }, el('span', { text: 'Add' }))), err,
        el('div', { class: 'foot-r' }, el('button', { class: 'tb', type: 'button', disabled: !pinned && full ? true : null, onclick: async () => { await setPin(sid, name, !pinned); draw(); } }, pinned ? 'Take out of ' + pinRow().title : (full ? pinRow().title + ' is full (12)' : 'Add to ' + pinRow().title)), el('span', { class: 'sp' }),
          el('button', { class: 'tb', type: 'button', onclick: () => shareSheet({ space: sid, pack: name, title: name, people: [] }) }, 'Share'),
          el('a', { class: 'tb', href: '/@' + S.handle + '/' + name, text: 'Open its page' })));
    };
    const card = el('div', { class: 'card', role: 'dialog', 'aria-label': 'Edit ' + name });
    openSheet(card);
    draw();
  }

  // the whole page: the pinned row first, then the owner's categories in order, each with its layout
  function arrangeSheet() {
    const card = el('div', { class: 'card wide', role: 'dialog', 'aria-label': 'Arrange your page' });
    const err = el('p', { class: 'err' });
    const run = async (path, body, said) => { err.textContent = ''; try { await authed(path, body); await loadOwn(); render(); draw(); if (said) toast(said); } catch (x) { err.textContent = x.message; } };
    const laySel = (c) => el('div', { class: 'lays' },
      el('select', { class: 'in', 'aria-label': 'Layout of ' + c.title, onchange: (e) => run('/v1/web/space/category/layout', { id: c.id, layout: e.target.value }, 'Layout saved.') },
        [['grid', 'Grid'], ['row', 'One row'], ['list', 'Compact list']].map(([v, t]) => el('option', { value: v, text: t, selected: c.layout === v }))),
      el('select', { class: 'in', 'aria-label': 'Card shape of ' + c.title, onchange: (e) => run('/v1/web/space/category/layout', { id: c.id, orient: e.target.value }, 'Card shape saved.') },
        [['landscape', 'Wide pictures'], ['portrait', 'Tall pictures']].map(([v, t]) => el('option', { value: v, text: t, selected: c.orient === v }))));
    const name = (c) => el('input', { class: 'in', value: c.title, maxlength: 40, 'aria-label': 'Name of ' + c.title, onchange: (e) => run('/v1/web/space/category/rename', { id: c.id, title: e.target.value }, 'Renamed.') });
    const draw = () => {
      const cats = catsOf(), ids = cats.map((c) => c.id);
      const move = (i, d) => { const o = ids.slice(); [o[i], o[i + d]] = [o[i + d], o[i]]; run('/v1/web/space/category/order', { order: o }); };
      const add = el('input', { class: 'in', maxlength: 40, placeholder: 'New category, e.g. Payments', 'aria-label': 'New category' });
      card.replaceChildren(card.firstChild, el('h2', { text: 'Arrange your page' }),
        el('p', { class: 'addr', text: 'Top to bottom. Packs in no category stay in the automatic groups at the end.' }),
        el('ol', { class: 'arr' },
          el('li', { 'data-cat': 'pinned' }, el('span', { class: 'ord', text: '1' }), name(pinRow()), laySel(pinRow()), el('span', { class: 'fix', text: 'always first' })),
          cats.map((c, i) => el('li', { 'data-cat': c.id }, el('span', { class: 'ord', text: String(i + 2) }), name(c), laySel(c),
            el('span', { class: 'mv' },
              el('button', { class: 'tb', type: 'button', 'aria-label': 'Move ' + c.title + ' up', disabled: i === 0 ? true : null, onclick: () => move(i, -1), text: '↑' }),
              el('button', { class: 'tb', type: 'button', 'aria-label': 'Move ' + c.title + ' down', disabled: i === cats.length - 1 ? true : null, onclick: () => move(i, 1), text: '↓' }),
              el('button', { class: 'tb', type: 'button', 'aria-label': 'Remove ' + c.title, onclick: () => { if (confirm('Remove the category ' + c.title + '? Its packs go back to the automatic groups.')) run('/v1/web/space/category/rm', { id: c.id }, 'Removed.'); } }, icon('i-x')))))),
        el('form', { class: 'inv-row', onsubmit: (e) => { e.preventDefault(); if (add.value.trim()) run('/v1/web/space/category/add', { title: add.value.trim() }, 'Added. Put packs in it with Edit.'); } }, add, el('button', { class: 'go ink', type: 'submit' }, el('span', { text: 'Add' }))),
        el('p', { class: 'addr', text: cats.length + ' of ' + (((S.own || {}).limits || {}).categories || 24) + ' categories' }), err);
    };
    openSheet(card);
    draw();
  }

  // what search engines and link previews show
  function seoSheet() {
    const seo = (S.own || {}).seo || {};
    const title = el('input', { class: 'in', maxlength: 70, value: seo.title || '', placeholder: '@' + S.handle + ' · LogicPacks' });
    const desc = el('textarea', { class: 'in', maxlength: 200, rows: 3, placeholder: D().bio || 'One or two sentences about what is in your space' }, seo.description || '');
    const image = el('input', { class: 'in mono', value: seo.image || '', placeholder: 'https://… (empty: the picture made from your page)', inputmode: 'url', autocapitalize: 'off', spellcheck: 'false' });
    const noindex = el('input', { type: 'checkbox', checked: seo.noindex ? true : null });
    const err = el('p', { class: 'err' });
    const pic = el('img', { class: 'og-prev', alt: 'Link preview picture', src: seo.image || '/api/og/space/' + S.handle });
    let close;
    const save = async (e) => {
      e.preventDefault();
      try { await authed('/v1/web/space/seo', { title: title.value, description: desc.value, image: image.value.trim(), noindex: noindex.checked }); await loadOwn(); render(); close(); toast('Saved. Search engines see it on their next visit.'); } catch (x) { err.textContent = x.message; }
    };
    close = openSheet(el('form', { class: 'card wide', onsubmit: save }, el('h2', { text: 'Search and sharing' }), pic,
      el('label', null, 'Title', title), el('label', null, 'Description', desc), el('label', null, 'Picture for link previews', image),
      el('label', { style: 'display:flex;align-items:center;gap:10px' }, noindex, 'Keep search engines out of my page'), err,
      el('div', { class: 'foot-r' }, el('span', { class: 'addr', text: 'logicpacks.io/@' + S.handle }), el('span', { class: 'sp' }), el('button', { class: 'go ink', type: 'submit' }, el('span', { text: 'Save' })))));
  }

  // ---------------------------------------------------------------- one pack: logicpacks.io/@handle/<pack>
  const MODE = { session: 'Runs for your session', 'on-call': 'Starts on request', weekly: 'Kept a week at a time' };
  function packPage(m) {
    const name = S.focus;
    const a = m.apps.find((x) => x.pack === name);
    let p = pinsOf().find((x) => x.pack === name) || null, sh = null;
    if (!a && !p) for (const s of m.shelves) { const hit = s.packs.find((x) => x.name === name); if (hit) { sh = s; p = { space: s.id, pack: hit.name, summary: hit.summary, verification: hit.verification, kind: 'skill', shelf: s.title }; break; } }
    const back = el('a', { class: 'quiet', href: '/@' + S.handle, text: 'All of @' + S.handle });
    if (!a && !p) {
      document.title = 'Not here · LogicPacks';
      return el('section', { class: 'packp none-p' }, el('div', { class: 'packp-in' }, el('p', { class: 'addr', text: SITE + '/@' + S.handle + '/' + name }),
        el('h1', { text: 'Not public.' }), el('p', { class: 'pin-s', text: S.me ? 'There is no pack with this name that you can open.' : 'If it was shared with you, sign in to open it.' }),
        el('div', { class: 'acts' }, S.me ? null : el('a', { class: 'go', href: '/u?signin=1' }, icon('mark'), el('span', { text: 'Sign in' })), back)));
    }
    const title = a ? a.title : nice(name);
    document.title = title + ' by @' + S.handle + ' · LogicPacks';
    const t = thumbOf({ space: a ? a.space : p.space, pack: name });
    const im = (t && t.thumb) || (a ? (asset(a.image, 'image') || (a.run && a.run.launcher ? asset(a.run.launcher, 'image') : null)) : null);
    const kind = a ? (a.role === 'backend' ? KIND.api : KIND.app) : KIND.skill;
    const line = (a && (a.outcome || a.summary)) || (p && p.summary) || '';
    const facts = [kind, a && a.role !== 'backend' ? MODE[a.mode || 'session'] : null, a && a.keys === 'managed' ? 'Uses LogicPacks keys: no key to set up' : null, p && LEVEL[p.verification] ? LEVEL[p.verification] : null].filter(Boolean);
    const prompt = a ? promptFor(a) : packPrompt(p.space, { name });
    return el('section', { class: 'packp' + (im || (t && t.live) ? ' has-shot' : ''), 'data-pack': name }, el('div', { class: 'packp-in' },
      el('div', { class: 'packp-t' },
        el('p', { class: 'addr' }, el('a', { href: '/@' + S.handle, text: SITE + '/@' + S.handle }), '/' + name),
        el('h1', { text: title }),
        altLine(a, 'line'),
        line ? el('p', { class: 'pin-s', text: line }) : null,
        el('ul', { class: 'facts' }, facts.map((f) => el('li', { text: f }))),
        el('div', { class: 'acts' }, a ? runBtn(a) : null,
          el('button', { class: 'tb', type: 'button', onclick: () => copy(prompt, 'Prompt copied. Paste it to your agent.') }, icon('i-copy'), 'Agent prompt'), back)),
      t && t.live ? el('div', { class: 'packp-shot live' }, el('iframe', { src: t.live, sandbox: 'allow-scripts', referrerpolicy: 'no-referrer', title: title + ': what it made, live', loading: 'lazy' }),
        el('p', { class: 'addr', text: 'Live: the page this pack made in its test, running here in a sealed frame.' }))
        : im ? el('div', { class: 'packp-shot' }, img(im, 's', title + (t && t.kind !== 'app' ? ': what it made in its test' : ' screenshot'))) : null));
  }

  function shelfEl(sh) {
    const owner = isOwner();
    const [g] = SHARE[sh.share] || SHARE.public;
    const d = el('details', { class: 'shelf', 'data-shelf': sh.id },
      el('summary', null, icon(g, 'g ' + sh.share), el('span', { class: 't', text: shelfName(sh) }), el('span', { class: 'n', text: sh.packs.length + (sh.packs.length === 1 ? ' pack' : ' packs') })));
    let filled = false;
    const fill = () => {
      if (filled) return;
      filled = true;
      if (owner) {
        const pending = sh.share === 'pending';
        d.append(el('div', { class: 'shelf-o' },
          seg(pending ? 'pending' : sh.share, pending, (k) => act(() => authed('/v1/web/space/visibility', { space: sh.id, visibility: k === 'invited' ? 'private' : k }), (r) => r.note || 'Saved.')),
          el('button', { class: 'tb', type: 'button', onclick: () => shareSheet({ space: sh.id, title: shelfName(sh), shelf: sh, people: [] }) }, 'Share')));
      }
      const full = pinsOf().length >= ((S.own || {}).max_pins || 12);
      d.append(el('ul', { class: 'rows' + (owner ? ' own' : '') }, sh.packs.map((p) => el('li', null, el('a', { class: 'pn', href: '/@' + S.handle + '/' + p.name, text: p.name }), el('span', { class: 'ps' }, p.summary || '', chips(keyOf(sh.id, p.name))),
        owner ? (isPinned(sh.id, p.name)
          ? el('button', { class: 'tb pinb on', type: 'button', onclick: () => setPin(sh.id, p.name, false) }, '★ Favourite')
          : el('button', { class: 'tb pinb', type: 'button', disabled: full || null, title: full ? 'Favourites is full (12). Take one out first.' : 'Add to Favourites, the moving row at the top', onclick: () => setPin(sh.id, p.name, true) }, '☆ Favourite')) : null,
        owner ? el('button', { class: 'tb', type: 'button', 'data-edit': p.name, onclick: () => packSheet(sh.id, p.name) }, 'Edit') : null,
        el('button', { class: 'tb', type: 'button', title: 'Copy a prompt for your agent', onclick: () => copy(packPrompt(sh.id, p), 'Prompt copied. Paste it to your agent.') }, icon('i-copy'), el('span', { class: 'sr', text: 'Copy prompt for ' + p.name }))))));
    };
    d.addEventListener('toggle', fill);
    if (S.q || S.label) { d.open = true; fill(); }
    return d;
  }

  function packsSection(m) {
    const taken = inCats();
    // the owner manages every shelf here, also an empty one and one whose packs sit in categories (it is where a shelf is shared)
    const base = isOwner() ? S.own.shelves.filter((sh) => !sh.packs.length || sh.packs.some((p) => !p.app)).map((sh) => ({ ...sh, packs: sh.packs.filter((p) => !p.app) }))
      : m.shelves.map((sh) => ({ ...sh, packs: sh.packs.filter((p) => !taken.has(keyOf(sh.id, p.name))) })).filter((sh) => sh.packs.length);
    if (!base.length) return null;
    const list = el('div', { class: 'shelves' });
    const more = el('button', { class: 'go more', type: 'button' });
    const draw = () => {
      const q = S.q.trim().toLowerCase();
      let xs = base;
      if (q || S.label) xs = xs.map((sh) => (!S.label && ((sh.title || '') + ' ' + sh.id + ' ' + (sh.category || '')).toLowerCase().includes(q)) ? sh : { ...sh, packs: sh.packs.filter((p) => match(keyOf(sh.id, p.name), [p.name, p.summary, p.category])) }).filter((sh) => sh.packs.length);
      const cut = q || S.label || S.all ? xs : xs.slice(0, 24);
      list.replaceChildren(...cut.map(shelfEl));
      if (!cut.length) list.append(el('p', { class: 'addr', style: 'padding:22px 2px', text: 'No pack matches.' }));
      more.hidden = cut.length === xs.length;
      more.replaceChildren(el('span', { text: 'All ' + xs.length + ' shelves' }));
    };
    more.addEventListener('click', () => { S.all = true; draw(); });
    draw();
    if (!list.querySelector('.shelf') && (S.q || S.label)) return null;
    return el('section', { class: 'packs', id: 'packs' }, el('div', { class: 'packs-h' }, el('h2', { text: catsOf().length ? 'More packs' : 'Packs' })), list, more);
  }


  // ---------------------------------------------------------------- thumbnails (made from each pack's own tested output: scripts/pack-thumbs.py)
  async function loadThumbs() {
    try {
      const r = await fetch('/space/thumbs/index.json', { cache: 'no-cache' });
      const j = r.ok ? await r.json() : {};
      const byName = {};
      for (const [k, v] of Object.entries(j)) byName[k.slice(k.indexOf('/') + 1)] = byName[k.slice(k.indexOf('/') + 1)] || v;
      S.thumbs = { byKey: j, byName };
    } catch { S.thumbs = { byKey: {}, byName: {} }; }
  }
  // a pack moved shelves keeps its picture (thumbnails are keyed by shelf/pack, then by name for this owner)
  const thumbOf = (it) => (S.thumbs && (S.thumbs.byKey[keyOf(it.space, it.pack)] || (S.handle === 'waleed' ? S.thumbs.byName[it.pack] : null))) || null;

  // every pack the reader may see, one shape: apps and skill packs alike
  function allItems(m) {
    const out = [];
    for (const a of m.apps) {
      if (a.role === 'backend' && !isOwner()) continue;
      out.push({ space: a.space, pack: a.pack, title: a.title || nice(a.pack), summary: a.outcome || a.summary || '', kind: a.role === 'backend' ? 'api' : 'app', app: a,
        group: 'apps', visibility: a.share === 'public' ? 'public' : a.share === 'link' ? 'link' : 'private' });
    }
    for (const sh of m.shelves) for (const p of sh.packs) {
      out.push({ space: sh.id, pack: p.name, title: nice(p.name), summary: p.summary || '', kind: 'skill', verification: p.verification, group: sh.category || '', shelf: shelfName(sh),
        visibility: sh.share === 'public' ? 'public' : sh.share === 'link' ? 'link' : 'private' });
    }
    const order = new Map();
    catsOf().forEach((c, ci) => c.packs.forEach((k, pi) => order.set(k, ci * 10000 + pi)));
    out.forEach((it, i) => { it.k = keyOf(it.space, it.pack); it.cat = catOf(it.k); it.rank = order.has(it.k) ? order.get(it.k) : 1e6 + i; });
    return out;
  }
  const TYPE = { app: 'App', skill: 'Skill', api: 'API' };
  function filtered(items) {
    const q = S.q.trim().toLowerCase();
    let xs = items.filter((it) => (!S.cat || (S.cat === '_other' ? !it.cat : it.cat && it.cat.id === S.cat)) && (!S.type || it.kind === S.type) && (!S.label || labelsOf(it.k).includes(S.label))
      && (!q || [it.pack, it.title, it.summary, it.shelf, it.group, it.cat && it.cat.title, ...labelsOf(it.k)].filter(Boolean).join(' ').toLowerCase().includes(q)));
    xs = xs.slice().sort(S.sort === 'az' ? (a, b) => a.title.localeCompare(b.title) : (a, b) => a.rank - b.rank);
    return xs;
  }
  const filtering = () => !!(S.q.trim() || S.cat || S.type || S.label);
  function syncUrl() {
    const u = new URL(location.href);
    for (const [k, v] of [['q', S.q.trim()], ['category', S.cat], ['label', S.label || ''], ['type', S.type], ['sort', S.sort]]) { if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); }
    history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams : '') + u.hash);
  }
  function readUrl() {
    const q = new URLSearchParams(location.search);
    S.q = q.get('q') || ''; S.cat = q.get('category') || ''; S.label = q.get('label') || null; S.type = TYPE[q.get('type')] ? q.get('type') : ''; S.sort = q.get('sort') === 'az' ? 'az' : '';
  }
  const rerender = () => { S.more = 0; syncUrl(); render(); };

  // one card: the picture on top (a live preview on hover or tap when the pack has one), then name, category, labels, actions
  function thumbCard(it, m, big) {
    const owner = isOwner();
    const t = thumbOf(it);
    const a = it.app;
    const im = (t && t.thumb) || (a ? (asset(a.image, 'image') || (a.run && a.run.launcher ? asset(a.run.launcher, 'image') : null)) : null);
    const href = '/@' + S.handle + '/' + it.pack;
    const shot = el('a', { class: 'tc-shot' + (im ? '' : ' type'), href, 'aria-label': it.title, tabindex: '-1' });
    if (im) shot.append(img(im, 's', it.title));
    else shot.append(el('span', { class: 'tc-tt', text: it.title }), it.summary ? el('span', { class: 'tc-ts', text: it.summary }) : null);
    shot.append(el('span', { class: 'tc-kind', text: TYPE[it.kind] }));
    const live = t && t.live;
    if (live) {
      let timer = null, fr = null;
      const on = () => { if (fr) return; fr = el('iframe', { class: 'tc-live', src: live, sandbox: 'allow-scripts', loading: 'lazy', referrerpolicy: 'no-referrer', tabindex: '-1', title: it.title + ' live preview', 'aria-hidden': 'true' }); fr.style.setProperty('--k', String(shot.clientWidth / 1280)); shot.append(fr); shot.classList.add('is-live'); };
      const off = () => { clearTimeout(timer); if (fr) { fr.remove(); fr = null; } shot.classList.remove('is-live'); };
      shot.addEventListener('mouseenter', () => { timer = setTimeout(on, 350); });
      shot.addEventListener('mouseleave', off);
      shot.append(el('button', { class: 'tc-lv', type: 'button', 'aria-label': 'Live preview of ' + it.title, onclick: (e) => { e.preventDefault(); e.stopPropagation(); if (fr) off(); else on(); } }, el('i'), 'Live'));
    }
    const meta = [it.cat ? it.cat.title : (it.kind === 'skill' ? it.shelf : null), LEVEL[it.verification] || null, owner && it.visibility !== 'public' ? (it.visibility === 'link' ? 'By link' : 'Only you') : null].filter(Boolean);
    const prompt = a ? promptFor(a) : packPrompt(it.space, { name: it.pack });
    const c = el('article', { class: 'tc' + (big ? ' big' : ''), 'data-pin': it.pack, 'data-kind': it.kind }, shot,
      el('div', { class: 'tc-b' },
        el('h3', null, el('a', { href, text: it.title })),
        meta.length ? el('p', { class: 'tc-m', text: meta.join(' · ') }) : null,
        big ? altLine(a, 'tc-alt') : null,
        big && it.summary ? el('p', { class: 'tc-s', text: it.summary }) : null,
        chips(it.k),
        el('div', { class: 'acts' },
          el('button', { class: 'tb', type: 'button', onclick: () => copy(prompt, 'Prompt copied. Paste it to your agent.') }, icon('i-copy'), 'Agent prompt'),
          owner ? el('button', { class: 'tb', type: 'button', 'data-edit': it.pack, onclick: () => packSheet(it.space, it.pack) }, 'Edit') : null,
          owner && isPinned(it.space, it.pack) && big ? el('button', { class: 'tb', type: 'button', 'data-unpin': it.pack, onclick: () => setPin(it.space, it.pack, false) }, 'Take out') : null,
          el('span', { class: 'sp' }),
          a ? runBtn(a) : null)));
    return c;
  }

  // Favourites: a row that moves on by itself (arrows, swipe; stops while you hover or focus it; still for reduced motion)
  function favSection(m, items) {
    const favs = pinsOf().map((p) => items.find((it) => it.space === p.space && it.pack === p.pack)).filter(Boolean);
    if (!favs.length || filtering()) return null;
    const track = el('div', { class: 'fav-track', tabindex: '0', 'aria-label': pinRow().title }, favs.map((it) => thumbCard(it, m, true)));
    const step = (d) => {
      const card = track.querySelector('.tc');
      const w = card ? card.getBoundingClientRect().width + 22 : track.clientWidth;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      if (d > 0 && end) track.scrollTo({ left: 0, behavior: 'smooth' });
      else track.scrollBy({ left: d * w, behavior: 'smooth' });
    };
    const sec = el('section', { class: 'fav', id: 'pinned', 'data-cat': 'pinned', 'aria-roledescription': 'carousel' },
      el('div', { class: 'packs-h' }, el('h2', { text: pinRow().title }), el('span', { class: 'sp' }),
        favs.length > 1 ? el('div', { class: 'fav-nav' },
          el('button', { class: 'tb', type: 'button', 'aria-label': 'Previous', onclick: () => step(-1), text: '←' }),
          el('button', { class: 'tb', type: 'button', 'aria-label': 'Next', onclick: () => step(1), text: '→' })) : null),
      track);
    clearInterval(S.favTimer);
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (favs.length > 1 && !still) {
      let hold = false;
      const stop = () => { hold = true; }, go = () => { hold = false; };
      for (const [ev, f] of [['mouseenter', stop], ['mouseleave', go], ['focusin', stop], ['focusout', go], ['touchstart', stop], ['pointerdown', stop]]) track.addEventListener(ev, f, { passive: true });
      S.favTimer = setInterval(() => { if (!hold && !document.hidden && document.body.contains(track)) step(1); }, 4500);
    }
    return sec;
  }

  // the filter bar: one search, category, labels, type, order; all of it in the address
  function filterBar(items) {
    const owner = isOwner();
    // a space with no public packs: say so, instead of a 'Search 0 packs' bar and empty menus (r5-packs-handle-page-empty-state-avatar-404)
    if (!items.length && !isOwner()) return el('p', { class: 'addr found-none', 'data-testid': 'space-no-packs', text: '@' + S.handle + ' has no public packs yet.' });
    const find = el('input', { class: 'find', type: 'search', placeholder: 'Search ' + items.length + ' packs', 'aria-label': 'Search packs', value: S.q,
      oninput: (e) => { S.q = e.target.value; clearTimeout(S.qt); S.qt = setTimeout(() => { rerender(); const f = document.querySelector('.bar .find'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }, 200); } });
    const cats = catsOf().filter((c) => items.some((it) => it.cat && it.cat.id === c.id));
    const sel = (label, value, opts, set) => el('label', { class: 'fsel' }, el('span', { text: label }),
      el('select', { 'aria-label': label, onchange: (e) => { set(e.target.value); rerender(); } }, opts.map(([v, t]) => el('option', { value: v, text: t, selected: v === value }))));
    const labels = [...new Set(items.flatMap((it) => labelsOf(it.k)))].sort();
    const kinds = ['app', 'skill', 'api'].filter((k) => items.some((it) => it.kind === k));
    return el('div', { class: 'bar' }, el('div', { class: 'bar-in' }, find,
      sel('Category', S.cat, [['', 'All'], ...cats.map((c) => [c.id, c.title]), ...(items.some((it) => !it.cat) ? [['_other', 'Other']] : [])], (v) => { S.cat = v; }),
      labels.length ? sel('Labels', S.label || '', [['', 'All'], ...labels.map((x) => [x, x])], (v) => { S.label = v || null; }) : null,
      kinds.length > 1 ? sel('Type', S.type, [['', 'All'], ...kinds.map((k) => [k, TYPE[k] + 's'])], (v) => { S.type = v; }) : null,
      sel('Order', S.sort, [['', 'As arranged'], ['az', 'A to Z']], (v) => { S.sort = v; }),
      filtering() ? el('button', { class: 'quiet', type: 'button', onclick: () => { S.q = ''; S.cat = ''; S.type = ''; S.label = null; rerender(); }, text: 'Clear' }) : null,
      owner ? el('span', { class: 'sp' }) : null,
      owner ? el('button', { class: 'tb', type: 'button', 'data-act': 'arrange', onclick: () => arrangeSheet() }, 'Arrange page') : null,
      owner ? el('button', { class: 'tb', type: 'button', 'data-act': 'seo', onclick: () => seoSheet() }, 'Search and sharing') : null));
  }

  // the grid: by the owner's categories when nothing is filtered (8 each, then "All"), else one grid of what matches
  function gridSections(m, items) {
    const PAGE = 24;
    const grid = (xs) => el('div', { class: 'tgrid' }, xs.map((it) => thumbCard(it, m)));
    const moreBtn = (shown, total, onMore) => total > shown ? el('button', { class: 'go more', type: 'button', onclick: onMore }, el('span', { text: 'Show more (' + (total - shown) + ')' })) : null;
    if (filtering() || S.sort) {
      const xs = filtered(items);
      const n = PAGE * (S.more + 1);
      const head = el('div', { class: 'packs-h' }, el('h2', { text: S.cat ? (S.cat === '_other' ? 'Other packs' : ((catsOf().find((c) => c.id === S.cat) || {}).title || 'Packs')) : 'Packs' }), el('span', { class: 'addr', text: xs.length + (xs.length === 1 ? ' pack' : ' packs') }));
      if (!xs.length) return [el('section', { class: 'tsec' }, head, el('p', { class: 'addr found-none', text: 'Nothing here matches. ' }, el('button', { class: 'quiet', type: 'button', onclick: () => { S.q = ''; S.cat = ''; S.type = ''; S.label = null; rerender(); }, text: 'Clear' })))];
      return [el('section', { class: 'tsec', id: 'packs' }, head, grid(xs.slice(0, n)), moreBtn(n, xs.length, () => { S.more += 1; render(); }))];
    }
    const out = [];
    for (const c of catsOf()) {
      const xs = filtered(items).filter((it) => it.cat && it.cat.id === c.id);
      if (!xs.length) { if (isOwner()) out.push(el('section', { class: 'tsec cat', 'data-cat': c.id }, el('div', { class: 'packs-h' }, el('h2', { text: c.title })), el('p', { class: 'addr cat-empty', text: 'Empty. Use Edit on a pack to put it here.' }))); continue; }
      const lay = c.layout || 'grid';
      const body = lay === 'list' ? el('ul', { class: 'rows cat-list' + (isOwner() ? ' own' : '') }, xs.slice(0, 8).map((it) => listRow({ space: it.space, pack: it.pack, summary: it.summary, app: it.app })))
        : el('div', { class: lay === 'row' ? 'tgrid row' : 'tgrid' }, xs.slice(0, lay === 'row' ? 12 : 8).map((it) => thumbCard(it, m)));
      out.push(el('section', { class: 'tsec cat', id: 'c-' + c.id, 'data-cat': c.id, 'data-layout': lay, 'data-orient': c.orient || 'landscape' },
        el('div', { class: 'packs-h' }, el('h2', { text: c.title }), el('span', { class: 'addr', text: xs.length + (xs.length === 1 ? ' pack' : ' packs') }), el('span', { class: 'sp' }),
          xs.length > 8 ? el('a', { class: 'quiet', href: '?category=' + encodeURIComponent(c.id), onclick: (e) => { e.preventDefault(); S.cat = c.id; rerender(); scrollTo({ top: 0 }); }, text: 'All ' + xs.length }) : null),
        body));
    }
    const rest = filtered(items).filter((it) => !it.cat);
    if (rest.length) {
      const n = PAGE * (S.more + 1);
      out.push(el('section', { class: 'tsec', id: 'packs' }, el('div', { class: 'packs-h' }, el('h2', { text: catsOf().length ? 'More packs' : 'Packs' }), el('span', { class: 'addr', text: rest.length + (rest.length === 1 ? ' pack' : ' packs') })),
        grid(rest.slice(0, n)), moreBtn(n, rest.length, () => { S.more += 1; render(); })));
    }
    return out;
  }

  // the owner's tools that are not about looks: apps (who sees them, add one) and shelves (visibility, sharing)
  function manageSection(m) {
    if (!isOwner()) return null;
    const d = el('details', { class: 'manage', id: 'manage' }, el('summary', null, el('span', { text: 'Manage apps and shelves' }), el('span', { class: 'addr', text: 'who sees what, sharing, add an app' })));
    let done = false;
    d.addEventListener('toggle', () => { if (done || !d.open) return; done = true; d.append(...[appsSection(m), packsSection(m)].filter(Boolean)); });
    return d;
  }

  // ---------------------------------------------------------------- the page
  function nav() {
    const r = document.getElementById('navR');
    r.replaceChildren();
    if (S.me) {
      r.append(el('a', { class: 'me', href: '/u/' + S.me.handle, text: '@' + S.me.handle }), el('button', { class: 'quiet', type: 'button', onclick: () => signOut(), text: 'Sign out' }));
    } else {
      r.append(el('a', { class: 'quiet', href: '/spaces', text: 'Spaces' }), el('a', { class: 'go', href: '/u' }, icon('mark'), el('span', { text: 'Your space' })));
    }
  }

  function invitesBar() {
    const xs = (S.own && isOwner() && S.own.invites) || [];
    if (!xs.length) return null;
    return el('div', { class: 'invites' }, xs.map((i) => el('span', null, '@' + i.sender + ' invited you to ' + i.target + ' ',
      el('button', { type: 'button', onclick: () => act(() => authed('/v1/web/space/accept', { invite: i.id }), () => 'Joined.') }, 'Accept'), ' ',
      el('button', { class: 'no', type: 'button', onclick: () => act(() => authed('/v1/web/space/decline', { invite: i.id }), () => 'Declined.') }, 'Decline'))));
  }

  function render() {
    nav();
    const m = model();
    const d = S.own || S.pub;
    document.title = '@' + S.handle + (d.display_name ? ' (' + d.display_name + ')' : '') + ' · LogicPacks';
    const items = S.focus ? [] : allItems(m);
    root.replaceChildren(...[...(S.focus ? [unreviewedBar(), packPage(m)] : [unreviewedBar(), notOpenBar(), hero(m), invitesBar(), listingBar(), favSection(m, items), filterBar(items), ...gridSections(m, items),
      isOwner() && !m.apps.length ? appsSection(m) : null, manageSection(m)]),
      el('footer', { class: 'foot' }, el('a', { href: '/', text: 'logicpacks.io' }), el('a', { href: '/@' + S.handle + '.md', text: 'For agents: .md' }), el('a', { href: '/@' + S.handle + '.json', text: '.json' }),
        S.me ? null : el('a', { href: '/u', text: 'Claim your own space' }))].filter(Boolean));
    root.dataset.view = S.focus ? 'pack' : isOwner() ? 'owner' : 'public';
    root.dataset.ready = '1';
  }

  // run a change, then reload the owner's view from the registry (the registry is the truth)
  async function act(fn, said) {
    try {
      const r = await fn();
      await loadOwn();
      render();
      const msg = said && said(r || {});
      if (msg) toast(msg);
      return r;
    } catch (e) { toast(e.message); return null; }
  }

  // ---------------------------------------------------------------- sheets
  function openSheet(card) {
    const close = () => { sheet.hidden = true; sheet.replaceChildren(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    card.prepend(el('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: close }, icon('i-x')));
    sheet.replaceChildren(card);
    sheet.hidden = false;
    sheet.onclick = (e) => { if (e.target === sheet) close(); };
    document.addEventListener('keydown', esc);
    const f = card.querySelector('input, select, button:not(.x)');
    if (f) f.focus();
    return close;
  }

  function shareSheet(t) {
    const sh = S.own.shelves.find((x) => x.id === t.space) || t.shelf;
    const target = t.pack ? t.space + '/' + t.pack : t.space;
    const err = el('p', { class: 'err' });
    const input = el('input', { class: 'in mono', placeholder: '@handle', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Their handle' });
    const role = el('select', { class: 'in', 'aria-label': 'What they can do' }, el('option', { value: 'viewer', text: 'Can open it' }), el('option', { value: 'editor', text: 'Can change it' }));
    const whole = !t.pack;   // changing packs is for editors of a whole space; one shared pack can only be opened
    const list = el('ul', { class: 'people' });
    const linkbox = el('div', { class: 'linkbox', hidden: true });
    const body = { space: t.space, ...(t.pack ? { pack: t.pack } : {}) };
    const drawPeople = () => {
      const cur = S.own.shelves.find((x) => x.id === t.space) || sh;
      const rows = [];
      const pk = t.pack && cur.packs.find((p) => p.name === t.pack);
      for (const h of (pk ? pk.shared_with : [])) rows.push([h, 'can open it']);
      for (const mbr of cur.members || []) rows.push([mbr.handle, t.pack ? 'whole shelf, ' + mbr.role : mbr.role]);
      for (const p of cur.pending || []) if (p.target === target) rows.push([p.to, 'invited, not joined yet']);
      list.replaceChildren(...rows.map(([h, r]) => el('li', null, '@' + h, el('span', { class: 'r', text: r }),
        el('button', { type: 'button', 'aria-label': 'Remove @' + h, onclick: async () => { await act(() => authed('/v1/web/space/uninvite', { ...body, handle: h }), () => '@' + h + ' removed.'); drawPeople(); } }, icon('i-x')))));
    };
    const invite = async (e) => {
      e.preventDefault();
      err.textContent = '';
      const h = input.value.trim().replace(/^@/, '').toLowerCase();
      if (!HANDLE.test(h)) { err.textContent = 'Type their LogicPacks handle, like @sara.'; return; }
      try {
        await authed('/v1/web/space/invite', { ...body, handle: h, role: whole ? role.value : 'viewer' });
        input.value = '';
        await loadOwn(); render(); drawPeople();
        toast('@' + h + ' is invited. They see it once they accept.');
      } catch (x) { err.textContent = x.message; }
    };
    const mkLink = async () => {
      try {
        const r = await authed('/v1/web/space/link', { ...body, role: whole ? role.value : 'viewer' });
        linkbox.hidden = false;
        linkbox.replaceChildren(r.url, ' ', el('span', { class: 'lead', text: whole && role.value === 'editor' ? 'Who joins can change it. ' : 'Who joins can open it. ' }), el('button', { class: 'tb', type: 'button', onclick: () => copy(r.url, 'Link copied') }, icon('i-copy'), 'Copy'));
        await loadOwn(); render();
      } catch (x) { err.textContent = x.message; }
    };
    drawPeople();
    openSheet(el('div', { class: 'card', role: 'dialog', 'aria-label': 'Share ' + t.title },
      el('h2', { text: 'Share ' + t.title }),
      el('form', { class: 'inv-row' + (whole ? ' who' : ''), onsubmit: invite }, input, whole ? role : null, el('button', { class: 'go ink', type: 'submit' }, el('span', { text: 'Invite' }))),
      err, list,
      el('div', { class: 'foot-r' }, el('button', { class: 'tb', type: 'button', onclick: mkLink }, icon('g-link'), 'Make a join link'), el('span', { class: 'sp' }),
        sh && sh.url ? el('button', { class: 'tb', type: 'button', onclick: () => copy(sh.url, 'Page link copied') }, icon('i-copy'), 'Copy page link') : null),
      linkbox));
  }

  function profileSheet() {
    const d = S.own;
    const name = el('input', { class: 'in', maxlength: 60, value: d.display_name || '', placeholder: 'Your name or company' });
    const bio = el('input', { class: 'in', maxlength: 160, value: d.bio || '', placeholder: 'One line about what you make' });
    const err = el('p', { class: 'err' });
    let close;
    const save = async (e) => {
      e.preventDefault();
      const r = await act(() => authed('/v1/web/space/profile', { display_name: name.value, bio: bio.value }), () => 'Saved.');
      if (r) close();
    };
    close = openSheet(el('form', { class: 'card', onsubmit: save }, el('h2', { text: 'Who is @' + S.handle + '?' }), el('label', null, 'Name', name), el('label', null, 'One line', bio), err,
      el('div', { class: 'foot-r' }, el('span', { class: 'sp' }), el('button', { class: 'go ink', type: 'submit' }, el('span', { text: 'Save' })))));
  }

  function addSheet(code) {
    if (!code) { const a = document.getElementById('add'); if (a) { a.scrollIntoView({ behavior: 'smooth', block: 'center' }); const b = a.querySelector('button'); if (b) b.focus({ preventScroll: true }); return; } }
    const backs = model().apps.filter((a) => a.role === 'backend');
    let role = 'app', vis = 'private';
    const name = el('input', { class: 'in', maxlength: 60, placeholder: 'What people will call it', required: true });
    const repo = el('input', { class: 'in mono', placeholder: 'https://github.com/you/app', required: true, inputmode: 'url', autocapitalize: 'off', spellcheck: 'false' });
    const port = el('input', { class: 'in mono', placeholder: '3000', inputmode: 'numeric', required: true });
    const out = el('input', { class: 'in', maxlength: 120, placeholder: 'What it gets done, in a few words' });
    const api = el('input', { class: 'in mono', placeholder: 'https://… where your backend answers', inputmode: 'url', autocapitalize: 'off', spellcheck: 'false' });
    const back = el('select', { class: 'in' }, el('option', { value: '', text: 'No backend' }), backs.map((b) => el('option', { value: b.space + '/' + b.pack, text: b.title })));
    const keys = el('input', { type: 'checkbox' });
    const err = el('p', { class: 'err' });
    const roleRow = el('div'), visRow = el('div'), extra = el('div');
    const cli = el('pre', { class: 'cli' });
    const draw = () => {
      const rb = (k, label) => el('button', { type: 'button', 'aria-pressed': String(role === k), onclick: () => { role = k; if (k === 'backend') vis = 'private'; draw(); } }, el('span', { text: label }));
      roleRow.replaceChildren(el('div', { class: 'seg', role: 'group', 'aria-label': 'Kind' }, rb('app', 'App'), rb('frontend', 'Front end'), rb('backend', 'Backend')));
      visRow.replaceChildren(seg(vis, false, (k) => { vis = k; draw(); }, { lock: role === 'backend' }));
      extra.replaceChildren(...(role === 'backend' ? [el('label', null, 'API address (kept private)', api)] : role === 'frontend' ? [el('label', null, 'Its backend (stays private)', back)] : []));
      cli.textContent = '# or from your terminal, with an app: block in pack.yaml\nlogicpacks push .' + (vis === 'public' ? ' --public' : '');
    };
    let close;
    const save = async (e) => {
      e.preventDefault();
      err.textContent = '';
      const app = { title: name.value.trim(), role, run: { repo: repo.value.trim(), port: Number(port.value) }, ...(out.value.trim() ? { outcome: out.value.trim() } : {}), ...(keys.checked ? { keys: 'managed' } : {}) };
      if (role === 'backend' && api.value.trim()) app.api = { url: api.value.trim() };
      if (role === 'frontend' && back.value) app.backend = back.value;
      try {
        await authed('/v1/web/space/app', { visibility: vis, app });
        await loadOwn(); render(); close();
        toast(app.title + ' is in your space.');
      } catch (x) { err.textContent = x.message; }
    };
    draw();
    close = openSheet(el('form', { class: 'card wide', onsubmit: save }, el('h2', { text: 'Your own code' }),
      el('label', null, 'Name', name), el('div', { class: 'two' }, el('label', null, 'Repo with a compose.yaml', repo), el('label', null, 'Port', port)),
      el('label', null, 'Outcome', out), el('label', null, 'Kind'), roleRow, extra,
      el('label', { style: 'display:flex;align-items:center;gap:10px' }, keys, 'Use LogicPacks keys (no key setup for the person running it)'),
      el('label', null, 'Who can see it'), visRow, err, cli,
      el('div', { class: 'foot-r' }, el('span', { class: 'sp' }), el('button', { class: 'go ink', type: 'submit' }, icon('mark'), el('span', { text: 'Add to my space' })))));
  }

  // ---------------------------------------------------------------- the door: claim a handle or sign in
  let tsToken = '', tsId = null;
  function turnstile(box) {
    if (OWN_API) return;   // a local registry has no human check
    const draw = () => { try { tsId = window.turnstile.render(box, { sitekey: TURNSTILE, theme: 'dark', callback: (t) => { tsToken = t; }, 'expired-callback': () => { tsToken = ''; } }); } catch { /* */ } };
    if (window.turnstile) return draw();
    const s = el('script', { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', async: true });
    s.onload = draw;
    document.head.append(s);
  }
  const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

  function door(mode, preset) {
    document.getElementById('navR').replaceChildren();
    document.title = (mode === 'claim' ? 'Claim your space' : 'Open your space') + ' · LogicPacks';
    const input = el('input', { name: 'handle', value: preset || '', placeholder: 'you', autocomplete: 'username', autocapitalize: 'off', spellcheck: 'false', maxlength: 60, 'aria-label': 'Your handle', size: 4 });
    const pw = el('input', { class: 'field', type: 'password', name: 'password', placeholder: mode === 'claim' ? 'Password, 12 characters or more' : 'Password', autocomplete: mode === 'claim' ? 'new-password' : 'current-password', minlength: mode === 'claim' ? 12 : 1, required: true, 'aria-label': 'Password' });
    const hint = el('p', { class: 'hint' });
    const err = el('p', { class: 'err', role: 'alert' });
    const ts = el('div', { class: 'ts' });
    let free = false, checkT;
    const fit = () => { input.style.width = Math.max(3, input.value.length || 3) * 0.66 + 0.2 + 'em'; };
    const signinLink = (h) => el('button', { class: 'quiet', type: 'button', style: 'margin-left:10px', text: 'Sign in', onclick: () => door('signin', h) });
    // "x is @y's space": the name belongs to someone, so it is never offered for claiming.
    const owned = (n, w) => { hint.className = 'hint no'; hint.replaceChildren(icon('g-private'), (w.via === 'alias' ? n + ' is @' + w.handle + "'s space." : '@' + w.handle + ' is taken.'), signinLink(w.handle)); };
    const check = () => {
      const h = input.value = typed(input.value);   // dots are kept: waleeds.world must not turn into another name
      fit();
      clearTimeout(checkT);
      free = false;
      if (mode !== 'claim') { hint.className = 'hint'; hint.replaceChildren(); return; }
      if (!h) { hint.className = 'hint'; hint.replaceChildren('Letters, digits and _. This is your address.'); return; }
      checkT = setTimeout(async () => {
        try {
          const w = await who(h);
          if (input.value !== h) return;
          if (w) return owned(h, w);
          if (!HANDLE.test(h)) { hint.className = 'hint'; hint.replaceChildren(/[.-]/.test(h) ? 'A handle has letters, digits and _ only. No dots.' : '3 to 30 characters, starting with a letter.'); return; }
          const r = await get('/v1/handles/check?handle=' + encodeURIComponent(h));
          if (input.value !== h) return;
          free = !!r.available;
          hint.className = 'hint ' + (free ? 'ok' : 'no');
          hint.replaceChildren(icon(free ? 'g-public' : 'g-private'), free ? '@' + h + ' is free' : (r.reason === 'taken' ? '@' + h + ' is taken' : '@' + h + ' is not available'));
        } catch { /* the claim itself will say */ }
      }, 260);
    };
    input.addEventListener('input', check);
    // Sign-in: the typed name -> the account it means, and how that account can sign in. Says the next step, never "sign up",
    // for a space that exists. Returns the handle to sign in as, or null after writing the reason.
    const account = async (need) => {
      const n = typed(input.value);
      if (n.length < 3) { err.textContent = 'Type your handle first.'; input.focus(); return null; }
      let w;
      try { w = await who(n); } catch { err.textContent = 'Could not reach LogicPacks. Try again.'; return null; }
      if (!w) { err.textContent = 'No space at ' + (HANDLE.test(n) ? '@' : '') + n + '. Check the spelling.'; input.focus(); return null; }
      if (w.handle !== n) { hint.className = 'hint ok'; hint.replaceChildren(icon('g-public'), n + ' is @' + w.handle); }
      const s = w.web_signin || {};
      if (!s.password && !s.passkey) { err.textContent = 'This space has no web sign-in yet. Run: logicpacks space web'; return null; }
      if (need === 'password' && !s.password) { err.textContent = 'This space signs in with a passkey. Tap "Use a passkey".'; return null; }
      if (need === 'passkey' && !s.passkey) { err.textContent = 'This space has no passkey yet. Use the password.'; return null; }
      return w.handle;
    };
    const submit = async (e) => {
      e.preventDefault();
      err.textContent = '';
      const btn = e.submitter;
      if (btn) btn.disabled = true;
      let h = typed(input.value);
      if (mode === 'claim') {
        let w = null;
        try { w = await who(h); } catch { /* the claim itself will say */ }
        if (w) { owned(h, w); if (btn) btn.disabled = false; return; }
        if (!HANDLE.test(h)) { err.textContent = 'Type a handle: 3 to 30 characters, letters, digits and _, starting with a letter.'; input.focus(); if (btn) btn.disabled = false; return; }
      } else {
        h = await account('password');
        if (!h) { if (btn) btn.disabled = false; return; }
      }
      try {
        const r = mode === 'claim'
          ? await post('/v1/web/signup', { handle: h, method: 'password', password: pw.value, turnstile: tsToken })
          : await post('/v1/web/login', { handle: h, password: pw.value, turnstile: tsToken });
        saveMe({ token: r.token, handle: r.handle, rid: r.rid, method: r.method });
        location.href = '/u/' + r.handle;
      } catch (x) {
        err.textContent = x.message;
        if (btn) btn.disabled = false;
        if (tsId !== null && window.turnstile) { try { window.turnstile.reset(tsId); } catch { /* */ } tsToken = ''; }
      }
    };
    const passkey = async () => {
      err.textContent = '';
      const h = await account('passkey');
      if (!h) return;
      try {
        const o = await post('/v1/web/login', { handle: h, method: 'passkey' });
        const a = await navigator.credentials.get({ publicKey: { rpId: o.options.rp_id, challenge: unb64u(o.options.challenge), userVerification: 'required',
          allowCredentials: o.options.allow.map((id) => ({ type: 'public-key', id: unb64u(id) })), timeout: 120000 } });
        const r = await post('/v1/web/login/passkey', { presence: o.presence, credential: { id: b64u(a.rawId), clientDataJSON: b64u(a.response.clientDataJSON), authenticatorData: b64u(a.response.authenticatorData), signature: b64u(a.response.signature) } });
        saveMe({ token: r.token, handle: r.handle, rid: r.rid, method: r.method });
        location.href = '/u/' + r.handle;
      } catch (x) { err.textContent = x.name === 'NotAllowedError' ? 'The passkey was not used.' : x.message; }
    };
    const form = el('form', { onsubmit: submit, novalidate: true },
      el('h1', { class: 'claim' }, el('span', { class: 'pre', text: SITE + '/@' }), input),
      hint,
      el('div', { class: 'door-row' }, pw,
        el('button', { class: 'go big', type: 'submit' }, icon('mark'), el('span', { text: mode === 'claim' ? 'Claim it' : 'Open my space' })),
        mode === 'claim' ? null : el('button', { class: 'quiet', type: 'button', onclick: passkey, text: 'Use a passkey' })),
      ts, err,
      el('div', { class: 'door-row' },
        el('button', { class: 'quiet', type: 'button', text: mode === 'claim' ? 'I have a handle' : 'Claim a new handle', onclick: () => door(mode === 'claim' ? 'signin' : 'claim', mode === 'claim' ? input.value : '') }),
        mode === 'claim' ? null : el('span', { class: 'addr', style: 'margin:0', text: 'From the CLI: logicpacks space web' }),
        mode !== 'claim' && preset ? el('a', { class: 'quiet', href: '/@' + preset, text: 'See the public page' }) : null));
    root.replaceChildren(el('section', { class: 'door' }, form));
    root.dataset.view = 'door-' + mode;
    root.dataset.ready = '1';
    turnstile(ts);
    check();
    (preset && mode !== 'claim' ? pw : input).focus();
  }

  function nobody(h, free) {
    nav();
    document.title = 'No one here · LogicPacks';
    root.replaceChildren(el('section', { class: 'door nf' }, el('div', { style: 'width:100%;max-width:1100px;margin:0 auto' },
      el('h1', { class: 'claim' }, el('span', { class: 'pre', text: '@' }), el('span', { style: 'color:#86efac', text: h })),
      el('p', { class: 'hint ' + (free ? 'ok' : ''), style: 'font-size:15px' }, free ? [icon('g-public'), 'No one has this handle yet.'] : 'No one here.'),
      el('div', { class: 'door-row' }, free ? el('a', { class: 'go big', href: '/u?claim=' + encodeURIComponent(h) }, icon('mark'), el('span', { text: 'Claim @' + h })) : el('a', { class: 'go big', href: '/u' }, icon('mark'), el('span', { text: 'Claim your space' }))))));
    root.dataset.view = 'nobody';
    root.dataset.ready = '1';
  }

  // The registry did not answer (not the same as "nobody has this address"): say so and let the visitor try again.
  function failed() {
    nav();
    document.title = 'Could not load this space · LogicPacks';
    const again = el('button', { class: 'go big', type: 'button', onclick: () => { again.disabled = true; root.dataset.ready = ''; boot2(); } }, icon('mark'), el('span', { text: 'Try again' }));
    root.replaceChildren(el('section', { class: 'door nf' }, el('div', { style: 'width:100%;max-width:1100px;margin:0 auto' },
      el('h1', { class: 'claim', style: 'font-size:clamp(34px,6vw,84px)', text: 'Could not load this space.' }),
      el('p', { class: 'hint', style: 'font-size:15px', text: 'Try again.' }),
      el('div', { class: 'door-row' }, again))));
    root.dataset.view = 'error';
    root.dataset.ready = '1';
  }

  // ---------------------------------------------------------------- loading
  async function loadPublic(h) {
    const shelf = new URLSearchParams(location.search).get('shelf');
    try {
      return await get('/v1/web/space/' + h + (shelf ? '?shelf=' + encodeURIComponent(shelf) : ''));
    } catch (e) {
      if (e.status !== 404) throw e;
    }
    // spaces pages are not on for this handle yet: the plain public profile (packs, no apps)
    const p = await get('/v1/users/' + h + '/profile');
    return { handle: p.handle, display_name: p.display_name, bio: p.bio, since: p.since, apps: [],
      shelves: (p.public_spaces || []).filter((s) => s.packs && s.packs.length).map((s) => ({ id: s.id, title: s.title, category: s.category, packs: s.packs, visibility: 'public' })) };
  }
  async function loadOwn() {
    if (!S.me || S.me.handle !== S.handle) { S.own = null; return; }
    S.ownNote = null;
    try { S.own = await post('/v1/web/space', { token: S.me.token }); } catch (e) {
      S.own = null;
      if (e.status === 401) { S.me = null; try { localStorage.removeItem(KEY); } catch { /* */ } }
      // 404 'Spaces on the web are not open for @x yet.': say it to the owner instead of an empty space (e2e r1-packs-space-web-empty-page-404)
      else if (e.status === 404) S.ownNote = e.message;
    }
  }
  // Slots: credits and managed keys live in the gateway (/ai/v1/account/*, docs/managed-keys.md). It is asked with the web
  // session as a bearer; today it answers 401 to that, so nothing shows. Show only what answers in shape; never throw.
  async function loadSlots() {
    if (!isOwner()) return;
    const ask = (path) => fetch(API + path, { cache: 'no-store', headers: { Authorization: 'Bearer ' + S.me.token } }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const usd = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const [bal, toks] = await Promise.all([ask(SLOTS.balance), ask(SLOTS.tokens)]);
    if (bal && typeof bal.balance_usd === 'number') S.credits = { balance: usd(bal.balance_usd), used: typeof bal.used_30d_usd === 'number' ? usd(bal.used_30d_usd) : null };
    const list = Array.isArray(toks) ? toks : (toks && Array.isArray(toks.tokens) ? toks.tokens : []);
    if (bal && typeof bal.balance_usd === 'number') S.acct = { funded: bal.blocked !== true && bal.balance_usd > 0, packs: list.filter((t) => t && !t.revoked).map((t) => t.pack) };
    if (S.credits || S.acct) render();
  }
  async function loadHealth() {
    try {
      const c = new AbortController();
      setTimeout(() => c.abort(), 4000);
      const r = await fetch(HEALTH, { signal: c.signal, cache: 'no-store' });
      const j = await r.json();
      if (j && j.launch && typeof j.launch.up === 'boolean' && j.launch.up === false) { S.launchUp = false; if (S.pub) render(); }
    } catch { /* unknown: leave Run on; the launcher page itself says when it is busy */ }
  }

  async function boot2() {
    const embedded = (() => { try { return JSON.parse(document.getElementById('lp-space-data').textContent); } catch { return null; } })();
    const path = decodeURIComponent(location.pathname).replace(/\/+$/, '');
    const qs = new URLSearchParams(location.search);
    let m, handle = null, ownerDoor = false, alias = null;
    const lower = path.toLowerCase();
    S.focus = null;
    if ((m = lower.match(/^\/@([a-z][a-z0-9_]{2,29})\/([a-z0-9][a-z0-9-]{0,62})$/))) { handle = m[1]; S.focus = m[2]; }   // one pack: the address an owner hands out
    else if ((m = lower.match(/^\/@([a-z][a-z0-9_]{2,29})$/))) handle = m[1];
    else if ((m = lower.match(/^\/u\/([a-z][a-z0-9_]{2,29})$/))) { handle = m[1]; ownerDoor = true; }
    else if ((m = lower.match(/^\/(u\/|@)([a-z0-9-]+(\.[a-z0-9-]+)+)$/))) { alias = m[2]; ownerDoor = m[1] !== '@'; }
    // The name in the address goes through the same lookup as a typed one: an alias, with or without its dot, is its owner's space.
    const known = embedded && embedded.handle && embedded.data && (alias ? embedded.alias === alias : embedded.handle === handle);
    if (known) handle = embedded.handle;
    else if (alias || handle) {
      let w;
      try { w = await who(alias || handle); } catch { return failed(); }
      if (w && w.handle !== handle) { history.replaceState(null, '', (ownerDoor ? '/u/' : '/@') + w.handle + (S.focus ? '/' + S.focus : '')); }
      if (!w && alias) return nobody(alias, false);
      if (w) handle = w.handle;
    }
    if (!handle) {
      if (S.me && !qs.get('claim')) { location.replace('/u/' + S.me.handle); return; }
      return door(qs.get('claim') || !qs.get('signin') ? 'claim' : 'signin', typed(qs.get('claim')));
    }
    S.handle = handle;
    if (ownerDoor && (!S.me || S.me.handle !== handle)) {
      if (!S.me) return door('signin', handle);
    }
    try {
      S.pub = embedded && embedded.handle === handle && embedded.data ? embedded.data : await loadPublic(handle);
    } catch (e) {
      if (e.status === 404) {
        let free = false;
        try { free = !!(await get('/v1/handles/check?handle=' + handle)).available; } catch { /* */ }
        return nobody(handle, free);
      }
      return failed();
    }
    if (S.pub.handle && S.pub.handle !== handle) { S.handle = S.pub.handle; history.replaceState(null, '', (ownerDoor ? '/u/' : '/@') + S.handle + (S.focus ? '/' + S.focus : '') + location.search); }
    readUrl();
    await Promise.all([loadOwn(), loadAvatar(), loadThumbs()]);
    render();
    loadSlots();
    loadHealth();
    loadLive();
    loadRunKeys();
  }

  // An account that came in by the CLI link (or with a password) has no passkey yet: one tap adds it, and the next
  // sign-in is "Use a passkey" at /u/<handle>. Passkeys belong to logicpacks.io, so the button is only offered there.
  const pkDone = () => { try { return localStorage.getItem('lp-pk-' + S.me.handle) === '1'; } catch { return false; } };
  const canAddPasskey = () => !!(S.me && S.me.method !== 'passkey' && window.PublicKeyCredential && /(^|\.)logicpacks\.io$/.test(location.hostname) && !pkDone());
  async function addPasskey() {
    const done = () => { try { localStorage.setItem('lp-pk-' + S.me.handle, '1'); } catch { /* */ } render(); };
    try {
      const r = await post('/v1/web/passkey', { token: S.me.token });
      const o = r.options || r;
      const c = await navigator.credentials.create({ publicKey: {
        rp: { id: o.rp_id, name: 'LogicPacks' }, user: { id: unb64u(o.user_id), name: o.handle, displayName: '@' + o.handle },
        challenge: unb64u(o.challenge), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -8 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { userVerification: 'required', residentKey: 'preferred' }, attestation: 'none', timeout: 120000 } });
      await post('/v1/web/passkey', { token: S.me.token, presence: r.presence, credential: { id: b64u(c.rawId), clientDataJSON: b64u(c.response.clientDataJSON), attestationObject: b64u(c.response.attestationObject), name: 'browser' } });
      toast('Passkey added. Next time: Use a passkey.');
      done();
    } catch (x) {
      if (x && x.status === 409) { done(); return toast('You already have a passkey.'); }
      toast(x && (x.name === 'NotAllowedError' || x.name === 'AbortError') ? 'The passkey was not added.' : (x && x.message) || 'That did not work.');
    }
  }

  async function boot() {
    loadMe();
    try { S.catalog = await (await fetch('/space/catalog.json')).json(); } catch { /* cards fall back to the pack glyph */ }
    const t = (location.hash.match(/^#t=(lpw_[A-Za-z0-9_-]{20,80})$/) || [])[1];   // from `logicpacks space web`
    if (t) {
      history.replaceState(null, '', location.pathname + location.search);
      try { const meR = await post('/v1/web/me', { token: t }); saveMe({ token: t, handle: meR.handle, rid: meR.rid, method: meR.method }); } catch { toast('That sign-in link has expired. Run logicpacks space web again.'); }
    }
    boot2();
  }
  boot();
})();
