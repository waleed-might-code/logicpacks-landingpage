// logicpacks.io/spaces: creators and their reviewed packs. One search over creators and packs (name, title, summary, labels,
// category), filters by category, label and "has an app that runs". Data: embedded by functions/_directory.js, else
// /api/spaces/directory. Public data only.
(() => {
  const root = document.getElementById('dir');
  const S = { d: null, q: '', cat: null, label: null, app: false, catalog: { images: {}, logos: {} }, more: false, thumbs: {} };
  const UPPER = new Set(['crm', 'kpi', 'erp', '3d', 'ui', 'api', 'sso', 'glb', 'csv', 'html', 'css', 'llm', 'ocr', 'rag', 'seo', 'ai', 'xr', 'cad', 'hr', 'pnl', 'gpu', 'pdf', 'sql', 'p2p', 'usdt']);
  const nice = (n) => { const t = String(n || '').split(/[-_]+/).filter(Boolean).map((w) => (UPPER.has(w) ? w.toUpperCase() : w)).join(' '); return t.charAt(0).toUpperCase() + t.slice(1); };
  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
    return e;
  }
  const icon = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; };
  // a pack's picture: the thumbnail made from its own tested output (scripts/pack-thumbs.py), else an app's catalogue picture
  const pic = (p) => {
    const t = S.thumbs[p.k] || (S.thumbs._byName || {})[p.name];
    if (t && t.thumb) return t.thumb;
    const k = p.app && p.image; if (!k) return null; if (/^https:\/\//.test(k)) return k; const f = S.catalog.images[k]; return f ? '/space/apps/' + f : null;
  };
  const groupOf = (p) => p.category || (p.group ? nice(p.group) : null);

  function packMatches(p, c) {
    if (S.app && !p.runs) return false;
    if (S.label && !(p.labels || []).includes(S.label)) return false;
    if (S.cat && groupOf(p) !== S.cat) return false;
    const q = S.q.trim().toLowerCase();
    if (!q) return true;
    return [p.name, p.title, p.summary, p.category, p.group, ...(p.labels || []), '@' + c.handle, c.display_name].filter(Boolean).join(' ').toLowerCase().includes(q);
  }
  const filtering = () => !!(S.q.trim() || S.cat || S.label || S.app);

  function avatar(c, big) {
    const box = el('span', { class: 'ava' + (big ? ' big' : '') });
    if (c.avatar) box.append(el('img', { src: c.avatar + (big ? '' : '&s=64'), alt: '', loading: 'lazy', decoding: 'async' }));
    else box.append(el('b', { text: c.handle.charAt(0).toUpperCase() }));
    return box;
  }
  function tile(p, c) {
    const im = pic(p);
    return el('a', { class: 'tile' + (im ? ' has-shot' : ''), href: '/@' + c.handle + '/' + p.name },
      im ? el('img', { src: im, alt: '', loading: 'lazy', decoding: 'async' }) : null,
      el('span', { class: 'tt', text: p.app ? p.title : nice(p.name) }),
      p.summary ? el('span', { class: 'ts', text: p.summary }) : null,
      p.runs ? el('span', { class: 'run', text: 'Runs' }) : null);
  }
  function creator(c, hits) {
    const shown = (hits || c.packs).slice(0, 3);
    const nP = c.counts.packs, nA = c.counts.apps;
    return el('article', { class: 'cr', 'data-handle': c.handle },
      el('a', { class: 'cr-h', href: '/@' + c.handle }, avatar(c),
        el('span', { class: 'cr-t' }, el('span', { class: 'cr-n', text: '@' + c.handle }), el('span', { class: 'cr-b', text: c.bio || c.display_name || (c.categories || []).slice(0, 4).join(' · ') || '' })),
        el('span', { class: 'cr-c', text: [nA ? nA + (nA === 1 ? ' app' : ' apps') : '', nP + (nP === 1 ? ' pack' : ' packs')].filter(Boolean).join(' · ') })),
      el('div', { class: 'tiles' }, shown.map((p) => tile(p, c))),
      hits && hits.length > 3 ? el('a', { class: 'cr-more', href: '/@' + c.handle, text: hits.length + ' matching packs' }) : null);
  }

  function chips(xs, cur, set) {
    return el('ul', { class: 'chips big' }, xs.map((x) => el('li', null, el('button', { type: 'button', 'aria-pressed': String(cur === x), onclick: () => { set(cur === x ? null : x); draw(); }, text: x }))));
  }

  function draw() {
    const d = S.d;
    const all = d.creators.flatMap((c) => c.packs.map((p) => [p, c]));
    const count = (f) => { const m = new Map(); for (const [p] of all) for (const k of f(p)) if (k) m.set(k, (m.get(k) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(([k]) => k); };
    const cats = count((p) => [groupOf(p)]).slice(0, 14), labels = count((p) => p.labels || []).slice(0, 18);
    const find = el('input', { class: 'find big', type: 'search', placeholder: 'Search people and packs', 'aria-label': 'Search people and packs', value: S.q,
      oninput: (e) => { S.q = e.target.value; clearTimeout(S.t); S.t = setTimeout(() => { draw(); const f = root.querySelector('.find'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 160); } });
    const head = el('section', { class: 'd-hero' }, el('p', { class: 'addr', text: 'logicpacks.io/spaces' }), el('h1', { text: 'Spaces' }),
      el('p', { class: 'd-sub', text: d.creators.length ? 'People who make packs and apps for AI agents, and what they made. Every pack here was reviewed before it was listed.' : 'People who make packs and apps for AI agents, and what they made.' }),
      d.creators.length ? find : null,
      d.creators.length ? el('div', { class: 'filters' }, chips(cats, S.cat, (v) => { S.cat = v; }),
        el('label', { class: 'tog' }, el('input', { type: 'checkbox', checked: S.app || null, onchange: (e) => { S.app = e.target.checked; draw(); } }), 'Has an app that runs')) : null,
      labels.length ? el('div', { class: 'filters' }, chips(labels, S.label, (v) => { S.label = v; })) : null);
    const f = filtering();
    const shown = [];
    for (const c of d.creators) {
      const hits = c.packs.filter((p) => packMatches(p, c));
      const who = S.q.trim() && !S.cat && !S.label && !S.app && [c.handle, c.display_name, c.bio].filter(Boolean).join(' ').toLowerCase().includes(S.q.trim().toLowerCase());
      if (!f || hits.length || who) shown.push(creator(c, f ? (hits.length ? hits : null) : null));
    }
    const grid = el('section', { class: 'crs' }, el('div', { class: 'crs-h' }, el('h2', { text: f ? 'People' : 'Creators' }), el('span', { class: 'addr', text: shown.length + (shown.length === 1 ? ' creator' : ' creators') })),
      shown.length ? el('div', { class: 'cr-grid' }, shown) : d.creators.length ? el('p', { class: 'none', text: 'Nobody here matches. Try fewer words.' })
        : el('div', null, el('p', { class: 'none', text: 'No public spaces right now.' }),
          el('p', { class: 'd-sub' }, 'Spaces are in beta inside your workspaces: Settings, Beta features. ', el('a', { href: 'https://machines.techrealm.online/', text: 'Open your workspaces' }))));
    let list = null;
    if (f) {
      const hits = all.filter(([p, c]) => packMatches(p, c));
      const cut = S.more ? hits : hits.slice(0, 40);
      list = el('section', { class: 'crs' }, el('div', { class: 'crs-h' }, el('h2', { text: 'Packs' }), el('span', { class: 'addr', text: hits.length + (hits.length === 1 ? ' pack' : ' packs') })),
        hits.length ? el('ul', { class: 'hits' }, cut.map(([p, c]) => el('li', null,
          el('a', { class: 'hn', href: '/@' + c.handle + '/' + p.name, text: p.app ? p.title : nice(p.name) }),
          el('a', { class: 'hb', href: '/@' + c.handle, text: '@' + c.handle }),
          el('span', { class: 'hs', text: p.summary || '' }),
          el('span', { class: 'hl', text: [groupOf(p), ...(p.labels || [])].filter(Boolean).join(' · ') })))) : el('p', { class: 'none', text: 'No pack matches.' }),
        hits.length > cut.length ? el('button', { class: 'go more', type: 'button', onclick: () => { S.more = true; draw(); } }, el('span', { text: 'All ' + hits.length + ' packs' })) : null);
    }
    const start = el('section', { class: 'd-start' }, el('div', null, el('h2', { text: 'Make your own space.' }),
      el('p', { text: 'Claim a handle, push your packs from the terminal, share the link. Ask for a listing here when you are ready.' })),
      el('a', { class: 'go big', href: '/spaces/start' }, icon('mark'), el('span', { text: 'How to start' })));
    root.replaceChildren(...[head, grid, list, start].filter(Boolean), el('footer', { class: 'foot' }, el('a', { href: '/', text: 'logicpacks.io' }), el('a', { href: '/spaces/all', text: 'Spaces by topic' }), el('a', { href: '/spaces/start', text: 'Make your own' }), el('a', { href: '/spaces-list.md', text: 'For agents: .md' })));
    root.dataset.ready = '1';
    const u = new URL(location.href);
    for (const [k, v] of [['q', S.q.trim()], ['category', S.cat], ['label', S.label], ['app', S.app ? '1' : '']]) { if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); }
    history.replaceState(null, '', u.pathname + (u.search || ''));
  }

  async function boot() {
    const qs = new URLSearchParams(location.search);
    S.q = qs.get('q') || ''; S.cat = qs.get('category'); S.label = qs.get('label'); S.app = qs.get('app') === '1';
    try { S.catalog = await (await fetch('/space/catalog.json')).json(); } catch { /* no pictures */ }
    try {
      const r = await fetch('/space/thumbs/index.json');
      if (r.ok) { S.thumbs = await r.json(); S.thumbs._byName = {}; for (const [k, v] of Object.entries(S.thumbs)) if (k !== '_byName' && k.startsWith('waleed-')) S.thumbs._byName[k.slice(k.indexOf('/') + 1)] = v; }
    } catch { /* type cards */ }
    try { S.d = JSON.parse(document.getElementById('lp-dir-data').textContent); } catch { S.d = null; }
    if (!S.d) {
      try { const r = await fetch('/api/spaces/directory'); if (r.ok) S.d = await r.json(); } catch { /* */ }
    }
    if (!S.d) { root.replaceChildren(el('section', { class: 'd-hero' }, el('h1', { text: 'Spaces' }), el('p', { class: 'd-sub', text: 'The directory did not answer. Try again in a minute.' }), el('button', { class: 'go', type: 'button', onclick: () => location.reload() }, el('span', { text: 'Try again' })))); root.dataset.ready = '1'; return; }
    draw();
  }
  boot();
})();
