// The quiet house after the show: reveals, pack cubes, Everyday/Nightly, the header.
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));

  // packs: mixed small molecules (fullerene, cube, pyramid, octahedron), each one an app, bonding into one network
  // with flags.js outcomes on, the molecules are the outcomes: each one lights its real output in the frame above
  const FL = window.LPflags || {}, OC = Array.isArray(FL.outcomes) && FL.outcomes.length ? FL.outcomes : null;
  const PACKS = OC ? OC.map(o => [o.name, o.shape, o.key]) : [['Rank on Google', 0, 'openseo'], ['Track every customer', 1, 'twenty'], ['Automate the busywork', 2, 'n8n'], ['Sketch it together', 3, 'excalidraw'], ['Dashboards for any data', 0, 'grafana'], ['Send the newsletter', 2, 'listmonk-dash']];
  const PH = innerWidth < 760;
  const LAY = OC ? OC.map((o, i) => PH ? [14 + 72 * i / Math.max(1, OC.length - 1), i % 2 ? 56 : 36, 88] : [14 + 72 * i / Math.max(1, OC.length - 1), i % 2 ? 56 : 38, 128]) : PH ? [[30, 15, 140], [76, 11, 92], [70, 40, 118], [26, 52, 96], [42, 80, 112], [80, 72, 88]]
                 : [[12, 52, 210], [30, 22, 120], [47, 60, 170], [63, 24, 110], [78, 58, 150], [92, 30, 92]];
  const BONDS = OC ? OC.slice(1).map((o, i) => [i, i + 1]) : PH ? [[0, 1], [0, 2], [2, 3], [2, 4], [4, 5], [1, 2], [3, 4]] : [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [2, 4], [4, 5], [3, 5]];
  const shelf = $('#shelf'), can = shelf && shelf.querySelector('.shelf-gl'), cx2 = can && can.getContext('2d');
  let shelfIn = 0, shelfT0 = 0, hoverPk = -1, tags = [], lastT = performance.now();
  const mols = PACKS.map(([name, sh], i) => ({ name, sh, yaw: i * 1.3, pitch: .35 + (i % 3) * .12, spin: (.18 + (i % 4) * .06) * (i % 2 ? -1 : 1), kick: 0, hl: 0 }));
  // the headline names one outcome at a time, and that pack is the one lit
  const OUT = OC ? OC.map(o => o.line) : ['Ranking you on Google', 'Tracking every customer', 'Automating the busywork', 'Sketching with your team', 'Putting any data on a dashboard', 'Sending the newsletter'];
  const outSlot = $('#outSlot'); let act = 0, actAt = 0, hold = 0;
  let want = 0;
  // the frame: the lit outcome's clip, muted. A clip is only asked for when its outcome is lit and the section is near; a tap opens it large
  const oF = OC && $('#out'), oM = $('#outM'), oEls = [], big = $('#big'), bigV = $('#bigV'); let outNear = false;
  function outShow(i) { if (!oF || !outNear) return; const o = OC[i], base = 'assets/outcomes/' + o.key; let m = oEls[i];
    if (!m) { m = oEls[i] = document.createElement(RM ? 'img' : 'video'); if (!RM) { m.muted = m.loop = m.playsInline = true; m.setAttribute('muted', ''); m.setAttribute('playsinline', ''); m.preload = 'auto'; m.poster = base + '.jpg'; m.src = base + '.mp4'; } else { m.alt = ''; m.src = base + '.jpg'; } oM.appendChild(m); }
    oEls.forEach((e, j) => { if (!e) return; e.classList.toggle('on', j === i); if (!RM) { if (j === i && !(big && big.open)) { const p = e.play(); p && p.catch(() => {}); } else e.pause(); } });
    oF.setAttribute('aria-label', 'Watch larger: ' + o.name); }
  if (oF) { oF.hidden = false; $('#packs').classList.add('lib'); shelf && shelf.setAttribute('aria-label', 'Outcomes: ' + OC.map(o => o.name).join(', '));
    new IntersectionObserver(es => es.forEach(e => { outNear = e.isIntersecting; if (outNear) outShow(want); else oEls.forEach(v => v && v.pause && v.pause()); }), { rootMargin: '300px 0px' }).observe(oF);
    if (big && big.showModal) { oF.addEventListener('click', () => { const b = 'assets/outcomes/' + OC[want].key; bigV.poster = b + '.jpg'; bigV.src = b + '-l.mp4'; bigV.setAttribute('aria-label', OC[want].name); big.showModal(); outShow(want); if (!RM) { const p = bigV.play(); p && p.catch(() => {}); } });
      $('#bigX').addEventListener('click', () => big.close()); big.addEventListener('click', e => { if (e.target === big) big.close(); });
      big.addEventListener('close', () => { bigV.pause(); bigV.removeAttribute('src'); bigV.load(); outShow(want); }); } }
  else { const h = $('#outHead'); if (h) h.textContent = 'The best open software.'; }
  function setAct(i, now) { if (i === want) return; want = i; outShow(i); if (window.LPtype && outSlot) window.LPtype(outSlot, OUT[i], () => { act = i; actAt = performance.now(); }); else { act = i; actAt = now; } }
  if (shelf) tags = mols.map(m => { const t = document.createElement('div'); t.className = 'pk-tag'; t.textContent = m.name; shelf.appendChild(t); return t; });
  // the shelf follows the catalog: agentic / AI apps take the first shapes, and no shape stands for an app without a paid product to compare with
  function shelfCat() { if (OC) return; const L = window.LPcat; if (!L || !L.shelf || !L.shelf.length) return; const ok = new Set(L.shelf.map(o => o.key)), has = k => list.some(p => p[2] === k);
    const ag = L.order.filter(o => o.agentic && o.outcome); let list = ag.map(o => [o.outcome, 0, o.key, o.outcome]);
    PACKS.forEach((p, i) => { if (ok.has(p[2]) && !has(p[2])) list.push([p[0], p[1], p[2], OUT[i]]); });
    for (const o of L.shelf) { if (list.length >= PACKS.length) break; if (o.outcome && !has(o.key)) list.push([o.outcome, 0, o.key, o.outcome]); }
    if (list.length < PACKS.length) return; list.slice(0, PACKS.length).forEach((p, i) => { PACKS[i] = [p[0], PACKS[i][1], p[2]]; OUT[i] = p[3]; mols[i].name = p[0]; if (tags[i]) tags[i].textContent = p[0]; });
    if (outSlot && !outSlot._busy) { const b = outSlot.querySelector('b'); if (b && b.textContent !== OUT[act]) b.textContent = OUT[act]; }
    if (shelf) shelf.setAttribute('aria-label', 'What you get: ' + PACKS.map(p => p[0]).join(', ')); }
  shelfCat(); addEventListener('lp-catalog', shelfCat);
  const shelfScale = () => PH ? Math.min(1, innerWidth / 430) : Math.min(1.15, innerWidth / 1440);
  function shelfSize() { if (!can) return; const r = can.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); can.width = Math.round(r.width * d); can.height = Math.round(r.height * d); can._d = d; can._w = r.width; can._h = r.height; }
  function centres(Wc, Hc) { const ox = Wc * .02 / 1.04, oy = Hc * .04 / 1.08, sc = shelfScale(); return { ox, oy, C: LAY.map((L, i) => ({ x: ox + L[0] / 100 * (Wc - 2 * ox), y: oy + L[1] / 100 * (Hc - 2 * oy), r: L[2] * sc * .5 * (hoverPk === i ? 1.12 : 1) })) }; }
  function drawShelf(t) {
    const S = window.lpShapes; if (!cx2 || !S || !can._w) return;
    const d = can._d, Wc = can._w, Hc = can._h, { ox, oy, C } = centres(Wc, Hc), k = (t - shelfT0) / 1000;
    cx2.setTransform(d, 0, 0, d, 0, 0); cx2.clearRect(0, 0, Wc, Hc);
    // bonds between packs grow one by one and snap shut with a flash
    BONDS.forEach(([a, b], q) => {
      const A = C[a], B2 = C[b], dx = B2.x - A.x, dy = B2.y - A.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const x0 = A.x + ux * A.r * .95, y0 = A.y + uy * A.r * .95, full = L - A.r * .95 - B2.r * .95;
      const g = Math.min(1, Math.max(0, (k - .5 - q * .22) / .55)); if (g <= 0) return;
      const e = 1 - Math.pow(1 - g, 3), fl = g >= 1 ? Math.max(0, 1 - (k - .5 - q * .22 - .55) / .5) : 0;
      const toA = a === act || b === act ? Math.max(mols[a].hl, mols[b].hl) : 0;
      cx2.strokeStyle = `rgb(${Math.round(52 + 150 * Math.max(fl, toA * .5))},${215 + Math.round(40 * Math.max(fl, toA))},${Math.round(122 + 100 * Math.max(fl, toA * .5))})`; cx2.lineWidth = 3 + fl * 3 + toA * 1.5; cx2.lineCap = 'round';
      cx2.shadowColor = 'rgba(34,197,94,.9)'; cx2.shadowBlur = 8 + fl * 14;
      cx2.beginPath(); cx2.moveTo(x0, y0); cx2.lineTo(x0 + ux * full * e, y0 + uy * full * e); cx2.stroke();
      cx2.fillStyle = '#b6ffd0'; [[x0, y0], ...(g >= 1 ? [[x0 + ux * full, y0 + uy * full]] : [])].forEach(([x, y]) => { cx2.beginPath(); cx2.arc(x, y, 4.5 + fl * 3, 0, 7); cx2.fill(); });
      if (toA > .05 && g >= 1 && !RM) { let ph = ((t - actAt) / 700) % 1; if (a === act) ph = 1 - ph; cx2.fillStyle = `rgba(230,255,240,${toA})`; cx2.beginPath(); cx2.arc(x0 + ux * full * ph, y0 + uy * full * ph, 5.5, 0, 7); cx2.fill(); }
    });
    cx2.shadowBlur = 0;
    // each pack: ball-and-stick, turning
    mols.forEach((m, i) => {
      const sh = S[m.sh], c = C[i], ap = Math.min(1, Math.max(0, (k - i * .12) / .7)); if (ap <= 0) return;
      m.hl += ((i === act ? 1 : 0) - m.hl) * (RM ? 1 : .12); const hl = m.hl;
      const ea = 1 - Math.pow(1 - ap, 3), R = c.r * ea / sh.S * (1 + hl * .2), cy = Math.cos(m.yaw), sy = Math.sin(m.yaw), cp = Math.cos(m.pitch), sp = Math.sin(m.pitch);
      const P = sh.pos.map(p => { const x = p.x * cy + p.z * sy, z = -p.x * sy + p.z * cy, y = p.y * cp - z * sp, z2 = p.y * sp + z * cp; const f = 1 + z2 / sh.S * .12; return [c.x + x * R * f, c.y - y * R * f, z2 / sh.S]; });
      sh.bonds.map(([a, b]) => [a, b, (P[a][2] + P[b][2]) / 2]).sort((u, v) => u[2] - v[2]).forEach(([a, b, z]) => {
        const l = Math.min(1, (.5 + .5 * z) * (.55 + hl * .8)); cx2.strokeStyle = `rgba(${Math.round(30 + 90 * l + hl * 60)},${Math.round(150 + 90 * l)},${Math.round(80 + 80 * l + hl * 30)},${.55 + .45 * l})`; cx2.shadowColor = 'rgba(34,197,94,.9)'; cx2.shadowBlur = hl * 10;
        cx2.lineWidth = Math.max(1.2, R * sh.S * (m.sh === 0 ? .028 : .035)) * (.7 + .5 * l);
        cx2.beginPath(); cx2.moveTo(P[a][0], P[a][1]); cx2.lineTo(P[b][0], P[b][1]); cx2.stroke(); });
      P.map((p, j) => [p, j]).filter(([, j]) => sh.sc[j] > 0).sort((u, v) => u[0][2] - v[0][2]).forEach(([[x, y, z], j]) => {
        cx2.shadowBlur = 0; const l = Math.min(1, (.5 + .5 * z) * (.6 + hl * .7)), r = Math.max(1.5, R * sh.S * (m.sh === 0 ? .055 : .07) * sh.sc[j] * (.75 + .4 * l));
        const gr = cx2.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, `rgba(220,255,232,${.7 + .3 * l})`);
        gr.addColorStop(.45, `rgb(${Math.round(40 + 60 * l)},${Math.round(190 + 50 * l)},${Math.round(100 + 40 * l)})`); gr.addColorStop(1, 'rgb(8,60,30)');
        cx2.fillStyle = gr; cx2.beginPath(); cx2.arc(x, y, r, 0, 7); cx2.fill(); });
      if (tags[i]) { const tw = tags[i].offsetWidth / 2 + 8, sw2 = shelf.clientWidth; tags[i].style.left = Math.min(Math.max(can.offsetLeft + c.x, tw), Math.max(tw, sw2 - tw)).toFixed(1) + 'px'; tags[i].style.top = (can.offsetTop + c.y + c.r * (1 + hl * .2) + 10).toFixed(1) + 'px'; tags[i].dataset.cy = (can.offsetTop + c.y + c.r * (1 + hl * .2)).toFixed(0); tags[i].classList.toggle('on', hoverPk === i || act === i); }
    });
  }
  if (shelf && can) {
    shelfSize(); addEventListener('resize', shelfSize);
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !shelfIn) { shelfIn = 1; shelfT0 = performance.now(); } }), { threshold: .25 }).observe(shelf);
    const pick = e => { const r = can.getBoundingClientRect(), { C } = centres(r.width, r.height), x = e.clientX - r.left, y = e.clientY - r.top;
      let best = -1; C.forEach((c, i) => { if (Math.hypot(x - c.x, y - c.y) < c.r * 1.2) best = i; }); return best; };
    can.addEventListener('pointermove', e => { hoverPk = pick(e); can.style.cursor = hoverPk >= 0 ? 'pointer' : ''; if (hoverPk >= 0) { setAct(hoverPk, performance.now()); hold = performance.now() + 4000; } });
    can.addEventListener('pointerdown', e => { const i = pick(e); if (i >= 0) { setAct(i, performance.now()); hold = performance.now() + 4000; } });
    can.addEventListener('pointerleave', () => { hoverPk = -1; });
    can.addEventListener('click', e => { const i = pick(e); if (i < 0) return; mols[i].kick += Math.PI; const k = PACKS[i][2]; if (!OC) setTimeout(() => window.LPapps && window.LPapps.solve(k), 380); const fx = window.lpSfx; fx && fx.play('whoosh', .5, .7, 400, 2600); });
  }

  // modes: one pack, two faces. The switch turns it, with a sound.
  const sw = $('.mode-switch'), duo = $('#duo');
  sw && sw.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const night = b.dataset.m === 'night'; if (night === sw.classList.contains('night')) return;
    $$('button', sw).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); sw.classList.toggle('night', night);
    duo && duo.classList.toggle('night', night);
    const fx = window.lpSfx; if (fx) { fx.play('whoosh', .7, .8, 260, 2600); setTimeout(() => fx.play('tick'), 560); }
  });
  duo && duo.addEventListener('click', () => { const n = !duo.classList.contains('night'); const bb = $$('button', sw)[n ? 1 : 0]; bb && bb.click(); });


  // one loop for the page's small motions: the sound drop's wave, the tide, the walk handoff
  const wave = $('#snd .fill'), snd = $('#snd'), tide = $('#tideP');
  function smallTick(t) {
    if (wave) { const on = snd.classList.contains('on'); snd._a = (snd._a || 0) + ((on ? 1 : .08) - (snd._a || 0)) * .08;
      let d = 'M0 36 L0 21'; for (let x = 0; x <= 28; x += 1.5) d += ' L' + x + ' ' + (21 + Math.sin(x * .55 - t / 160) * 3.2 * snd._a + Math.sin(x * .9 + t / 240) * 1.4 * snd._a).toFixed(2); wave.setAttribute('d', d + ' L28 36Z'); }
    if (tide) { const r = tide.closest('section').getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) {
      const k = Math.min(1, Math.max(0, 1 - r.top / innerHeight)); let d = 'M0 120'; for (let x = 0; x <= 1440; x += 40) { const y = 70 - k * 40 + Math.sin(x / 180 + t / 900) * 14 * (1 - k * .5) + Math.sin(x / 67 - t / 600) * 5; d += ' L' + x + ' ' + y.toFixed(1); } tide.setAttribute('d', d + ' L1440 120Z'); } }
  }

  const walkSec = $('.walk'), showSec = $('#show');
  (function tick(t) { requestAnimationFrame(tick); if (document.hidden) return; smallTick(t);
    if (shelf && shelfIn) { const r = shelf.getBoundingClientRect(); if (r.bottom > -50 && r.top < innerHeight + 50) { const dt = Math.min(.05, (t - lastT) / 1000); mols.forEach(m => { const ks = m.kick * Math.min(1, dt * 4); m.kick -= ks; m.yaw += (RM ? 0 : m.spin * dt) + ks; }); if (t > hold && hoverPk < 0 && outSlot && !outSlot._busy && t - (outSlot._doneAt || 0) > (OC ? Math.min(11000, Math.max(5200, (oM && oM.querySelector('.on')?.duration || 0) * 1000)) : RM ? 2400 : 1400) && !(big && big.open)) setAct((want + 1) % mols.length, t); drawShelf(t); } }
    lastT = t; const sb = showSec ? showSec.getBoundingClientRect().bottom : 0; walkSec && walkSec.classList.toggle('live', sb <= innerHeight + 1); })(0);
  // the grant, in the visitor's own money: digits, never cut, always one line as wide as the column
  (() => {
    const num = $('#grantNum'), usd = $('#grantUsd'); if (!num) return;
    const RATE = { USD: 1, PKR: 280, AED: 3.67, SAR: 3.75, QAR: 3.64, KWD: .307, BHD: .377, OMR: .385, INR: 84, BDT: 120, LKR: 300, NPR: 134, EUR: .92, GBP: .78, CHF: .88, SEK: 10.5, NOK: 10.8, DKK: 6.9, PLN: 4, TRY: 35, EGP: 49, NGN: 1550, KES: 129, ZAR: 18, MAD: 10, CAD: 1.38, AUD: 1.52, NZD: 1.66, SGD: 1.34, MYR: 4.4, IDR: 16000, PHP: 57, THB: 34, VND: 25000, JPY: 150, KRW: 1380, CNY: 7.2, HKD: 7.8, BRL: 5.6, MXN: 18.5, ARS: 1000, COP: 4100 };
    const CUR = { US: 'USD', PK: 'PKR', AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', IN: 'INR', BD: 'BDT', LK: 'LKR', NP: 'NPR', GB: 'GBP', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', TR: 'TRY', EG: 'EGP', NG: 'NGN', KE: 'KES', ZA: 'ZAR', MA: 'MAD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', SG: 'SGD', MY: 'MYR', ID: 'IDR', PH: 'PHP', TH: 'THB', VN: 'VND', JP: 'JPY', KR: 'KRW', CN: 'CNY', HK: 'HKD', BR: 'BRL', MX: 'MXN', AR: 'ARS', CO: 'COP',
      DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', IE: 'EUR', PT: 'EUR', FI: 'EUR', GR: 'EUR' };
    const TZ = { 'Asia/Karachi': 'PK', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dhaka': 'BD', 'Asia/Colombo': 'LK', 'Asia/Kathmandu': 'NP', 'Europe/London': 'GB', 'Europe/Istanbul': 'TR', 'Africa/Cairo': 'EG', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA', 'Asia/Singapore': 'SG', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Jakarta': 'ID', 'Asia/Manila': 'PH', 'Asia/Bangkok': 'TH', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK', 'America/Sao_Paulo': 'BR', 'America/Mexico_City': 'MX', 'America/Toronto': 'CA', 'Australia/Sydney': 'AU', 'Europe/Berlin': 'DE', 'Europe/Paris': 'FR', 'Europe/Madrid': 'ES', 'Europe/Rome': 'IT', 'Europe/Amsterdam': 'NL' };
    let region = '', tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    const q = new URLSearchParams(location.search).get('cur');
    region = TZ[tz] || ''; if (!region) for (const l of navigator.languages || [navigator.language || '']) { const r = (l.split('-')[1] || '').toUpperCase(); if (CUR[r]) { region = r; break; } }
    const cur = q && RATE[q.toUpperCase()] ? q.toUpperCase() : CUR[region] || 'USD', USD = 20000;
    const fmt = (v, c) => { try { return new Intl.NumberFormat(navigator.language || 'en', { style: 'currency', currency: c, maximumFractionDigits: 0, currencyDisplay: 'narrowSymbol' }).format(v); } catch (e) { return c + ' ' + Math.round(v).toLocaleString('en'); } };
    // the same money everywhere on the page: whole units, rounded down, never up
    window.LPcur = { cur, yr: usd => fmt(Math.floor(usd * RATE[cur]), cur) }; dispatchEvent(new Event('lp-cur'));
    if (cur === 'USD') num.textContent = fmt(USD, 'USD');
    else { const raw = USD * RATE[cur], p = Math.pow(10, Math.max(0, Math.floor(Math.log10(raw)) - 1)); num.textContent = fmt(Math.round(raw / p) * p, cur); }
  })();
  // fit-text: one line, exactly as wide as its column
  const fits = $$('[data-fit]');
  function fitAll() { fits.forEach(el => { const box = el.parentElement, cs = getComputedStyle(box), w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); el.style.fontSize = '200px'; const n = el.getBoundingClientRect().width; if (n > 0 && w > 0) el.style.fontSize = (200 * w / n * .995).toFixed(2) + 'px'; }); }
  window.LPfit = fitAll; fitAll(); addEventListener('resize', fitAll); document.fonts && document.fonts.ready.then(fitAll); addEventListener('load', fitAll);
  const footEl = $('.foot'); footEl && new IntersectionObserver(es => es.forEach(e => footEl.classList.toggle('in', e.isIntersecting)), { threshold: .55 }).observe(footEl);
  let lastY = scrollY, hideAcc = 0;
  const clamp2 = (x, a, b) => Math.min(b, Math.max(a, x));
  function onScroll() {
    const H = innerHeight;
    let dark = false; $$('[data-nav="dark"]').forEach(s => { const r = s.getBoundingClientRect(); if (r.top < 40 && r.bottom > 40) dark = true; });
    document.body.classList.toggle('nav-dark', dark);
    // after the show the header gets out of the way: hidden while you read down, a solid bar when you scroll back up
    const show = $('#show'), past = show ? show.getBoundingClientRect().bottom < innerHeight * .2 : true, dy = scrollY - lastY; lastY = scrollY;
    hideAcc = clamp2(hideAcc + dy, -80, 80);
    const quiet = performance.now() < (window.LPnavQuiet || 0);   // a search that scrolls to the windows keeps the header out of the heading's way
    document.body.classList.toggle('nav-hide', past && (quiet || hideAcc > 20));
    document.body.classList.toggle('nav-solid', past && !quiet && hideAcc <= 20);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // the demo clip: nothing of it is requested until the section is near; it plays muted while in view and rests on its poster otherwise.
  // The section is pinned for a short stretch and the scroll pushes into the clip: it grows from its card to the whole screen, the page goes on from there.
  let wasFull = false;
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a.mc, a.go, .gt-b, #apppOpen, #apppMachine, #findList li.tool'); if (a && window.LPev) window.LPev('start_click', { after_full: wasFull, where: a.id || (a.className === 'mc' ? 'mc-' + (a.href.split('run=')[1] || '') : a.className) || 'link' }); }, true);
  if (FL.apps === false) for (const q of ['#proof', '#proofSlot']) $(q)?.remove();   // the recorded app clip goes with the apps
  (() => { const v = $('#proofV'); if (!v || !('IntersectionObserver' in window)) return; let armed = false, wantPlay = false;
    // two clips are being compared: each visitor is given one, once (70% n8n, 30% WordPress; ?clip=n8n|wp forces one). A clip is only ever requested when
    // assets/demo/clips.json says its files exist, so until the n8n clip lands everybody sees WordPress and nothing 404s.
    // Phones get the portrait recording of the same clip when it exists (it fills the screen); otherwise the landscape one, letterboxed.
    const FILES = { wp: 'demo', 'wp-p': 'demo-p', n8n: 'demo-n8n', 'n8n-p': 'demo-n8n-p' }, secEl = $('#start'), mqP = matchMedia('(max-width: 640px), (orientation: portrait) and (max-width: 1024px)'); let given = '';
    try { given = localStorage.getItem('lp-clip') || ''; } catch (er) {}
    const noN8n = (FL.hide || []).includes('n8n'); if (noN8n) given = 'wp'; else if (given !== 'n8n' && given !== 'wp') { given = Math.random() < .7 ? 'n8n' : 'wp'; try { localStorage.setItem('lp-clip', given); } catch (er) {} }
    const forced = new URLSearchParams(location.search).get('clip'), want = (forced === 'n8n' && !noN8n) || forced === 'wp' ? forced : given; let clip = '', shape = 'l', cur = '', have = null, haveP = null, reached = false, remeasure = () => {};
    const ev = window.LPev = window.LPev || ((name, data) => { const d = Object.assign({ name, clip: clip || 'wp', shape, given, t: Math.round(performance.now()) }, data || {}); (window.LPevents = window.LPevents || []).push(d); try { dispatchEvent(new CustomEvent('lp-ev', { detail: d })); } catch (er) {} });   // counted here, sent nowhere: see the note on measuring
    const manifest = () => haveP || (haveP = Promise.race([fetch('assets/demo/clips.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => (j && j.sets) || null).catch(() => null), new Promise(r => setTimeout(() => r(null), 2500))]).then(s => { have = s; }));
    const pickSet = () => { const ex = k => k === 'wp' || !!(have && have[k] && have[k].exists === true); return (mqP.matches ? [want + '-p', want, 'wp-p', 'wp'] : [want, 'wp']).find(ex); };
    const setClip = key => { if (key === cur) return; const swap = !!cur; cur = key; clip = key.replace('-p', ''); shape = key.endsWith('-p') ? 'p' : 'l'; if (secEl) { secEl.dataset.clip = clip; secEl.dataset.shape = shape; }
      const base = 'assets/demo/' + FILES[key]; v.poster = base + '.jpg'; v.querySelectorAll('source').forEach(s => s.remove());
      for (const [k, t] of [['mp4', 'video/mp4'], ['webm', 'video/webm']]) { const s = document.createElement('source'); s.src = base + '.' + k; s.type = t; v.appendChild(s); } if (RM) v.controls = true; if (swap) v.load();
      remeasure(); if (!reached) { reached = true; ev('clip_reached'); } if (wantPlay && !RM) { const p = v.play(); p && p.catch(() => { v.controls = true; }); } };
    const sync = () => (want !== 'n8n' && !mqP.matches ? Promise.resolve() : manifest()).then(() => setClip(pickSet()));   // the manifest is only asked for when a set other than plain WordPress could be used
    const arm = () => { if (armed) return; armed = true; sync(); };
    const onMq = () => { if (armed) sync(); }; mqP.addEventListener ? mqP.addEventListener('change', onMq) : mqP.addListener(onMq);
    new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { arm(); io.disconnect(); } }), { rootMargin: '700px 0px' }).observe(v);
    new IntersectionObserver(es => es.forEach(e => { wantPlay = e.isIntersecting; if (e.isIntersecting) arm(); if (!clip || RM) return; if (e.isIntersecting) { const p = v.play(); p && p.catch(() => { v.controls = true; }); } else v.pause(); }), { threshold: .2 }).observe(v);
    const sec = $('#start'), st = $('#wallSt'), slot = $('#proofSlot'), fig = $('#proof'), copy = sec && sec.querySelector('.wall-in'), bg = sec && sec.querySelector('.proof-bg');
    if (RM || !sec || !st || !slot || !fig || !copy || !(window.CSS && CSS.supports('position', 'sticky'))) return;   // reduced motion: the plain card, no pin
    sec.classList.add('push'); let S = null, on = false, lastE = -1;
    const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = t => t * t * (3 - 2 * t);
    const measure = () => { copy.style.transform = ''; fig.style.transform = ''; const a = st.getBoundingClientRect(), r = slot.getBoundingClientRect(); S = { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height, W: a.width, H: a.height }; fig.style.width = S.w + 'px'; lastE = -1; };
    const paint = () => { if (!S) return; const r = sec.getBoundingClientRect(), span = r.height - innerHeight, p = span > 40 ? cl(-r.top / span, 0, 1) : 0, e = sm(cl(p / .62, 0, 1));   // grown by 62% of the pin, the rest holds it full
      const pinned = r.top <= 0 && r.bottom >= innerHeight; document.body.classList.toggle('push-in', pinned && e > .04);   // the header keeps out of the picture
      if (e >= .98 && !wasFull) { wasFull = true; window.LPev && window.LPev('clip_full'); }
      if (Math.abs(e - lastE) < .0005) return; lastE = e;
      const k = shape === 'p' ? Math.max(S.W / S.w, S.H / S.h) : Math.min(S.W / S.w, S.H / S.h), s = 1 + (k - 1) * e, x = S.x + ((S.W - S.w * k) / 2 - S.x) * e, y = S.y + ((S.H - S.h * k) / 2 - S.y) * e;
      fig.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(4)})`; v.style.borderRadius = (18 * (1 - e) / s).toFixed(2) + 'px';
      copy.style.transform = e > 0 ? `scale(${(1 + e * .55).toFixed(4)})` : ''; copy.style.opacity = cl(1 - e * 2.4, 0, 1).toFixed(3); copy.style.pointerEvents = e > .3 ? 'none' : '';
      if (bg) bg.style.opacity = sm(cl(e * 1.5, 0, 1)).toFixed(3); };
    const tick = () => { if (!on) return; paint(); requestAnimationFrame(tick); };
    new IntersectionObserver(es => es.forEach(e => { const vis = e.isIntersecting; if (vis && !on) { on = true; requestAnimationFrame(tick); } else if (!vis) { on = false; document.body.classList.remove('push-in'); } }), { rootMargin: '10% 0px' }).observe(sec);
    remeasure = () => { measure(); paint(); };
    measure(); paint(); addEventListener('resize', () => { measure(); paint(); }); addEventListener('load', () => { measure(); paint(); }); document.fonts && document.fonts.ready.then(() => { measure(); paint(); });
  })();
  // announcement bar: the grant in one line. A full pool changes nothing here (Waleed 12-10: the launcher queues people by tier, the landing never says "out of compute"
  // and never blocks Start / Open); only an unreachable launcher (state offline) swaps in the quiet restart line.
  (() => { const bar = $('#bar'), root = document.documentElement, nav = $('#nav'); if (!bar) return;
    const navTop = () => { const h = root.classList.contains('no-bar') ? 0 : bar.offsetHeight; nav && nav.style.setProperty('--nav-top', Math.max(0, h - scrollY) + 'px'); };
    addEventListener('scroll', navTop, { passive: true }); addEventListener('resize', navTop); navTop();
    const amt = () => { const a = $('#barAmt'), g = $('#grantNum'); if (a && g && g.textContent.trim()) a.textContent = g.textContent.trim(); }; amt(); addEventListener('lp-cur', amt); addEventListener('load', amt);
    $('#barX').addEventListener('click', e => { e.preventDefault(); try { localStorage.setItem('lp-bar-x', '1'); } catch (er) {} root.classList.add('no-bar'); navTop(); });
    window.LPfull = () => false;   // kept for callers: capacity never blocks a start
    // back from a free session that ran out (the launcher sends people to ?session=ended): say so once, in the bar, and clean the address
    const qs = new URLSearchParams(location.search);
    if (qs.get('session') === 'ended') { const old = $('#barT').innerHTML, a = $('#barA'), href = a.getAttribute('href'); root.classList.add('bar-note'); root.classList.remove('no-bar'); $('#barT').textContent = 'Your session ended. Your files are kept. Start again when you like.'; a.removeAttribute('href'); bar.setAttribute('role', 'status'); navTop();
      qs.delete('session'); try { history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash); } catch (er) {}
      $('#barX').addEventListener('click', e => { if (!root.classList.contains('bar-note')) return; e.stopImmediatePropagation(); e.preventDefault(); root.classList.remove('bar-note'); let gone = false; try { gone = localStorage.getItem('lp-bar-x') === '1'; } catch (er) {}   // closing the note brings back whatever the bar was before
        if (root.classList.contains('cap-off')) { $('#barT').textContent = 'Machines are restarting. Back in a minute.'; navTop(); return; } $('#barT').innerHTML = old; a.setAttribute('href', href); amt(); root.classList.toggle('no-bar', gone); navTop(); }, true); }
    // capacity: only capacity.free.state 'offline' shows anything (?cap=offline tests it); 'full' / 'busy' / 'ok' leave the funding bar as it is.
    const off = () => { if (root.classList.contains('cap-off')) return; root.classList.add('cap-off'); root.classList.remove('no-bar'); if (root.classList.contains('bar-note')) return; $('#barT').textContent = 'Machines are restarting. Back in a minute.'; $('#barA').removeAttribute('href'); bar.setAttribute('role', 'status'); navTop(); };
    const q = qs.get('cap'); if (q === 'offline') return off(); if (q) return;
    fetch('https://demo-status.logicpacks.io/demos.json', { cache: 'no-store' }).then(r => r.json()).then(j => { const c = j && j.capacity && j.capacity.free; if (c && (c.state === 'offline' || c.offline === true)) off(); }).catch(() => {});   // anything else, or no answer: the bar stays as it is
  })();
})();

// A shared link to #machines: the page above it grows while it loads (Safari ends up far past it), so land on it again once
// loaded, unless the visitor has already moved.
(() => {
  if (location.hash !== '#machines') return;
  let moved = false; const stop = () => { moved = true; };
  for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, stop, { once: true, passive: true });
  const go = () => { if (!moved) document.getElementById('machines')?.scrollIntoView({ block: 'start', behavior: 'instant' }); };
  const run = () => [60, 600, 1500].forEach((t) => setTimeout(go, t));
  if (document.readyState === 'complete') run(); else addEventListener('load', run, { once: true });
})();
