// The apps view: your apps as windows in a 3D fan; one switch folds them onto the pack. Any window opens the real app.
(async () => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- the apps ---------- */
  const DB = {
    plausible: { name: 'Plausible', alt: 'Google Analytics', img: 'assets/apps/plausible.png' },
    n8n: { name: 'n8n', alt: 'Zapier', img: 'assets/apps/n8n.png' },
    excalidraw: { name: 'Excalidraw', alt: 'Miro', img: 'assets/apps/excalidraw.png' },
    'umami-live': { name: 'Umami', alt: 'Google Analytics', img: 'assets/apps/umami-live.png' },
    'listmonk-dash': { name: 'listmonk', alt: 'Mailchimp', img: 'assets/apps/listmonk-dash.png' },
    twenty: { name: 'Twenty', alt: 'Salesforce', img: 'assets/apps/twenty.png' },
    wordpress: { name: 'WordPress', alt: 'Squarespace', img: 'assets/apps/wordpress.png' },
    openseo: { name: 'OpenSEO', alt: 'Semrush', img: 'assets/apps/openseo.png' },
    'listmonk-campaigns': { name: 'listmonk campaigns', alt: 'Mailchimp', img: 'assets/apps/listmonk-campaigns.png' },
  };
  // the machines: no product to compare with, so the first line says how they start
  const CARDS = (window.LPflags && window.LPflags.cards) || null, HIDE = new Set(((window.LPflags && window.LPflags.hide) || []).filter(k => k !== 'n8n'));   // n8n stays below the hero, as before
  for (const k of HIDE) delete DB[k];
  for (const [k, name, glyph] of [['python', 'Python', '>>>'], ['cyber', 'Cyber', '#'], ['terminal', 'Terminal', '$']]) if (CARDS && CARDS.includes(k)) DB[k] = { name, glyph, alt: '', say: ['10 hours a month free.', 'No sign-in.'], img: 'assets/apps/' + k + '.png', app: true, launch: 'https://machines.techrealm.online/?run=' + k };
  // what is really running: instances (apps.live.json) and the verified catalog (catalog.json). Neither has to exist.
  let hostUp = false, hostAt = 0, pnTok = null;
  const REACH = {}; const reach = u => REACH[u] || (REACH[u] = (() => { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 5000); return fetch(u, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal }).then(() => true, () => false).finally(() => clearTimeout(to)); })());
  const getJ = u => Promise.race([fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null), new Promise(r => setTimeout(() => r(null), 8000))]);
  const [liveJ, catJ, priceJ] = await Promise.all([getJ('apps.live.json'), getJ('catalog.json'), getJ('pricing.json'), Promise.race([probe(true), new Promise(r => setTimeout(r, 1800))])]);
  // our instances live on one host. Its edge serves an "offline" page when it is down, and that page must never show here:
  // nothing of ours is framed unless the status feed says the host is up (asked again whenever a window comes to the front).
  async function probe(force) { const now = Date.now(); if (!force && now - hostAt < 30000) return hostUp; hostAt = now;
    try { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 4000); const j = await (await fetch('https://status.logicpacks.io/api.json', { cache: 'no-store', signal: ctl.signal })).json(); clearTimeout(to); const ms = j?.machines || {}; hostUp = (ms.main || ms['main server'])?.now?.up === true; } catch (e) { hostUp = false; }
    return hostUp; }
  const liveOf = a => hostUp && a.live ? a.live : '', embedOf = liveOf, prevOf = liveOf, signOf = a => a.launch || '', openOf = signOf;
  // ONE way in for every app: the launcher route machines.techrealm.online/?run=<app> (sign in, then the app on the visitor's own machine). An app without that
  // route has no Open anywhere and no window in the default set; frames only ever come from our own demo hosts. Nothing links to a project's own website.
  const okRun = u => typeof u === 'string' && /^https:\/\/machines\.techrealm\.online\/\?run=[a-z0-9][a-z0-9:._\/-]*$/.test(u) ? u : '', okLive = u => typeof u === 'string' && !/-demo\./.test(u) && /^https:\/\/[a-z0-9-]+\.techrealm\.online(\/|$)/.test(u) ? u : '', LINE = (window.LPflags && window.LPflags.lineup) || null, NOTYET = LINE ? 'Coming soon' : 'Preview, not runnable yet';
  const okU = u => typeof u === 'string' && /^https?:\/\//.test(u) ? u : '', EXTRA = [], NARROW = matchMedia('(max-width: 760px)').matches;
  const dbKey = k => DB[k] ? k : Object.keys(DB).find(d => d.startsWith(k + '-')) || k;
  const CAT = (Array.isArray(catJ) ? catJ : []).filter(e => e && !HIDE.has(e.key) && e.status === 'verified' && typeof e.key === 'string' && typeof e.name === 'string')
    .map(e => ({ key: dbKey(e.key), name: e.name, alt_to: (Array.isArray(e.alt_to) ? e.alt_to : []).map(String), outcome: String(e.outcome || ''), category: String(e.category || ''), logo: typeof e.logo === 'string' ? e.logo : '', image: typeof e.image === 'string' ? e.image : '', url: okLive(e.url), launch: okRun(e.launch) }));
  for (const e of CAT) { let a = DB[e.key]; if (!a) { a = DB[e.key] = { name: e.name, alt: e.alt_to[0] || '', img: e.image || 'assets/apps/' + e.key + '.png' }; EXTRA.push(e.key); }
    if (e.alt_to[0]) a.alt = e.alt_to[0]; a.alts = e.alt_to; if (e.url) a.live = e.url; if (e.launch) a.launch = e.launch; }
  if (liveJ && typeof liveJ === 'object') for (const k in liveJ) { const v = liveJ[k]; if (HIDE.has(k) || !v || typeof v !== 'object' || !(v.app || okLive(v.url)) || (v.status && v.status !== 'live')) continue; let a = DB[k];
    if (!a) { if (!v.name) continue; a = DB[k] = { name: String(v.name), alt: '', img: 'assets/apps/' + k + '.png' }; EXTRA.push(k); }
    a.live = NARROW && okLive(v.url_mobile) ? v.url_mobile : okLive(v.url); a.app = true; if (okRun(v.launch)) a.launch = v.launch; if (v.after && typeof v.after === 'object') a.after = v.after; if (v.name) a.name = String(v.name); }
  // the line-up: an app outside it keeps its picture and its place, with no way to start it and no live frame
  const wayIn = k => !LINE ? 'Sign in' : LINE.guest.includes(k) ? 'Start' : LINE.signin.includes(k) ? 'Sign in' : '';
  for (const k in DB) { const a = DB[k]; a.route = !!(a.launch || a.app); a.way = a.launch ? wayIn(a.launch.split('run=')[1]) : ''; if (!a.way) { a.launch = ''; if (LINE) a.live = ''; } }
  // A product that costs nothing is never something we "replace". The rule is read from pricing.json: a compared product whose entry is free
  // ($0, a Free plan) is dropped; if the app has another product people pay for, that one is used; otherwise the app carries no comparison at all
  // (still found by its own name in search, never in the default windows, shelf, coin or hints).
  const nk = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ''), PRA = priceJ && Array.isArray(priceJ.apps) ? priceJ.apps.filter(a => a && typeof a.key === 'string') : [];
  const pYr = p => Number.isFinite(p.usd_per_year) ? p.usd_per_year : Number.isFinite(p.usd_per_month) ? p.usd_per_month * 12 : NaN, pFree = p => !!p && (pYr(p) === 0 || /^free\b/i.test(String(p.plan || '')) || p.billing === 'free');
  const FREE = new Set(['Google Analytics', 'Google Docs', 'Google Sheets', 'Google Forms', 'Google Drive', 'Google Search', 'Google Keep'].map(nk)), allFree = {}, payFor = {};
  for (const a of PRA) { const paid = (Array.isArray(a.paid) ? a.paid : []).filter(p => p && p.product), k = dbKey(a.key); paid.forEach(p => { if (pFree(p)) FREE.add(nk(p.product)); });
    allFree[k] = paid.length > 0 && paid.every(pFree); const pay = paid.find(p => !pFree(p) && p.verified === true && pYr(p) > 0); if (pay) payFor[k] = String(pay.product); }
  const isFree = n => FREE.has(nk(n)), DROPPED = [], PRICED = {};
  // ...and a product is only ever named with its real name and a verified list price behind it
  for (const a of PRA) for (const p of Array.isArray(a.paid) ? a.paid : []) if (p && p.product && p.verified === true && pYr(p) > 0 && !pFree(p)) PRICED[nk(p.product)] = String(p.product);
  const canon = n => { const x = nk(n); if (!x) return ''; if (PRICED[x]) return PRICED[x]; const k = Object.keys(PRICED).find(y => y.startsWith(x) || x.startsWith(y)); return k ? PRICED[k] : ''; };
  for (const k in DB) { const a = DB[k], had = a.alts && a.alts.length ? a.alts : a.alt ? [a.alt] : []; let keep = allFree[k] ? [] : had.filter(n => !isFree(n));
    if (PRA.length) keep = [...new Set(keep.map(canon).filter(Boolean))];
    if (!keep.length && had.length && payFor[k] && !isFree(payFor[k])) keep = [payFor[k]];
    if (had.length && keep.join() !== had.join()) DROPPED.push([k, had.filter(n => !keep.includes(n)), keep.join(', ')]);
    a.alts = keep; a.alt = keep[0] || ''; a.nocmp = had.length > 0 && !keep.length; }
  for (const e of CAT) e.alt_to = DB[e.key] ? DB[e.key].alts.slice() : e.alt_to.filter(n => !isFree(n));
  // screenshots are picked up when they exist (and are real captures, not thumbnails); until then a card carries its name
  const VER = Math.floor(Date.now() / 36e5), altSrc = n => 'assets/alt/' + String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.jpg?v=' + VER;
  // the paid product a card is paired with comes from one place: the catalog's alt_to order, first one we hold a real screenshot of
  const ALTIMG = new Set();
  // the comparison screenshots that exist in assets/alt/ (see SOURCES.md there). Only these are ever requested: add the name here when a file is added.
  const ALT_FILES = ['Salesforce', 'Semrush', 'Miro', 'Zapier', 'Mailchimp', 'Datadog', 'Wix'], ALT_HAS = new Set(ALT_FILES.map(n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-')));
  { const names = [...new Set(Object.values(DB).flatMap(a => a.alts && a.alts.length ? a.alts : a.alt ? [a.alt] : []))].filter(n => ALT_HAS.has(String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-'))), has = ALTIMG;
    await Promise.race([Promise.all(names.map(n => new Promise(r => { const im = new Image(); im.onload = () => { if (im.naturalWidth >= 960) has.add(n); r(); }; im.onerror = r; im.src = altSrc(n); }))), new Promise(r => setTimeout(r, 3000))]);
    for (const a of Object.values(DB)) { const pick = (a.alts || []).find(n => has.has(n)); if (pick) a.alt = pick; } } for (const k in DB) if (DB[k].img) DB[k].img += '?v=' + VER;
  const shotOf = (a, ok, bad) => { const im = new Image(); im.alt = a.name; im.draggable = false; im.onload = () => { if (im.naturalWidth >= 960) ok && ok(im); else { a.noimg = true; bad(im); } }; im.onerror = () => { a.noimg = true; bad(im); }; im.src = a.img; return im; };
  // what the paid product costs a year (pricing.json, another agent's file). Only verified prices are ever shown; only those of verified apps are added up.
  const nkey = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ''), PP = {}, PPV = {};   // PP: any verified list price (shown). PPV: of apps that are themselves verified (added up)
  if (priceJ && Array.isArray(priceJ.apps)) for (const e of priceJ.apps) { if (!e || !Array.isArray(e.paid)) continue;
    for (const p of e.paid) { if (!p || p.verified !== true || !p.product) continue; const y = Number.isFinite(p.usd_per_year) ? p.usd_per_year : Number.isFinite(p.usd_per_month) ? p.usd_per_month * 12 : NaN; if (y > 0) { PP[nkey(p.product)] = Math.max(PP[nkey(p.product)] || 0, y); if (e.status === 'verified') PPV[nkey(p.product)] = PP[nkey(p.product)]; } } }
  const usdOf = prod => { const n = nkey(prod); if (!n) return 0; if (PP[n]) return PP[n]; const k = Object.keys(PP).find(x => x.startsWith(n) || n.startsWith(x)); return k ? PP[k] : 0; };
  const money = usd => { let t = ''; try { t = window.LPcur ? window.LPcur.yr(usd) : ''; } catch (e) {} if (!t || /NaN/.test(t)) t = '$' + Math.floor(usd).toLocaleString('en'); return t + '/yr'; };   // local currency when it is known, US dollars otherwise: a price is never left out
  // a shared demo is a preview: after DEMO_S seconds of it being live in front of the visitor it is taken out of the page for good (this visit) and the way on is to sign in
  const DEMO_S = Math.max(1, +new URLSearchParams(location.search).get('demo_s') || 25), USED = (() => { try { return JSON.parse(sessionStorage.getItem('lp-demo') || '{}') || {}; } catch (e) { return {}; } })();
  const gated = k => (USED[k] || 0) >= DEMO_S;
  let valueUsd = 0;
  function gateBox(a) { const d = document.createElement('div'); d.className = 'gt'; const b = document.createElement('a'); b.className = 'gt-b'; if (a.launch) { b.href = a.launch; b.textContent = a.way === 'Start' ? 'Start' : 'Sign in to run it free'; d.appendChild(b); } else { const n = document.createElement('b'); n.className = 'gt-n'; n.textContent = NOTYET; d.appendChild(n); }
    const bits = [], nApps = new Set(Object.values(DB).map(x => x.launch).filter(Boolean)).size; if (a.launch && nApps && !LINE) bits.push(nApps + (nApps === 1 ? ' app' : ' apps') + ' you can run free');   /* no yearly total here: Waleed had the "a year of software" band removed */
    if (bits.length) { const sm = document.createElement('small'); sm.textContent = bits.join(', '); d.appendChild(sm); } d.addEventListener('pointerdown', e => e.stopPropagation()); d.addEventListener('click', e => e.stopPropagation()); return d; }
  // which windows, in which order: agentic / AI apps from the catalog first, then the classics, then the rest of the catalog. Only apps with a real
  // screenshot and a product people pay for get a window. Nothing here is a fixed list of new apps: a verified catalog entry is enough.
  // a real brand mark or nothing: the icon set, the catalog's own logo file, or a logo we hold. Never an initial in a ring.
  const LOGO = { openseo: 'assets/brands/openseo.png' }; for (const e of CAT) if (e.logo) LOGO[e.key] = e.logo;
  const hasMark = k => !!((window.LPhas && window.LPhas(k)) || LOGO[k]), mark = k => DB[k] && DB[k].glyph ? `<code class="gl" aria-hidden="true">${DB[k].glyph.replace(/>/g, '&gt;')}</code>` : window.LPhas && window.LPhas(k) ? window.LPicon(k, k) : LOGO[k] ? `<img class="bi" src="${LOGO[k]}" alt="">` : '';
  const FOCUS = { n8n: [1.7, 90, 40] };   // [zoom, x%, y%]: both captures of this pair keep their content in the middle of a wide empty canvas
  const AGENTIC = /^(agentic|ai)\b/i, isAg = k => CAT.some(e => e.key === k && AGENTIC.test(e.category)), CLASSIC = ['n8n', 'excalidraw', 'listmonk-dash', 'twenty', 'wordpress', 'openseo'].filter(k => DB[k]);
  await Promise.race([Promise.all(EXTRA.map(k => new Promise(r => { const im = new Image(); im.onload = () => { if (im.naturalWidth < 960) DB[k].noimg = true; r(); }; im.onerror = () => { DB[k].noimg = true; r(); }; im.src = DB[k].img; }))), new Promise(r => setTimeout(r, 3000))]);
  // A window in the default set needs all three: (1) a verified price for the product it replaces, (2) a real screenshot of that product for the slider,
  // (3) real marks for both names. Agentic / AI apps lead; the rest follow by what they save a year, dearest first; under $100 a year stays out.
  const WHY = {}, ALL = [...new Set([...CAT.map(e => e.key), ...CLASSIC, ...EXTRA])].filter(k => DB[k]);
  const fits = k => { const a = DB[k], w = []; if (!a.alt || a.nocmp || !(usdOf(a.alt) > 0)) w.push(a.nocmp && !a.alt ? 'no paid product with a verified price' : 'no verified price'); else { if (!ALTIMG.has(a.alt)) w.push('no real screenshot of ' + a.alt); if (!hasMark(a.alt)) w.push('no brand mark for ' + a.alt); if (usdOf(a.alt) < 100 && !isAg(k)) w.push('under $100 a year'); }
    if (!a.route) w.push('not runnable yet'); if (!hasMark(k)) w.push('no brand mark for ' + a.name); if (a.noimg) w.push('no screenshot of the app'); WHY[k] = w; return !w.length; };
  const ORDER = CARDS ? CARDS.filter(k => DB[k]) : ALL.filter(fits).sort((x, y) => (!!DB[y].launch - !!DB[x].launch) * !!LINE || (isAg(y) - isAg(x)) || (usdOf(DB[y].alt) - usdOf(DB[x].alt))).slice(0, 14);
  const SHELF = ORDER.filter(k => DB[k].alt).concat(ALL.filter(k => !ORDER.includes(k) && DB[k].alt && usdOf(DB[k].alt) > 0 && !DB[k].noimg).sort((x, y) => usdOf(DB[y].alt) - usdOf(DB[x].alt)));
  { const row = k => { const e = CAT.find(c => c.key === k); return { key: k, name: DB[k].name, alt: DB[k].alt, usd: usdOf(DB[k].alt), outcome: e ? e.outcome : '', agentic: isAg(k) }; };
    window.LPcat = { open: Object.fromEntries(Object.keys(DB).map(k => [k, { name: DB[k].name, run: DB[k].launch || '', live: DB[k].live || '', card: ORDER.includes(k) }])), order: ORDER.map(row), shelf: SHELF.map(row), free: [...FREE], dropped: DROPPED, why: WHY,
      // every app we run or list as verified (the View more sheet): catalog entries plus anything with a launch route
      all: Object.keys(DB).filter(k => CAT.some(e => e.key === k) || DB[k].route).map(k => { const e = CAT.find(c => c.key === k) || {}; return { key: k, name: DB[k].name, run: DB[k].launch || '', way: DB[k].way || '', img: DB[k].img && !DB[k].noimg ? DB[k].img : '', alt_to: (DB[k].alts || []).slice(), outcome: e.outcome || '', category: e.category || '', card: ORDER.includes(k) }; }) }; }
  dispatchEvent(new Event('lp-catalog'));
  const N = ORDER.length;
  const near = i => { let d = ((i - cur) % N + N) % N; if (d > N / 2) d -= N; return d; };   // shortest way round to app i
  /* ---------- the opened app ---------- */
  const pn = $('#appp'), pnBody = $('#apppBody'), pnName = $('#apppName'), pnState = $('#apppState'), pnOpen = $('#apppOpen');
  let pnOn = false, pnFrom = null, pnKey = '', pnLive = '';
  function rectT(r) { return r ? `translate(${r.left}px,${r.top}px) scale(${Math.max(.02, r.width / innerWidth)},${Math.max(.02, r.height / innerHeight)})` : 'translate(0,3vh) scale(.96)'; }
  function openApp(key, from) { pn.style.pointerEvents = '';
    const a = DB[key]; if (!a || !pn) return; closeFind();
    pnName.textContent = a.name; pnState.textContent = ''; const ins = a.inst, mEl = $('#apppMachine'), pEl = $('#apppPrompt');
    if (a.launch) { pnOpen.href = a.launch; pnOpen.textContent = a.way === 'Start' ? 'Start' : 'Sign in to run it free'; pnOpen.hidden = false; pn.classList.remove('no-run'); } else { pnOpen.removeAttribute('href'); pnOpen.hidden = true; pnState.textContent = NOTYET; pn.classList.add('no-run'); } pnKey = key; pn.classList.remove('gated');
    if (mEl) { mEl.hidden = !ins?.machine_url; if (ins?.machine_url) mEl.href = ins.machine_url; }
    if (pEl) { pEl.hidden = !(ins?.prompt || ins?.prompt_url); pEl.textContent = 'Copy agent prompt'; pEl.onclick = async () => { try { let t = ins.prompt; if (!t && ins.prompt_url) t = await (await fetch(ins.prompt_url)).text(); await navigator.clipboard.writeText(String(t)); pEl.textContent = 'Copied'; } catch (e) { pEl.textContent = 'Copy failed'; } setTimeout(() => { pEl.textContent = 'Copy agent prompt'; }, 1600); }; }
    pnBody.innerHTML = '';
    const src = gated(key) ? '' : embedOf(a), tok = pnTok = {};
    // the live app only replaces the picture once its address really answers: a dead frame is a blank white box
    if (src) reach(src).then(ok => { if (!ok || !pnOn || pnTok !== tok) return; const f = document.createElement('iframe'); f.src = src; f.title = a.name; f.allow = 'clipboard-read; clipboard-write; fullscreen'; pnBody.innerHTML = ''; pnBody.classList.remove('pan', 'mob'); pnBody.appendChild(f); pnLive = key; });
    if (a.img && !a.noimg) { const im = new Image(); im.alt = a.name; pnBody.appendChild(im); pnBody.classList.remove('pan', 'mob');
      // phones: the app's own mobile screen when we have it; otherwise the desktop screen at full height, free to pan sideways
      if (innerWidth < 760) { const mk = Object.keys(DB).find(k => DB[k] === a), pm = new Image(); pm.onload = () => { im.src = pm.src; pnBody.classList.add('mob'); }; pm.onerror = () => { im.src = a.img; pnBody.classList.add('pan'); }; pm.src = 'assets/apps-m/' + mk + '.png?v=' + VER; } else im.src = a.img; }
    else { const d = document.createElement('div'); d.className = 'ph'; d.textContent = a.name; pnBody.appendChild(d); }
    if (gated(key)) { pn.classList.add('gated'); pnBody.appendChild(gateBox(a)); }
    pnOn = true; pnFrom = from || null; pn.classList.add('on'); pn.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('lock');
    if (!RM && pn.animate) pn.animate([{ transform: rectT(pnFrom), opacity: .6, borderRadius: '14px' }, { transform: 'none', opacity: 1, borderRadius: '0' }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function closeApp() {
    if (!pnOn) return; pnOn = false; pnLive = ''; document.documentElement.classList.remove('lock'); pn.style.pointerEvents = 'none';
    const done = () => { if (pnOn) return; pn.style.pointerEvents = ''; pn.classList.remove('on'); pn.setAttribute('aria-hidden', 'true'); pnBody.innerHTML = ''; };
    if (!RM && pn.animate) { const an = pn.animate([{ transform: 'none', opacity: 1 }, { transform: rectT(pnFrom), opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.3)' }); an.onfinish = done; } else done();
  }
  $('#apppX')?.addEventListener('click', closeApp);
  window.LPapp = { get open() { return pnOn; }, show: openApp, close: closeApp, name: k => DB[k]?.name };

  /* ---------- search ---------- */
  const fd = $('#find'), fdIn = $('#findIn'), fdList = $('#findList');
  let fdOn = false, fdSel = 0, fdKeys = [];
  // the index: built-in apps now, the verified catalog when it exists. You type what you pay for today.
  const META = { plausible: [['Google Analytics'], 'See your visitors', 'Analytics'], n8n: [['Zapier', 'Make'], 'Automate the busywork', 'Automation'], excalidraw: [['Miro', 'FigJam'], 'Sketch it together', 'Whiteboard'],
    'umami-live': [['Google Analytics'], 'Watch live traffic', 'Analytics'], 'listmonk-dash': [['Mailchimp'], 'Send the newsletter', 'Email'], twenty: [['Salesforce', 'HubSpot'], 'Track every customer', 'CRM'],
    wordpress: [['Squarespace', 'Wix', 'Hostinger'], 'Launch your site', 'Website'], openseo: [['Semrush', 'Ahrefs'], 'Rank on Google', 'SEO'] };
  let IDX = Object.keys(META).filter(k => DB[k]).map(k => ({ key: k, name: DB[k].name, alt_to: META[k][0], outcome: META[k][1], category: META[k][2] }));
  IDX.forEach(e => { const a = DB[e.key]; e.alt_to = a ? (a.alts || []).slice() : []; });
  { const seen = new Set(CAT.map(e => e.key)); IDX = CAT.concat(IDX.filter(e => !seen.has(e.key)), EXTRA.filter(k => !seen.has(k)).map(k => ({ key: k, name: DB[k].name, alt_to: [], outcome: '', category: '' }))); }
  // built in to every machine: not catalog apps, tools. Each row starts (or wakes) a machine and opens straight into the tool (the launcher's ?run= route).
  // The products people know them by are matched, and named only when they are what was typed; no price, no "free version of".
  const TOOLS = [
    { key: 'tool:opencode', name: 'OpenCode', outcome: 'AI coding agent', glyph: '>_', run: 'opencode', alt_to: ['Cursor', 'Claude Code', 'GitHub Copilot', 'Copilot', 'Windsurf', 'Codex'], kw: 'coding agent ai code ai coding assistant agentic pair programmer llm' },
    { key: 'tool:vscode', name: 'VS Code in the browser', outcome: 'Code editor', glyph: '{ }', run: 'vscode', alt_to: ['GitHub Codespaces', 'Codespaces', 'Gitpod'], kw: 'ide editor code editor vscode visual studio code dev environment' },
    { key: 'tool:jupyter', name: 'Jupyter', outcome: 'Notebooks', glyph: '[ ]', run: 'jupyter', alt_to: ['Google Colab', 'Colab', 'Deepnote'], kw: 'notebook notebooks data science python jupyterlab ipynb' },
    { key: 'tool:python', name: 'Python', outcome: 'A Python shell', glyph: '>>>', run: 'python', alt_to: [], kw: 'python ipython pandas numpy' },
    { key: 'tool:cyber', name: 'Cyber lab', outcome: 'Practice targets in your workspace', glyph: '#', run: 'cyber', alt_to: [], kw: 'cyber security hacking nmap kali ctf' },
    { key: 'tool:terminal', name: 'Terminal and SSH', outcome: 'A shell in your workspace', glyph: '$', run: 'terminal', alt_to: [], kw: 'terminal ssh shell bash command line console linux' },
  ].map(t => Object.assign(t, { tool: true, category: 'Built in', way: wayIn(t.run), url: wayIn(t.run) ? 'https://machines.techrealm.online/?run=' + t.run : '' }));
  IDX = IDX.concat(TOOLS);
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
  function score(e, q) { const hay = [[e.alt_to.join(' '), 4], [e.name, 3], [e.category, 2], [e.outcome, 2], [e.kw || '', 2], [e.key.replace('tool:', ''), 1]]; let tot = 0;
    for (const t of q.split(/\s+/).filter(Boolean)) { let best = 0; for (const [txt, w] of hay) { const low = txt.toLowerCase(); if (low.includes(t)) { best = Math.max(best, w * (low.startsWith(t) ? 4 : 3)); continue; }   /* an exact hit always outranks a near miss */
        if (t.length > 2) for (const wd of low.split(/[^a-z0-9]+/)) if (wd && lev(t, wd.slice(0, Math.max(t.length, wd.length > t.length + 1 ? t.length : wd.length))) <= (t.length > 5 ? 2 : 1)) best = Math.max(best, w); }
      if (!best) return 0; tot += best; } return tot; }
  const fdChips = $('#findChips'); const ic = (k, l) => window.LPicon ? window.LPicon(k, l) : '';
  function paintFind() {
    const q = fdIn.value.trim().toLowerCase();
    const res = q ? IDX.map(e => [score(e, q), e]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 30).map(x => x[1]) : [];
    fdKeys = res.map(e => e.key); fdSel = clamp(fdSel, 0, Math.max(0, fdKeys.length - 1)); fdList.innerHTML = ''; fdChips.innerHTML = ''; fdChips.hidden = !!q;
    if (!q) { // nobody has to type: what you pay for today, and the kinds of things there are
      const alts = [...new Set(IDX.flatMap(e => e.alt_to))].slice(0, 18).map((t, i) => [t, usdOf(t), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]), cats = [...new Set(IDX.map(e => e.category).filter(Boolean))].slice(0, 10);
      for (const [list, cls] of [[alts.filter(t => window.LPhas && window.LPhas(t)), ''], [cats, 'c']]) { const g = document.createElement('div'); g.className = 'sg-row';
        for (const t of list) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sgc ' + cls; b.innerHTML = cls ? '' : ic(t, t); const l = document.createElement('span'); l.textContent = t; b.appendChild(l); if (!cls && usdOf(t)) { const p = document.createElement('s'); p.textContent = money(usdOf(t)); b.appendChild(p); } b.addEventListener('click', () => { fdIn.value = t; fdSel = 0; paintFind(); fdIn.focus({ preventScroll: true }); }); g.appendChild(b); }
        fdChips.appendChild(g); }
      return; }
    if (!res.length) { const li = document.createElement('li'); li.className = 'none'; li.textContent = 'Not in the catalog yet'; const a = document.createElement('a'); a.href = 'mailto:hello@logicpacks.io?subject=' + encodeURIComponent('Pack request: ' + fdIn.value.trim()) + '&body=' + encodeURIComponent('I would like to run this on LogicPacks: ' + fdIn.value.trim() + '\n\nWhat I use it for: '); a.textContent = 'Request it'; li.appendChild(a); fdList.appendChild(li); return; }
    res.forEach((e, i) => { const a = DB[e.key] || {}, li = document.createElement('li'); if (i === fdSel) li.className = 'on';
      if (e.tool) { li.classList.add('tool'); const t = document.createElement('div'); t.className = 't tg'; t.textContent = e.glyph; const s = document.createElement('span'); s.innerHTML = '<b></b><small></small>'; s.firstChild.textContent = e.name;
        const GEN = ['code', 'github', 'google'], qw = q.split(/\s+/).filter(w => w.length > 2), hit = e.alt_to.find(n => n.toLowerCase().startsWith(q)) || e.alt_to.find(n => n.toLowerCase().split(/[^a-z0-9]+/).some(x => !GEN.includes(x) && qw.some(w => w === x || (w.length >= 5 && x.startsWith(w)) || (x.length >= 5 && w.length >= 5 && lev(w, x) <= 1))));   /* the product is named only when it is what was typed */
        s.lastChild.textContent = [e.way === 'Start' ? '10 hours a month free, no sign-in' : e.way || NOTYET, e.outcome, hit ? 'in place of ' + hit : ''].filter(Boolean).join(' · '); li.append(t, s);
        li.addEventListener('click', () => pick(e.key, li)); li.addEventListener('pointermove', () => { if (fdSel !== i) { fdSel = i; [...fdList.children].forEach((c, j) => c.classList.toggle('on', j === i)); } }); fdList.appendChild(li); return; }
      let t; const src = a.img && !a.noimg ? a.img : ''; if (src) { t = new Image(); t.loading = 'lazy'; t.src = src; t.alt = ''; t.onerror = () => { const d = document.createElement('div'); d.className = 't'; t.replaceWith(d); }; } else { t = document.createElement('div'); t.className = 't'; }
      const s = document.createElement('span'); s.innerHTML = '<b>' + mark(e.key) + '</b><small></small>'; s.firstChild.append(e.name);   /* a real mark or none, never a letter in a ring */
      s.lastChild.textContent = [a.launch ? '' : NOTYET, e.alt_to.length ? 'replaces ' + e.alt_to.slice(0, 3).join(', ') : '', e.outcome].filter(Boolean).join(' · '); li.append(t, s); { const u = Math.max(0, ...e.alt_to.map(usdOf), usdOf(a.alt)); if (u) { const p = document.createElement('s'); p.className = 'pr'; p.textContent = money(u); li.appendChild(p); } }
      li.addEventListener('click', () => pick(e.key, li)); li.addEventListener('pointermove', () => { if (fdSel !== i) { fdSel = i; [...fdList.children].forEach((c, j) => c.classList.toggle('on', j === i)); } });
      fdList.appendChild(li); });
  }
  const HINTS = ['Hostinger', ...(HIDE.has('n8n') ? [] : ['Zapier']), 'Notion', 'Slack', 'Airtable', 'Shopify', 'Mailchimp', 'Google Analytics']; let hintI = 0;
  setInterval(() => { if (fdOn && !fdIn.value) { hintI = (hintI + 1) % HINTS.length; fdIn.placeholder = HINTS[hintI]; } }, 1500);
  // a search result: in the flight it opens the app; on the page the pack solves itself and lands on it
  function pick(k, li) { const tl = TOOLS.find(t => t.key === k); if (tl) { if (window.LPfull && window.LPfull()) { closeFind(); return; } if (tl.url) location.assign(tl.url); return; }
    if (window.LPfly?.on || !window.LPapps || !ORDER.includes(k)) openApp(k, li?.getBoundingClientRect()); else { closeFind(); window.LPapps.solve(k); } }
  const NOAPPS = !!window.LPflags && window.LPflags.apps === false; if (NOAPPS) $('#apps').hidden = true;
  function openFind() { if (NOAPPS || !fd || fdOn || pnOn) return; fdOn = true; fd.classList.add('on'); fd.setAttribute('aria-hidden', 'false'); fdIn.value = ''; fdSel = 0; paintFind(); fdIn.focus({ preventScroll: true }); }
  function closeFind() { if (!fdOn) return; fdOn = false; fd.classList.remove('on'); fd.setAttribute('aria-hidden', 'true'); fdIn.blur(); }
  window.LPfind = { get open() { return fdOn; }, show: openFind, close: closeFind };
  fdIn?.addEventListener('input', () => { fdSel = 0; paintFind(); });
  fd?.addEventListener('pointerdown', e => { if (e.target === fd) closeFind(); });
  $('#avFind')?.addEventListener('click', openFind); $('#flyFind')?.addEventListener('click', e => { e.stopPropagation(); openFind(); });
  // keys: the panel and the search come first, before anything the show listens for
  addEventListener('keydown', e => {
    if (fdOn) {
      if (e.key === 'Escape') { closeFind(); e.stopImmediatePropagation(); e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { fdSel = (fdSel + (e.key === 'ArrowDown' ? 1 : -1) + fdKeys.length) % Math.max(1, fdKeys.length); paintFind(); fdList.children[fdSel]?.scrollIntoView({ block: 'nearest' }); e.preventDefault(); e.stopImmediatePropagation(); }
      else if (e.key === 'Enter') { const k = fdKeys[fdSel]; if (k) pick(k, fdList.children[fdSel]); e.preventDefault(); e.stopImmediatePropagation(); }
      else e.stopImmediatePropagation();
      return;
    }
    if (pnOn) { if (e.key === 'Escape') { closeApp(); e.preventDefault(); } e.stopImmediatePropagation(); return; }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
    if (NOAPPS) return; if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); e.stopImmediatePropagation(); openFind(); }
  }, true);

  /* ---------- small 3D maths (numbers are CSS space: x right, y down, z toward you) ---------- */
  const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vl = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const qAxis = (ax, an) => { const s = Math.sin(an / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(an / 2)]; };
  const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qInv = q => [-q[0], -q[1], -q[2], q[3]];
  const qRot = (q, v) => { const u = [q[0], q[1], q[2]], t = mul(cross(u, v), 2); return add(add(v, mul(t, q[3])), cross(u, t)); };
  const qNorm = q => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
  function qSlerp(a, b, t) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = [-b[0], -b[1], -b[2], -b[3]]; d = -d; }
    if (d > .9995) return qNorm([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]);
    const th = Math.acos(d), s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s; return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb, a[3] * wa + b[3] * wb]; }
  function qBasis(x, y, z) { // columns x, y, z
    const m00 = x[0], m11 = y[1], m22 = z[2], tr = m00 + m11 + m22; let q;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
    else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
    else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
    else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
    return qNorm(q); }
  function css(q, p) { const [x, y, z, w] = q, f = n => (Math.abs(n) < 1e-5 ? 0 : n).toFixed(5);
    return `matrix3d(${f(1 - 2 * (y * y + z * z))},${f(2 * (x * y + z * w))},${f(2 * (x * z - y * w))},0,${f(2 * (x * y - z * w))},${f(1 - 2 * (x * x + z * z))},${f(2 * (y * z + x * w))},0,${f(2 * (x * z + y * w))},${f(2 * (y * z - x * w))},${f(1 - 2 * (x * x + y * y))},0,${p[0].toFixed(2)},${p[1].toFixed(2)},${p[2].toFixed(2)},1)`; }
  const QI = [0, 0, 0, 1], RECT6 = [[0, 0], [.5, 0], [1, 0], [1, 1], [.5, 1], [0, 1]];

  /* ---------- the shapes: convex solids; every face can carry a window ---------- */
  function solid(verts, faces) { // unit solid -> faces with a basis, an outline and neighbours
    const F = faces.map(ix => { const c = mul(ix.reduce((s, i) => add(s, verts[i]), v3()), 1 / ix.length), n = norm(c);
      const d0 = Math.abs(n[1]) > .93 ? v3(0, 0, n[1] < 0 ? 1 : -1) : v3(0, 1, 0), y = norm(sub(d0, mul(n, dot(d0, n)))), x = cross(y, n);
      let pts = ix.map(i => { const r = sub(verts[i], c); return [dot(r, x), dot(r, y), i]; }).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
      let s = 0; pts.forEach((p, i) => { if (p[0] + p[1] < pts[s][0] + pts[s][1]) s = i; }); pts = pts.slice(s).concat(pts.slice(0, s));
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
      let cl = pts.map(p => [(p[0] - x0) / w, (p[1] - y0) / h]);
      if (cl.length === 3) cl = [cl[0], cl[0], cl[1], cl[1], cl[2], cl[2]];
      else if (cl.length === 4) cl = [cl[0], [(cl[0][0] + cl[1][0]) / 2, (cl[0][1] + cl[1][1]) / 2], cl[1], cl[2], [(cl[2][0] + cl[3][0]) / 2, (cl[2][1] + cl[3][1]) / 2], cl[3]];
      else if (cl.length === 5) cl = [...cl, cl[4]];
      return { ix: pts.map(p => p[2]), n, c: add(c, add(mul(x, (x0 + x1) / 2), mul(y, (y0 + y1) / 2))), q: qBasis(x, y, n), w, h, cl, sides: ix.length }; });
    const E = new Map(); F.forEach((f, fi) => f.ix.forEach((a, k) => { const b = f.ix[(k + 1) % f.ix.length], key = a < b ? a + '_' + b : b + '_' + a; if (!E.has(key)) E.set(key, { a, b, f: [] }); E.get(key).f.push(fi); }));
    const vf = verts.map(() => []); F.forEach((f, fi) => f.ix.forEach(i => vf[i].push(fi)));
    return { verts, F, E: [...E.values()], vf };
  }
  function chain(S, pick) { // the faces that carry windows, in an order where each step is a neighbour
    const ids = S.F.map((f, i) => i).filter(i => pick(S.F[i])); const out = []; let cur = ids.reduce((b, i) => S.F[i].n[2] > S.F[b].n[2] ? i : b, ids[0]);
    const left = new Set(ids); while (left.size && out.length < N) { out.push(cur); left.delete(cur); let best = -1, bd = -2; left.forEach(i => { const d = dot(S.F[i].n, S.F[cur].n) + S.F[i].n[0] * .02; if (d > bd) { bd = d; best = i; } }); cur = best; }
    return out; }
  const SH = (() => {
    const cube = solid([[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(v => mul(v, .5)), [[4, 5, 6, 7], [5, 1, 2, 6], [1, 0, 3, 2], [0, 4, 7, 3], [0, 1, 5, 4], [7, 6, 2, 3]]);
    const t = 1 / Math.sqrt(3), tetra = solid([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => qRot(qAxis(norm([1, 0, -1]), .6155), mul(v, t))), [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]]);
    const octa = solid([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => qRot(qAxis(norm([1, 0, -1]), .9553), v)), [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]);
    const ph = (1 + Math.sqrt(5)) / 2, iv = []; for (const a of [-1, 1]) for (const b of [-ph, ph]) { iv.push([0, a, b], [a, b, 0], [b, 0, a]); }
    const nb = iv.map((p, i) => iv.map((q, j) => j).filter(j => j !== i && Math.abs(len(sub(p, iv[j])) - 2) < .01));
    const tv = [], id = {}; iv.forEach((p, i) => nb[i].forEach(j => { id[i + '_' + j] = tv.length; tv.push(add(p, mul(sub(iv[j], p), 1 / 3))); }));
    const tf = []; iv.forEach((p, i) => tf.push(nb[i].map(j => id[i + '_' + j])));
    for (let i = 0; i < 12; i++) for (const j of nb[i]) if (j > i) for (const k of nb[j]) if (k > j && nb[i].includes(k)) tf.push([id[i + '_' + j], id[j + '_' + i], id[j + '_' + k], id[k + '_' + j], id[k + '_' + i], id[i + '_' + k]]);
    const tr = len(tv[0]), tq = qAxis(norm([1, 0, 0]), .36), full = solid(tv.map(v => qRot(tq, mul(v, 1 / tr))), tf);
    const mk = (S, pick, r, name) => ({ S, r, name, slots: chain(S, pick) });
    return [mk(full, f => f.sides === 6, .50, 'Fullerene'), mk(cube, () => true, .62, 'Cube'), mk(tetra, () => true, .66, 'Pyramid'), mk(octa, () => true, .60, 'Octahedron')];
  })();

  /* ---------- the view ---------- */
  const sec = $('#apps'), av = $('#av'), rig = $('#avRig'), cvB = $('#avBack'), cvF = $('#avFront'), nameEl = $('#avName'), shapesEl = $('#avShapes'), modeEl = $('#avMode');
  if (!av || !rig || NOAPPS) return;
  const cards = ORDER.map((key, i) => { const a = DB[key], el = document.createElement('div'); el.className = 'avc'; el.dataset.i = i;
    if (a.img) el.appendChild(shotOf(a, null, im => { const d = document.createElement('div'); d.className = 'ph'; d.textContent = a.name; im.replaceWith(d); }));
    else { const d = document.createElement('div'); d.className = 'ph'; d.textContent = a.name; el.appendChild(d); }
    const lv = document.createElement('i'); lv.hidden = true; const sh = document.createElement('i'); sh.className = 'sh';
    // the comparison: the product you pay for on the left, its open-source alternative on the right
    const ic = window.LPicon || (() => ''), alt = document.createElement('div'); alt.className = 'alt';
    { const f = FOCUS[key]; if (f) { el.style.setProperty('--fz', f[0]); el.style.setProperty('--fo', f[1] + '% ' + f[2] + '%'); } }
    alt.innerHTML = `<i class="ai"></i><span class="tg l">${mark(a.alt)}<u></u></span>`; alt.querySelector('.tg u').textContent = a.alt; if (!a.alt) alt.hidden = true; { const u = usdOf(a.alt); if (u) { const p = document.createElement('s'); p.textContent = money(u); alt.querySelector('.tg').appendChild(p); } }
    // only a real screenshot of that product's own UI goes here (assets/alt/<product>.jpg, see SOURCES.md); without one the window shows our app alone
    { const pi = new Image(); pi.onload = () => { if (pi.naturalWidth >= 960) { alt.firstChild.style.backgroundImage = `url(${pi.src})`; el.classList.add('has-alt'); } }; if (a.alt) pi.src = altSrc(a.alt); }
    const tg = document.createElement('span'); tg.className = 'tg r'; tg.innerHTML = mark(key) + '<u></u>'; tg.querySelector('u').textContent = a.name;
    const spl = document.createElement('div'); spl.className = 'spl'; spl.innerHTML = '<b><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></b>';
    spl.addEventListener('pointerdown', e => { if (!cards[i].front || mode) return; e.stopPropagation(); e.preventDefault(); splDrag = cards[i]; const r = cards[i].el.getBoundingClientRect(); splX = clamp((e.clientX - r.left) / r.width * 100, 4, 96); });
    spl.addEventListener('pointermove', () => { splRest = Math.max(splRest, performance.now() + 1200); });
    el.append(alt, tg, spl, sh, lv); rig.appendChild(el);
    if (innerWidth < 760 && !(a.alt && ALTIMG.has(a.alt))) { const pm = new Image(); pm.onload = () => { const im = el.querySelector('img'); if (im && pm.naturalWidth >= 600 && !DB[key].noimg) { im.onload = im.onerror = null; im.src = pm.src; } }; pm.src = 'assets/apps-m/' + key + '.png?v=' + VER; }
    return { key, el, sh, w: 0, h: 0, frame: null, cache: {} }; });
  const srcShapes = document.querySelectorAll('#shapes button');
  if (shapesEl) SH.forEach((s, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', s.name); b.innerHTML = srcShapes[i] ? srcShapes[i].innerHTML : s.name[0]; b.addEventListener('click', () => setShape(i)); shapesEl.appendChild(b); });

  let splDrag = null, splX = 50, splRest = 0;
  addEventListener('pointermove', e => { if (!splDrag) return; const r = splDrag.el.getBoundingClientRect(); splX = clamp((e.clientX - r.left) / r.width * 100, 4, 96); });
  const splEnd = () => { if (splDrag) splRest = performance.now() + 3500; splDrag = null; }; addEventListener('pointerup', splEnd); addEventListener('pointercancel', splEnd);
  let Wv = 1, Hv = 1, P = 1700, cw = 600, chh = 380, PH = false;
  let cur = 0, curF = 0, curV = 0;                    // cards: which app is in the middle
  let mode = 0, blend = 0, blendDir = 0;              // 0 cards, 1 pack
  let shape = 1, shapeOld = 1, morph = 1;             // pack shape
  let face = 0, Qa = QI, Qb = QI, qp = 1, qv = 0;     // pack attitude: a spring from Qa to Qb
  let drag = null, seen = false, lastT = 0, liveKey = '', settleAt = 0, running = false;
  const TILT = qMul(qAxis([1, 0, 0], .16), qAxis([0, 1, 0], -.30));
  const faceQ = (si, k) => qMul(TILT, qInv(SH[si].S.F[SH[si].slots[k % SH[si].slots.length]].q));
  const packQ = () => qSlerp(Qa, Qb, qp);
  const size = si => SH[si].r * Math.min(Hv, Wv * (PH ? 1.05 : .62)) * (si === 1 ? 1 : 1.0);
  function measure() { const r = av.getBoundingClientRect(); Wv = r.width; Hv = r.height; PH = innerWidth < 760; P = parseFloat(getComputedStyle(av).perspective) || 1700;
    cw = PH ? Wv * .8 : Math.min(Wv * .5, Hv * 1.36, 840); chh = cw * .64;
    for (const c of [cvB, cvF]) { const d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(Wv * d); c.height = Math.round(Hv * d); c._d = d; } }
  function turnTo(k, kick = 0) { const S = SH[shape]; Qa = packQ(); face = ((k % S.slots.length) + S.slots.length) % S.slots.length; Qb = faceQ(shape, face); qp = 0; qv = kick; settleAt = performance.now() + 420; paintName(); sfx('tick'); }
  function go(k) { cur = k; settleAt = performance.now() + 520; paintName(); sfx('tick'); }
  function step(d) { if (mode) turnTo(face + d, 2.5); else go(cur + d); }
  function setShape(si) { if (si === shape) return; shapeOld = shape; shape = si; morph = 0; Qa = packQ(); face = face % SH[si].slots.length; Qb = faceQ(si, face); qp = 0; qv = 0; settleAt = performance.now() + 700; paintShapes(); paintName(); sfx('shimmer'); }
  function setMode(m) { if (m === mode) return; mode = m; blendDir = m ? 1 : -1; sec.classList.toggle('pack', !!m);
    if (m) { const c = ((cur % N) + N) % N; if (slotOf(c) >= SH[shape].slots.length) slotBase = c; face = slotOf(c); Qa = Qb = faceQ(shape, face); qp = 1; } else cur = cur - (((cur % N) + N) % N) + appAt(face);
    settleAt = performance.now() + 900; paintName(); sfx('whoosh'); }
  let slotBase = 0, blendDur = .85;
  const appAt = k => (slotBase + k) % N;               // slot k of a pack carries this app
  const slotOf = i => ((i - slotBase) % N + N) % N;
  const curApp = () => mode ? appAt(face) : ((cur % N) + N) % N;
  // the first line never wraps the brand away on its own: it shrinks to the width there is
  function fitName() { const sm = nameEl && nameEl.querySelector('small'); if (!sm) return; sm.style.fontSize = ''; const box = nameEl.parentElement, cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    let w = 0; for (const c of sm.children) w = Math.max(w, c.getBoundingClientRect().width); const line = innerWidth <= 760 ? w : sm.scrollWidth; if (line > room && room > 0) sm.style.fontSize = (parseFloat(getComputedStyle(sm).fontSize) * room / line * .98).toFixed(2) + 'px'; }
  addEventListener('resize', () => fitName()); document.fonts && document.fonts.ready.then(() => fitName());
  let spinning = false;
  function paintName() { const a = DB[ORDER[curApp()]]; if (!nameEl || !a) return; const ic = window.LPicon || (() => ''), k = ORDER[curApp()], em = nameEl.querySelector('em'), b = nameEl.querySelector('b'); if (nameEl.dataset.k === k) return; nameEl.dataset.k = k; nameEl.querySelector('small').style.display = a.alt || a.say ? '' : 'none';
    em.innerHTML = mark(a.alt); em.append(a.say ? a.say[1] : a.alt); if (LINE) { nameEl.querySelector('small i').textContent = a.say ? a.say[0] : a.way ? 'Run a free version of' : 'In place of'; nameEl.querySelector('.an-r span').textContent = a.way || NOTYET; nameEl.classList.toggle('soon', !a.way); } { let pr = nameEl.querySelector('.pr'); const u = usdOf(a.alt); if (!pr) { pr = document.createElement('s'); pr.className = 'pr'; nameEl.querySelector('small').after(pr); } /* the price line exists whatever markup the page was built from */ if (pr) { pr.hidden = !u; pr.textContent = u ? money(u) : ''; } } b.innerHTML = mark(k); b.append(a.name); fitName(); if (!RM && nameEl.animate && !spinning) { /* while the cube flicks through faces the names just change: a fade would leave a price and a button with no names */ for (const e of [em, b]) e.animate([{ transform: 'translateY(.5em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.2,1)' }); } }
  function paintShapes() { if (shapesEl) [...shapesEl.children].forEach((b, i) => b.classList.toggle('on', i === shape)); }
  function sfx(n) { const fx = window.lpSfx; try { fx && fx.play(n, .4); } catch (e) {} }

  // one card's place in the fan
  function fan(i) { let d = i - curF; d = ((d % N) + N) % N; if (d > N / 2) d -= N; const ad = Math.abs(d), sg = Math.sign(d);
    const X1 = cw * (PH ? .66 : .64), X2 = cw * .17, x = sg * (ad < 1 ? ad * X1 : X1 + (ad - 1) * X2), z = -(ad < 1 ? ad * 230 : 230 + (ad - 1) * 95);
    return { p: [x, 0, z], q: qAxis([0, 1, 0], -sg * Math.min(ad, 1) * .96), w: cw, h: chh, cl: RECT6, a: 1 - clamp((ad - 2.6) / .9), dim: Math.min(ad, 3) * .16, d: ad }; }
  // one card's place on a pack
  function onPack(i0, si, Q) { const i = slotOf(i0), sh = SH[si], S = sh.S, R = size(si); if (i >= sh.slots.length) return { p: [0, 0, -200], q: Q, w: cw * .3, h: chh * .3, cl: RECT6, a: 0, dim: 0, d: 9, nz: -1 };
    const f = S.F[sh.slots[i]], c = qRot(Q, mul(f.c, R * 1.004)), n = qRot(Q, f.n), k = .955;
    return { p: c, q: qMul(Q, f.q), w: f.w * R * k, h: f.h * R * k, cl: f.cl, a: 1, dim: clamp(.5 - n[2] * .5) * .5, d: 0, nz: n[2] }; }
  const mixPose = (A, B, t) => t <= 0 ? A : t >= 1 ? B : { p: vl(A.p, B.p, t), q: qSlerp(A.q, B.q, t), w: lerp(A.w, B.w, t), h: lerp(A.h, B.h, t), cl: A.cl.map((c, k) => [lerp(c[0], B.cl[k][0], t), lerp(c[1], B.cl[k][1], t)]), a: lerp(A.a, B.a, t), dim: lerp(A.dim, B.dim, t), d: B.d, nz: B.nz };

  let wireBox = null; const WIRE0 = .94;   // every face has landed by blend .94 (see t in frame): the frame is drawn only after that, and is the first thing to go when the pack opens

  function wire(si, Q, alpha) { if (alpha <= .01) return; const sh = SH[si], S = sh.S, R = size(si), eye = [0, 0, P];
    const V2 = S.verts.map(v => { const p = qRot(Q, mul(v, R)), k = P / (P - p[2]); return [Wv / 2 + p[0] * k, Hv / 2 + p[1] * k, k, p]; });
    { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const v of V2) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); } wireBox = [a, b, c, d]; }
    const vis = S.F.map(f => { const n = qRot(Q, f.n), c = qRot(Q, mul(f.c, R)); return dot(n, sub(eye, c)) > 0; });
    const lw = PH ? 2.2 : 3;
    for (const [cv, front] of [[cvB, false], [cvF, true]]) { const g = cv.getContext('2d'), d = cv._d; g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = 'round';
      g.globalAlpha = alpha * (front ? 1 : .42); g.shadowColor = 'rgba(34,197,94,.55)'; g.shadowBlur = front ? 10 : 0;
      g.strokeStyle = front ? '#16a34a' : '#4ade80'; g.beginPath();
      S.E.forEach(e => { const f = e.f.some(i => vis[i]); if (f !== front) return; const a = V2[e.a], b = V2[e.b]; g.lineWidth = lw * (a[2] + b[2]) / 2; g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }); g.stroke();
      if (front) { g.shadowBlur = 0; g.strokeStyle = 'rgba(220,255,232,.85)'; g.lineWidth = 1; g.beginPath(); S.E.forEach(e => { if (!e.f.some(i => vis[i])) return; const a = V2[e.a], b = V2[e.b]; g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }); g.stroke(); }
      S.verts.forEach((v, i) => { const f = S.vf[i].some(k => vis[k]); if (f !== front) return; const p = V2[i], r = (PH ? 4.2 : 6) * p[2] * (S.verts.length > 20 ? .72 : 1);
        if (front) { const gr = g.createRadialGradient(p[0] - r * .3, p[1] - r * .35, r * .1, p[0], p[1], r); gr.addColorStop(0, '#dcfce7'); gr.addColorStop(.45, '#22c55e'); gr.addColorStop(1, '#15803d'); g.fillStyle = gr; g.shadowBlur = 8; } else { g.fillStyle = '#4ade80'; }
        g.beginPath(); g.arc(p[0], p[1], r, 0, 6.2832); g.fill(); }); }
  }

  function frame(now) {
    if (!running) return; requestAnimationFrame(frame);
    const rdt = Math.min(2, (now - lastT) / 1000 || .016), dt = Math.min(.12, rdt); lastT = now;   // rdt: real time, so the fold keeps pace with its timers through a slow frame or a tab that was in the background
    if (document.hidden) return;
    // springs
    { const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let s = 0; s < n; s++) {
        if (!drag || drag.mode) { curV += ((cur - curF) * 190 - curV * 23) * h; curF += curV * h; }
        qv += ((1 - qp) * 230 - qv * 22) * h; qp += qv * h; } if (RM) { curF = cur; qp = 1; qv = 0; } }
    if (blendDir) { blend = clamp(blend + blendDir * rdt / (RM ? .01 : blendDur)); if (blend <= 0 || blend >= 1) blendDir = 0; }
    if (morph < 1) morph = clamp(morph + rdt / (RM ? .01 : .6));
    const Q = packQ(), me = ease(morph);
    // cards
    let frontI = -1, frontZ = -9;
    cards.forEach((c, i) => {
      const A = fan(i); let B = null;
      if (blend > 0) { B = onPack(i, shape, Q); if (morph < 1) B = mixPose(onPack(i, shapeOld, Q), B, me); if (B.a > .5 && B.nz > frontZ) { frontZ = B.nz; frontI = i; } }
      const t = B ? ease(clamp(blend * 1.5 - (i / N) * .4)) : 0, po = B ? mixPose(A, B, t) : A, el = c.el, k = c.cache;
      const w = po.w.toFixed(1), h = po.h.toFixed(1);
      if (k.w !== w || k.h !== h) { k.w = w; k.h = h; el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.marginLeft = (-po.w / 2).toFixed(1) + 'px'; el.style.marginTop = (-po.h / 2).toFixed(1) + 'px'; c.w = po.w; c.h = po.h; el.style.setProperty('--cw', w + 'px'); if (c.frame) fit(c); }
      el.style.transform = css(po.q, po.p);
      { const z = String(2000 + Math.round(po.p[2])); if (k.z !== z) { k.z = z; el.style.zIndex = z; } }   // nearer windows always paint over farther ones, whatever the browser's 3D sorting does
      const op = po.a.toFixed(2); if (k.o !== op) { k.o = op; el.style.opacity = op; el.style.pointerEvents = po.a < .3 ? 'none' : ''; }
      const dm = po.dim.toFixed(2); if (k.d !== dm) { k.d = dm; c.sh.style.opacity = dm; }
      const cl = t > .001 ? 'polygon(' + po.cl.map(p => (p[0] * 100).toFixed(1) + '% ' + (p[1] * 100).toFixed(1) + '%').join(',') + ')' : 'none';
      if (k.c !== cl) { k.c = cl; el.style.clipPath = cl; el.style.webkitClipPath = cl; el.classList.toggle('on-pack', t > .001); }
      c.front = false;
    });
    // the divider of the window in front sweeps by itself; the others rest in the middle
    if (!splDrag && now > splRest && !RM) { const tx = 50 + 20 * Math.sin(now / 1000 * Math.PI / 6); splX += (tx - splX) * (1 - Math.exp(-dt * 2.5)); splX = clamp(splX, 25, 75); }
    { const fi = blend < .01 ? curApp() : -1; cards.forEach((c, i) => { const v = i === fi ? splX.toFixed(2) + '%' : '50%'; if (c.cache.x !== v) { c.cache.x = v; c.el.style.setProperty('--x', v); } }); }
    if (blend < .5) frontI = curApp(); if (frontI >= 0) cards[frontI].front = true; cards.forEach((c, i) => { const f = i === frontI && blend < .01 && (mode || Math.abs(curF - cur) < .004); if (c.cache.f !== f) { c.cache.f = f; c.el.classList.toggle('is-front', f); } });
    // the frame of the pack
    for (const c of [cvB, cvF]) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); }
    if (blend > WIRE0) { const al = ease(clamp((blend - WIRE0) / (1 - WIRE0))); if (morph < 1) { wire(shapeOld, Q, al * (1 - me)); wire(shape, Q, al * me); } else wire(shape, Q, al); }
    // the window in front goes live once things have settled
    const want = busy ? '' : !drag && now > settleAt && !blendDir && morph >= 1 && seen && !pnOn ? ORDER[curApp()] : (liveKey && !blendDir && morph >= 1 && ORDER[curApp()] === liveKey ? liveKey : '');
    if (want !== liveKey) { cards.forEach(c => { if (c.frame && c.key !== want) { c.frame.remove(); c.frame = null; c.el.classList.remove('is-live', 'sandbox'); if (sandbox === c.key) sandbox = ''; } });
      liveKey = want; const c = cards.find(x => x.key === want), a = c && DB[want];
      if (c && a && !gated(want) && !(PH && c.el.classList.contains('has-alt'))) probe().then(() => prevOf(a) ? reach(prevOf(a)) : false).then(ok => { if (!ok || liveKey !== want || c.frame || !prevOf(a)) return; const f = document.createElement('iframe'); f.title = a.name; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.loading = 'eager'; f.src = prevOf(a); f.onload = () => { f.classList.add('in'); c.el.classList.add('is-live'); }; c.el.insertBefore(f, c.sh); c.frame = f; fit(c); setTimeout(() => { if (c.frame === f && !f.classList.contains('in')) { f.remove(); c.frame = null; } }, 6000); }); }
  }
  function fit(c) { const f = c.frame, lw = PH && !c.el.classList.contains('has-alt') ? 430 : 1280,   /* a split window keeps the desktop framing on both sides */ s = c.w / lw; f.style.width = lw + 'px'; f.style.height = (c.h / s).toFixed(0) + 'px'; f.style.transform = `scale(${s.toFixed(4)})`; }

  /* ---------- hands ---------- */
  av.addEventListener('pointerdown', e => { if (e.target.closest('.av-arrow') || (e.pointerType === 'mouse' && e.button)) return;
    drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0, mode, c0: curF, t: e.target.closest('.avc'), vx: 0 }; });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy); drag.vx = dx;
    if (drag.moved < 6) return;
    if (drag.mode) { if (e.pointerType === 'touch' && Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.x) * 1.4 && !drag.lock) { drag = null; return; } drag.lock = 1; const q = qMul(qAxis([0, 1, 0], dx * .0075), qAxis([1, 0, 0], -dy * .0075)); Qa = Qb = qNorm(qMul(q, packQ())); qp = 1; qv = 0; }
    else { curF = drag.c0 - (e.clientX - drag.x) / (cw * .64); curV = 0; } });
  const up = e => { if (!drag) return; const d = drag; drag = null;
    if (performance.now() - swallow < 400 || busy) return;
    if (d.moved < 6) { if (!d.t) return; const i = +d.t.dataset.i; if (cards[i].front) openApp(cards[i].key, d.t.getBoundingClientRect()); else if (mode) turnTo(slotOf(i), 1.5); else go(cur + near(i)); return; }
    if (d.mode) { const Q = packQ(), sh = SH[shape]; let b = 0, bz = -9; sh.slots.forEach((fi, k) => { const z = qRot(Q, sh.S.F[fi].n)[2]; if (z > bz) { bz = z; b = k; } }); turnTo(b + (Math.abs(d.vx) > 14 ? -Math.sign(d.vx) : 0) * 0, 0); }
    else go(Math.round(curF - clamp(d.vx / 30, -1, 1) * .6)); };
  addEventListener('pointerup', up); addEventListener('pointercancel', () => { if (drag) { const m = drag.mode; drag = null; if (!m) go(Math.round(curF)); } });
  $('#avPrev')?.addEventListener('click', () => step(-1)); $('#avNext')?.addEventListener('click', () => step(1));
  addEventListener('keydown', e => { if (pnOn || fdOn || window.LPfly?.on || busy || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const r = sec.getBoundingClientRect(); if (r.top > innerHeight * .55 || r.bottom < innerHeight * .45) return; e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); });

  /* ---------- the solve: the pack appears, its faces flick like a cube being solved, and it lands on your app ---------- */
  let busy = false, spin = null;
  const stateEl = $('#avState'), say = t => { if (stateEl) stateEl.textContent = t || ''; };
  function spinStart(i) { // fold onto the cube with app i somewhere on it, then keep flicking faces
    busy = true; spinning = true; const n = SH[1].slots.length, t = Math.floor(Math.random() * n); if (shape !== 1) { shape = 1; shapeOld = 1; morph = 1; }
    cur = cur + near(i); curF = cur; curV = 0; slotBase = ((i - t) % N + N) % N; blendDur = .38; setMode(1);
    let k = face; spin = { i, t, id: setInterval(() => { let j; do { j = Math.floor(Math.random() * n); } while (j === k); k = j; turnTo(j, 3.2); }, RM ? 400 : 175) }; }
  function spinLand(then) { // stop on the app, then the face opens back out into its card
    if (!spin) { then && then(); return; } clearInterval(spin.id); const { t } = spin; spin = null; turnTo(t, 2); spinning = false;
    setTimeout(() => { blendDur = .55; setMode(0); setTimeout(() => { blendDur = .85; busy = false; then && then(); }, 620); }, RM ? 20 : 430); }
  function solve(key, then) { const i = ORDER.indexOf(key); if (i < 0) { if (DB[key] && !busy) openApp(key); return; } if (busy) return; window.LPnavQuiet = performance.now() + 2600; sec.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => { spinStart(i); setTimeout(() => spinLand(then), RM ? 60 : 1150); }, Math.abs(sec.getBoundingClientRect().top) > 80 ? 520 : 0); }

  /* ---------- press and hold: on the window it starts your own instance; on the chip it takes you inside ---------- */
  const ring = $('#holdRing'), ringP = ring?.querySelector('.p'); let hold = null;
  function holdStart(e, what) { if (busy || hold) return; hold = { what, x: e.clientX, y: e.clientY, t0: performance.now(), on: false, done: false, i: curApp() };
    hold.raf = requestAnimationFrame(function tick(now) { if (!hold) return; const k = (now - hold.t0 - 200) / 620;
      if (k > 0 && !hold.on) { hold.on = true; ring.style.transform = `translate(${hold.x}px,${hold.y}px)`; ring.classList.add('on'); if (what === 'card') { say('Starting your ' + DB[ORDER[hold.i]].name + '…'); drag = null; spinStart(hold.i); } }
      if (ringP) ringP.style.strokeDashoffset = (169.6 * (1 - clamp(k))).toFixed(1);
      if (k >= 1) { hold.done = true; holdEnd(true); return; } hold.raf = requestAnimationFrame(tick); }); }
  function holdEnd(full) { if (!hold) return; const h = hold; hold = null; cancelAnimationFrame(h.raf); ring.classList.remove('on'); swallow = h.on ? performance.now() : 0;
    if (h.what === 'chip') { if (full) window.LPfly?.enter(); return; }
    if (!h.on) return;
    if (!full) { spinLand(() => say('')); return; }
    const key = ORDER[h.i], a = DB[key], c = cards[h.i];
    // no guest launch from here any more: the hold ends at sign-in, and the app then boots on the visitor's own machine
    spinLand(() => { say(''); if (window.LPfull && window.LPfull()) return; if (a.launch) location.assign(a.launch); else openApp(key, c.el.getBoundingClientRect()); }); }
  // the preview clock: counts only while that demo is really live in front of the visitor (centre window or open panel, tab visible)
  function gate(k) { const a = DB[k]; cards.forEach(c => { if (c.key !== k) return; if (c.frame) { c.frame.remove(); c.frame = null; } c.el.classList.remove('is-live', 'sandbox'); if (!c.el.querySelector('.gt')) c.el.appendChild(gateBox(a)); c.el.classList.add('gated'); });
    if (pnOn && pnKey === k) { pnBody.querySelectorAll('iframe').forEach(f => f.remove()); pnLive = '';
      if (!pnBody.querySelector('img, .ph')) { if (a.img && !a.noimg) { const im = new Image(); im.alt = a.name; im.src = a.img; pnBody.appendChild(im); } else { const d = document.createElement('div'); d.className = 'ph'; d.textContent = a.name; pnBody.appendChild(d); } }
      if (!pnBody.querySelector('.gt')) pnBody.appendChild(gateBox(a)); pn.classList.add('gated'); } }
  setInterval(() => { if (document.hidden) return; const on = new Set(); if (pnOn && pnLive && pnBody.querySelector('iframe')) on.add(pnLive);
    if (!pnOn) cards.forEach(c => { if (c.front && c.frame && c.frame.classList.contains('in') && (DB[c.key].live || DB[c.key].launch)) on.add(c.key); });
    on.forEach(k => { if (!DB[k] || !(DB[k].live || DB[k].launch)) return; USED[k] = (USED[k] || 0) + .25; if (gated(k)) gate(k); });
    if (on.size) try { sessionStorage.setItem('lp-demo', JSON.stringify(USED)); } catch (e) {} }, 250);
  cards.forEach(c => { if (gated(c.key)) { c.el.appendChild(gateBox(DB[c.key])); c.el.classList.add('gated'); } });
  let swallow = 0, sandbox = '';
  av.addEventListener('pointerdown', e => { const t = e.target.closest('.avc'); if (t && cards[+t.dataset.i].front && !mode) holdStart(e, 'card'); });
  nameEl?.addEventListener('pointerdown', e => holdStart(e, 'chip'));
  addEventListener('pointermove', e => { if (hold && !hold.on && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) { cancelAnimationFrame(hold.raf); hold = null; } });
  addEventListener('pointerup', () => holdEnd(false), true); addEventListener('pointercancel', () => holdEnd(false), true);
  nameEl?.addEventListener('click', () => { if (performance.now() - swallow < 400 || window.LPfly?.on) return; const i = curApp(), go = DB[ORDER[i]].launch; if (go) window.open(go, '_blank', 'noopener'); else openApp(ORDER[i], cards[i].el.getBoundingClientRect()); });   /* the name goes to the launcher (it asks for the sign-in); the window itself opens the preview */
  nameEl?.addEventListener('contextmenu', e => e.preventDefault()); av.addEventListener('contextmenu', e => { if (hold) e.preventDefault(); });
  // anything on the page can ask for an app
  // the running total: every paid product these windows replace, once each, verified prices only
  // what the shown apps would cost elsewhere per year (verified prices, each paid product once): only the sign-in line uses it
  { const seen = new Set(); let sum = 0; for (const k of ORDER) { const a = DB[k], n = nkey(a && a.alt), u = a && PPV[Object.keys(PPV).find(x => n && (x === n || x.startsWith(n) || n.startsWith(x)))] || 0; if (u && !seen.has(n)) { seen.add(n); sum += u; } }
    if (sum > 0) { valueUsd = sum; document.querySelectorAll('.gt').forEach(g => { const c = g.closest('.avc'); if (c) g.replaceWith(gateBox(DB[c.dataset.k || cards[+c.dataset.i].key])); }); } }
  window.LPapps = { solve, focus(key) { solve(key); }, get st() { return { cur, curF, face, slotBase, mode, busy, shape, blend, wire: blend > WIRE0 ? wireBox : null, Wv, Hv, P }; } };

  measure(); paintShapes(); paintName(); addEventListener('resize', () => { measure(); cards.forEach(c => { c.cache = {}; }); });
  new IntersectionObserver(es => es.forEach(e => { seen = e.intersectionRatio > .45; const on = e.isIntersecting; if (on && !running) { running = true; lastT = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; }), { threshold: [0, .45, .6] }).observe(av);
})();
