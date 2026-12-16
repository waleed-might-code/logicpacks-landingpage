// Community packs from Spaces: the "By the community" section (featured carousel + one carousel row per category) and the
// "View more" sheet (apps + packs, one search).
// Behind one switch: flags.json {"community": true|false} (ours, data only). Off or missing = the section and the sheet's "From Spaces"
// group are not on the page and the registry is never asked. The spaces agent turns it on when logicpacks.io/@owner/<pack> pages are live.
// Data: the registry's public reads, anonymous, CORS *. Only spaces that are listed (public-approved) are ever shown.
//   GET /v1/spaces             owner, category, visibility, pack count per space (small, read once)
//   GET /v1/packs?space=<id>   one space's packs: the paging unit, so nothing ever pulls the whole registry
//   GET /v1/packs?q=<words>    search in the sheet
// A pack's picture: its `thumbnail` (or `thumb` / `image`) when it is an https address on logicpacks.io; `preview` (mp4/webm, same rule) plays on hover.
// Without a picture the card shows the pack's own cube. Every pack links to logicpacks.io/@owner/<pack>, every creator to /@owner. Nothing else.
(() => {
  const API = 'https://api.logicpacks.io', SITE = 'https://logicpacks.io';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
  const getJ = u => { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
    return fetch(u, { cache: 'no-store', signal: ctl.signal }).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).finally(() => clearTimeout(to)); };
  const HANDLE = /^[a-z][a-z0-9_]{1,29}$/, SLUG = /^[a-z0-9][a-z0-9._-]{0,80}$/, OURS = /^https:\/\/([a-z0-9-]+\.)*logicpacks\.io\/[^\s"'<>]*$/;

  /* ---------- data ---------- */
  let spacesP = null; const packsOf = {};
  const listed = s => s && s.visibility === 'public-approved' && HANDLE.test(String(s.owner || '')) && SLUG.test(String(s.id || ''));
  const unreviewed = s => s.reviewed === false || s.review === 'pending' || s.listing === 'pending';
  // pictures: the site's thumbnail index (same origin; made from each pack's own outputs). Kinds image/page/pdf/app are pictures; type/data cards are not (cube instead).
  let TH = {};
  function spaces() { if (!spacesP) spacesP = getJ('/space/thumbs/index.json').then(j => { TH = j || {}; }, () => {}).then(() => getJ(API + '/v1/spaces')).then(j => { const m = {}; for (const s of (j && j.spaces) || []) if (listed(s)) m[s.id] = s; return m; }).catch(e => { spacesP = null; throw e; }); return spacesP; }
  const keep = (m, list) => (list || []).filter(p => p && SLUG.test(String(p.name || '')) && m[p.space]).map(p => Object.assign({}, p, { _s: m[p.space] }));
  function spacePacks(id) { if (!packsOf[id]) packsOf[id] = Promise.all([spaces(), getJ(API + '/v1/packs?space=' + encodeURIComponent(id))]).then(([m, j]) => keep(m, j && j.packs)).catch(e => { delete packsOf[id]; throw e; }); return packsOf[id]; }
  const searchPacks = q => Promise.all([spaces(), getJ(API + '/v1/packs?q=' + encodeURIComponent(q))]).then(([m, j]) => keep(m, j && j.packs));
  const NICE = { 'xr-games': 'XR & games', 'ai-training': 'AI training', 'agents-ai': 'AI agents', 'documents-research': 'Documents & research', 'data-growth': 'Data & growth', 'video-media': 'Video & media',
    'self-hosting-infra': 'Self-hosting', 'dev-tools': 'Dev tools', 'messaging-social': 'Messaging & social', 'media-creative': 'Media & creative', 'personal-tools': 'Personal tools', 'infra': 'Infrastructure' };
  const catName = c => NICE[c] || String(c || 'Other').split('-').map((w, i) => /^(ai|xr|cad|seo|api|mcp)$/.test(w) ? w.toUpperCase() : i ? w : w[0].toUpperCase() + w.slice(1)).join(' ');
  const packName = n => { const t = String(n).replace(/[-_]+/g, ' '); return t[0].toUpperCase() + t.slice(1); };
  const hue = h => { let x = 0; for (const c of h) x = (x * 31 + c.charCodeAt(0)) % 360; return x; };
  const thumbOf = p => { const t = TH[p.space + '/' + p.name]; return t && /^(image|page|pdf|app)$/.test(t.kind) && /^\/space\/thumbs\/[a-z0-9._\/-]+\.webp$/.test(t.thumb) ? SITE + t.thumb : ([p.thumbnail, p.thumb, p.image].find(u => typeof u === 'string' && OURS.test(u)) || ''); };
  const prevOf = p => typeof p.preview === 'string' && OURS.test(p.preview) && /\.(mp4|webm)(\?|$)/i.test(p.preview) ? p.preview : '';
  // categories as the spaces list them, biggest first; empty ones never show
  async function cats() { const m = await spaces(), by = {};
    for (const s of Object.values(m)) { if (!(s.packs > 0)) continue; const k = s.category || 'other'; (by[k] = by[k] || { id: k, spaces: [], n: 0 }).spaces.push(s); by[k].n += s.packs; }
    const L = Object.values(by); L.forEach(c => c.spaces.sort((a, b) => (b.updated || 0) - (a.updated || 0) || b.packs - a.packs)); return L.sort((a, b) => b.n - a.n || a.id.localeCompare(b.id)); }
  // packs of a category, filling from its spaces in order; returns [packs, next space index]
  async function fill(c, from, want) { let out = [], i = from;
    while (out.length < want && i < c.spaces.length) { const batch = c.spaces.slice(i, i + 3); i += batch.length; (await Promise.all(batch.map(s => spacePacks(s.id)))).forEach(l => { out = out.concat(l); }); }
    return [out, i]; }

  /* ---------- one pack, one card: picture on top (or the pack's cube), name, who made it, labels ---------- */
  const CUBE = '<svg class="cp-cube" viewBox="0 0 40 40" aria-hidden="true"><path class="t" d="M20 4 34 12 20 20 6 12Z"/><path class="l" d="M6 12 20 20V36L6 28Z"/><path class="r" d="M34 12 20 20V36L34 28Z"/><path class="e" d="M20 4 34 12V28L20 36 6 28V12Z M6 12 20 20 34 12 M20 20V36"/></svg>';
  function avatar(s) { const i = el('i', 'cp-av'); const src = typeof s.avatar === 'string' && OURS.test(s.avatar) ? s.avatar : '';
    if (src) { const im = new Image(); im.alt = ''; im.loading = 'lazy'; im.src = src; i.appendChild(im); } else { i.style.setProperty('--hu', hue(s.owner)); i.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><use href="#mark"/></svg>'; } return i; }
  function card(p, tag, opt = {}) { const s = p._s, c = el(tag || 'div', 'cp' + (opt.big ? ' big' : '')), u = SITE + '/@' + s.owner + '/' + encodeURIComponent(p.name);
    c.style.setProperty('--hu', hue(p.category || s.category || 'x'));
    const media = el('div', 'cp-m'), th = thumbOf(p), pv = prevOf(p);
    if (th) { const im = new Image(); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = th; im.onerror = () => { im.remove(); media.innerHTML = CUBE; c.classList.remove('has-th'); }; media.appendChild(im); c.classList.add('has-th'); }
    else media.innerHTML = CUBE;
    if (th && pv) { let v = null; const on = () => { if (RM) return; if (!v) { v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.src = pv; media.appendChild(v); } v.play().catch(() => {}); c.classList.add('pv'); };
      const off = () => { if (v) v.pause(); c.classList.remove('pv'); }; c.addEventListener('pointerenter', on); c.addEventListener('pointerleave', off); c.addEventListener('focusin', on); c.addEventListener('focusout', off); }
    const a = el('a', 'cp-n', packName(p.name)); a.href = u; a.title = s.owner + '/' + p.name;
    const by = el('a', 'cp-by'); by.href = SITE + '/@' + s.owner; by.append(avatar(s), el('span', '', '@' + s.owner));
    const lb = el('span', 'cp-t'); const v = /^L\d$/.test(String(p.verification || '')) ? p.verification : ''; if (v) lb.appendChild(el('em', 'v', v)); if (!opt.inCat) lb.appendChild(el('em', '', catName(p.category || s.category)));
    if (p.workflow) lb.appendChild(el('em', '', 'Workflow'));
    c.append(media, a, by);
    if (opt.big) c.appendChild(el('p', 'cp-l', String(p.summary || s.description || '').replace(/\s+/g, ' ').trim()));
    c.appendChild(lb);
    if (unreviewed(s)) { const w = el('i', 'cp-warn'); w.setAttribute('role', 'img'); w.setAttribute('aria-label', 'This space is not reviewed yet'); w.title = 'This space is not reviewed yet'; w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 22 20H2Z"/><path d="M12 10v4.5M12 17.2v.1"/></svg>'; c.appendChild(w); }
    return c; }
  const errBox = retry => { const d = el('div', 'cm-msg err'); d.append(el('span', '', 'Could not reach Spaces right now.')); const b = el('button', 'chip', 'Try again'); b.type = 'button'; b.addEventListener('click', retry); d.appendChild(b); return d; };

  /* ---------- a carousel row: native sideways scroll (swipe, trackpad), snap to cards, arrows, arrow keys ---------- */
  const ARROW = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
  function row(label, kind) { const w = el('div', 'rw' + (kind ? ' ' + kind : '')), s = el('div', 'rw-s'); s.tabIndex = 0; s.setAttribute('role', 'group'); s.setAttribute('aria-label', label);
    const pv = el('button', 'rw-a prev'), nx = el('button', 'rw-a next'); pv.type = nx.type = 'button'; pv.innerHTML = ARROW(-1); nx.innerHTML = ARROW(1); pv.setAttribute('aria-label', 'Previous in ' + label); nx.setAttribute('aria-label', 'Next in ' + label);
    const step = d => { const k = s.querySelector('.cp, .rw-all'); const cw = k ? k.getBoundingClientRect().width + 12 : 200, n = Math.max(1, Math.floor(s.clientWidth / cw)); s.scrollBy({ left: d * n * cw, behavior: RM ? 'auto' : 'smooth' }); };
    const ends = () => { const max = s.scrollWidth - s.clientWidth - 2; pv.disabled = s.scrollLeft <= 2; nx.disabled = s.scrollLeft >= max; w.classList.toggle('fits', max <= 0); };
    pv.addEventListener('click', () => step(-1)); nx.addEventListener('click', () => step(1)); s.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends);
    s.addEventListener('keydown', e => { if (e.target !== s) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
    w.append(pv, s, nx); w._s = s; w._ends = ends; w._step = step; requestAnimationFrame(ends); return w; }

  /* ---------- the section ---------- */
  const sec = $('#comm'), grid = $('#commGrid'), chips = $('#commCats'), more = $('#commMore'), feat = $('#commFeat');
  const PER_ROW = 12, PAGE_CATS = 3, PER_PAGE = 12, FEAT_N = 8;
  let C = [], ci = 0, sel = '', selI = 0, selBuf = [], busy = false, started = false, featRow = null, featT = 0, featHold = false;
  window.LPcomm = { get state() { return { on: !!(sec && !sec.hidden), started, sel, cats: C.map(c => c.id), shown: grid ? grid.querySelectorAll('.cp').length : 0, feat: feat ? feat.querySelectorAll('.cp').length : 0,
    groups: grid ? [...grid.querySelectorAll('.cg h3')].map(h => h.firstChild.textContent) : [], more: more ? !more.hidden : false, busy }; } };
  function group(c, asRow) { let g = grid.querySelector(`.cg[data-c="${CSS.escape(c.id)}"]`); if (g) return g; g = el('div', 'cg'); g.dataset.c = c.id; const h = el('h3'); h.appendChild(document.createTextNode(catName(c.id)));
    g.appendChild(h); if (asRow) { const r = row(catName(c.id)); g.appendChild(r); g._r = r; } else { const r = el('div', 'cg-r'); g.appendChild(r); g._g = r; } grid.appendChild(g); return g; }
  function allBtn(c, tile) { const b = el('button', tile ? 'rw-all' : 'cg-all', tile ? '' : 'All ' + c.n); b.type = 'button'; b.setAttribute('aria-label', 'All ' + c.n + ' packs in ' + catName(c.id));
    if (tile) b.innerHTML = `<b>All ${c.n}</b><span>${catName(c.id).replace(/[<&]/g, '')}</span>`; b.addEventListener('click', () => pick(c.id, true)); return b; }
  function buildFeat(lists) { if (!feat || featRow) return; const pool = []; for (let k = 0; pool.length < FEAT_N && k < PER_ROW; k++) for (const l of lists) if (l[k] && pool.length < FEAT_N) pool.push(l[k]);
    pool.sort((a, b) => !!thumbOf(b) - !!thumbOf(a)); if (!pool.length) return;
    featRow = row('Featured packs', 'feat'); pool.forEach(p => featRow._s.appendChild(card(p, 'div', { big: true }))); feat.appendChild(featRow); feat.hidden = false; featRow._ends();
    // turns by itself every 5 s; stops while the pointer or focus is on it, while it is off screen or the tab is hidden; never under reduced motion
    if (RM) return; const s = featRow._s; let vis = false;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(featRow);
    featRow.addEventListener('pointerenter', () => { featHold = true; }); featRow.addEventListener('pointerleave', () => { featHold = false; });
    featRow.addEventListener('focusin', () => { featHold = true; }); featRow.addEventListener('focusout', () => { featHold = false; });
    featT = setInterval(() => { if (featHold || !vis || document.hidden) return; if (s.scrollLeft >= s.scrollWidth - s.clientWidth - 4) s.scrollTo({ left: 0, behavior: 'smooth' }); else featRow._step(1); }, 5000); }
  async function page() { if (busy || !grid) return; busy = true; more.disabled = true; grid.querySelector('.cm-msg')?.remove(); sec.classList.add('loading');
    try {
      if (!C.length) { C = await cats(); paintChips(); }
      if (!C.length) { grid.appendChild(el('div', 'cm-msg', 'No community packs yet.')); more.hidden = true; return; }
      if (!sel) { const take = C.slice(ci, ci + PAGE_CATS), got = await Promise.all(take.map(c => fill(c, 0, PER_ROW)));
        if (!ci) buildFeat(got.map(g => g[0]));
        take.forEach((c, k) => { const ps = got[k][0].slice(0, PER_ROW); if (!ps.length) return; const g = group(c, true), s = g._r._s; ps.forEach(p => s.appendChild(card(p, 'div', { inCat: true })));
          if (c.n > ps.length) s.appendChild(allBtn(c, true)); g._r._ends(); requestAnimationFrame(g._r._ends); });
        ci += take.length; more.hidden = ci >= C.length; }
      else { const c = C.find(x => x.id === sel); const [ps, ni] = await fill(c, selI, PER_PAGE - selBuf.length); selBuf = selBuf.concat(ps); selI = ni;   // whole spaces come in; one page is shown, the rest waits
        const r = group(c, false)._g; selBuf.splice(0, PER_PAGE).forEach(p => r.appendChild(card(p, 'div', { inCat: true }))); more.hidden = !selBuf.length && selI >= c.spaces.length; }
    } catch (e) { grid.appendChild(errBox(() => page())); more.hidden = true; }
    finally { busy = false; more.disabled = false; sec.classList.remove('loading'); } }
  function paintChips() { chips.innerHTML = ''; const all = el('button', 'cc on', 'All'); all.type = 'button'; all.dataset.c = ''; chips.appendChild(all);
    for (const c of C) { const b = el('button', 'cc', catName(c.id)); b.type = 'button'; b.dataset.c = c.id; chips.appendChild(b); }
    chips.querySelectorAll('.cc').forEach(b => { b.setAttribute('aria-pressed', b.dataset.c === sel ? 'true' : 'false'); b.addEventListener('click', () => pick(b.dataset.c)); }); }
  function pick(id, scroll) { if (busy) return; sel = id; selI = 0; selBuf = []; ci = 0; grid.innerHTML = ''; if (feat) feat.hidden = !!sel || !featRow;
    chips.querySelectorAll('.cc').forEach(b => { const on = b.dataset.c === sel; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (scroll) sec.scrollIntoView({ block: 'start' }); page(); }

  /* ---------- the sheet: one search box, two groups (our apps, packs from Spaces) ---------- */
  const vm = $('#vm'), vmIn = $('#vmIn'), vmApps = $('#vmApps'), vmPacks = $('#vmPacks'), vmMore = $('#vmMore'), vmAppsN = $('#vmAppsN'), NOTYET = window.LPflags && window.LPflags.lineup ? 'Coming soon' : 'Preview, not runnable yet';
  let COMM = false, vmAll = false, vmOn = false, vmFrom = null, vmTok = 0, vmList = [], vmShown = 0, vmSp = 0, vmSpaces = null, vmBusy = false, qT = 0;
  const norm = t => String(t || '').toLowerCase();
  function appRows(q) { const L = (window.LPcat && window.LPcat.all) || [], w = norm(q).split(/\s+/).filter(Boolean);
    const hit = a => w.every(t => [a.name, a.alt_to.join(' '), a.outcome, a.category, a.key].some(x => norm(x).includes(t)));
    const seen = new Set(), rows = L.filter(hit).sort((a, b) => (!!b.run - !!a.run) || (b.card - a.card) || (!!b.outcome - !!a.outcome) || a.name.localeCompare(b.name)).filter(a => { const n = norm(a.name); if (seen.has(n)) return false; seen.add(n); return true; });   // one row per app name
    vmApps.innerHTML = ''; vmAppsN.textContent = rows.length ? String(rows.length) : ''; const cap = q || vmAll || !COMM ? rows.length : 6;
    if (rows.length > cap) { const li = el('li', 'va-all'); const b = el('button', 'cg-all', 'All ' + rows.length + ' apps'); b.type = 'button'; b.addEventListener('click', () => { vmAll = true; appRows(vmIn.value.trim()); vmApps.querySelectorAll('.va-b')[cap]?.focus(); }); li.appendChild(b); queueMicrotask(() => vmApps.appendChild(li)); }
    if (!rows.length) { vmApps.appendChild(el('li', 'cm-msg', q ? 'No app matches.' : 'Apps are still loading.')); return; }
    for (const a of rows.slice(0, cap)) { const li = el('li', 'va'); const b = el('button', 'va-b'); b.type = 'button';
      let t; if (a.img) { t = new Image(); t.loading = 'lazy'; t.alt = ''; t.src = a.img; t.onerror = () => t.replaceWith(el('i', 't')); } else t = el('i', 't');
      const s = el('span'); const nm = el('b'); if (window.LPhas && window.LPhas(a.key)) nm.innerHTML = window.LPicon(a.key, a.key); nm.append(a.name); s.append(nm, el('small', '', [a.outcome, a.alt_to.length ? 'in place of ' + a.alt_to.slice(0, 2).join(', ') : ''].filter(Boolean).join(' · ')));
      b.append(t, s); b.addEventListener('click', () => window.LPapp && window.LPapp.show(a.key, b.getBoundingClientRect())); li.appendChild(b);
      if (a.run) { const o = el('a', 'va-o', a.way || 'Sign in'); o.href = a.run; o.target = '_blank'; o.rel = 'noopener'; li.appendChild(o); } else li.appendChild(el('em', 'va-n', NOTYET));
      vmApps.appendChild(li); } }
  function packMsg(t, retry) { vmPacks.querySelector('.cm-msg')?.remove(); const li = el('li', 'cm-msg' + (retry ? ' err' : ''), t); if (retry) { const b = el('button', 'chip', 'Try again'); b.type = 'button'; b.addEventListener('click', retry); li.appendChild(b); } vmPacks.appendChild(li); }
  function showPacks(n) { const add = vmList.slice(vmShown, vmShown + n); for (const p of add) vmPacks.appendChild(card(p, 'li')); vmShown += add.length; }
  async function vmPage(first) { if (!COMM || vmBusy) return; const tok = vmTok, q = vmIn.value.trim(); vmBusy = true; vmMore.disabled = true; vmPacks.querySelector('.cm-msg')?.remove();
    try {
      if (q) { if (first) { vmList = await searchPacks(q); if (tok !== vmTok) return; } showPacks(PER_PAGE); vmMore.hidden = vmShown >= vmList.length; if (!vmList.length) packMsg('No community pack matches.'); }
      else { if (!vmSpaces) { const m = await spaces(); vmSpaces = Object.values(m).filter(s => s.packs > 0).sort((a, b) => (b.updated || 0) - (a.updated || 0)); } if (tok !== vmTok) return;
        while (vmList.length - vmShown < PER_PAGE && vmSp < vmSpaces.length) { const batch = vmSpaces.slice(vmSp, vmSp + 3); vmSp += batch.length; (await Promise.all(batch.map(s => spacePacks(s.id)))).forEach(l => { vmList = vmList.concat(l); }); if (tok !== vmTok) return; }
        showPacks(PER_PAGE); vmMore.hidden = vmShown >= vmList.length && vmSp >= vmSpaces.length; if (!vmList.length) packMsg('No community packs yet.'); }
    } catch (e) { if (tok === vmTok) { vmMore.hidden = true; packMsg('Could not reach Spaces right now.', () => { vmTok++; vmBusy = false; resetPacks(); vmPage(true); }); } }
    finally { if (tok === vmTok) { vmBusy = false; vmMore.disabled = false; } } }
  function resetPacks() { vmPacks.innerHTML = ''; vmList = []; vmShown = 0; vmSp = 0; vmMore.hidden = true; }
  function search() { vmTok++; vmBusy = false; appRows(vmIn.value.trim()); if (!COMM) return; resetPacks(); packMsg('Loading…'); clearTimeout(qT); qT = setTimeout(() => vmPage(true), vmIn.value.trim() ? 260 : 0); }
  function openVm() { if (!vm || vmOn || (window.LPflags && window.LPflags.apps === false)) return; window.LPfind && window.LPfind.close(); vmOn = true; vmFrom = document.activeElement; vmAll = false; vm.classList.add('on'); vm.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('vm-on'); vmIn.value = ''; search(); vmIn.focus({ preventScroll: true }); }
  function closeVm() { if (!vmOn) return; vmOn = false; vmTok++; vm.classList.remove('on'); vm.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('vm-on'); if (vmFrom && vmFrom.focus) vmFrom.focus({ preventScroll: true }); }
  window.LPvm = { get open() { return vmOn; }, get community() { return COMM; }, show: openVm, close: closeVm };
  if (vm) {
    vmIn.addEventListener('input', search); vmMore.addEventListener('click', () => vmPage(false)); $('#vmX').addEventListener('click', closeVm);
    vm.addEventListener('pointerdown', e => { if (e.target === vm) closeVm(); });
    document.querySelectorAll('[data-vm]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openVm(); }));
    addEventListener('lp-catalog', () => { if (vmOn) appRows(vmIn.value.trim()); });
    addEventListener('keydown', e => { if (!vmOn || (window.LPapp && window.LPapp.open) || (window.LPfind && window.LPfind.open)) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeVm(); return; }
      if (e.key === 'Tab') { const f = [...vm.querySelectorAll('input, button:not([disabled]), a[href]')].filter(x => x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
      e.stopImmediatePropagation(); }, true);
  }

  /* ---------- the switch: nothing community-related shows or loads until flags.json says so ---------- */
  fetch('flags.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(f => {
    COMM = !!(f && f.community === true);
    document.documentElement.classList.toggle('comm-on', COMM); window.LPcomm.flag = COMM;
    if (vmOn) search();
    if (!COMM || !sec || !grid || !more) return;
    sec.hidden = false; more.addEventListener('click', () => page());
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !started) { started = true; io.disconnect(); page(); } }, { rootMargin: '900px 0px' }); io.observe(sec);
    dispatchEvent(new Event('lp-comm'));
  });
})();
