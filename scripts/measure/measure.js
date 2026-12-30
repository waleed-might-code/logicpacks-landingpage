/* The Meta pixel on the public pages of logicpacks.io. scripts/measure/add.mjs puts this file on the pages of its allow list and
   nowhere else; measure.config.json turns all of it off. Meta gets an event name and, for a form, the program. Never an email, a
   handle, a name or anything typed. Automatic events and automatic matching are off (autoConfig false). */
(() => {
  'use strict';
  const ID = '__ID__', PATHS = new Set(__PATHS__);
  const KEY = 'lp-ads';   // 'yes' | 'no': this browser's answer, changed on /privacy
  const PROGRAMS = { gpu_grant: 'SubmitApplication', grant_request: 'SubmitApplication', compute_waitlist: 'Lead', deploy_waitlist: 'Lead' };
  // EU 27, the other EEA countries, UK, Switzerland, and the territories that have their own country code
  const ASK = new Set(('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH '
    + 'AX GF GP MQ RE YT MF PM SJ GI GG JE IM').split(' '));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* blocked */ } return null; };
  if (!/^(www\.)?logicpacks\.io$/.test(location.hostname) && !(location.hostname.endsWith('.logicpacks-landingpage.pages.dev') && store('lp-ads-test') === '1')) return;

  // An address goes to Meta only when nothing in it can be personal: a page of the list, ad tags, and an anchor of that page.
  const okPath = (p) => { p = p.replace(/\/+$/, '') || '/'; return PATHS.has(p) || /^\/packs\/[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/i.test(p); };
  const okQuery = (q) => [...new URLSearchParams(q)].every(([k, v]) => (k === 'fbclid' ? /^[\w-]{1,500}$/ : /^utm_(source|medium|campaign|content|term|id)$/.test(k) ? /^[\w .-]{1,80}$/ : /^$(?!)/).test(v));
  const okUrl = (u) => u.origin === location.origin && okPath(u.pathname) && okQuery(u.search) && (!u.hash || /^#[a-z][a-z0-9-]{0,40}$/i.test(u.hash));
  const clean = () => okUrl(location) && (!location.hash || !!document.getElementById(location.hash.slice(1)));

  let live = false, last = '', bar = null;
  const may = () => live && store(KEY) !== 'no' && clean();
  const view = () => { const p = location.pathname; if (p !== last && may()) { last = p; window.fbq('track', 'PageView'); } };

  function load() {
    if (live || window.fbq || !clean()) return;
    live = true;
    // Meta's script also reads the page before this one: give it the site only, never the full address
    let from = ''; try { from = document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch { /* none */ }
    try { Object.defineProperty(document, 'referrer', { configurable: true, get: () => from }); } catch { live = false; return; }
    const q = window.fbq = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); };
    window._fbq = q; q.push = q; q.loaded = true; q.version = '2.0'; q.queue = []; q.disablePushState = true; q.allowDuplicatePageViews = true;   // we say when a page changed
    q('set', 'autoConfig', false, ID); q('init', ID); view();
    const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s);
    // pages that change without a reload
    for (const f of ['pushState', 'replaceState']) { const was = history[f]; history[f] = function () { const r = was.apply(this, arguments); setTimeout(view, 300); return r; }; }
    addEventListener('popstate', () => setTimeout(view, 300));
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || !live) return;
    let u; try { u = new URL(a.href, location.href); } catch { return; }
    if ((u.hostname === 'machines.techrealm.online' && u.pathname === '/') || (u.origin === location.origin && /^\/m\/?$/.test(u.pathname))) { if (may()) window.fbq('trackCustom', 'OpenWorkspace'); return; }
    // on to a page that must not have the script (a grant's status, an account): open it as a new document
    if (u.origin === location.origin && !okUrl(u) && !a.target && !a.hasAttribute('download') && e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && !e.defaultPrevented) { e.preventDefault(); location.assign(u.href); }
  }, true);
  // the page's own forms say "sent" once the server has accepted them, with the program's name and nothing else
  addEventListener('lp-sent', (e) => { const ev = Object.prototype.hasOwnProperty.call(PROGRAMS, e.detail) && PROGRAMS[e.detail]; if (ev && may()) window.fbq('track', ev, { program: e.detail }); });

  function ask() {
    if (bar) return;
    bar = document.createElement('div');
    const r = bar.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>div{position:fixed;z-index:2147483000;left:12px;bottom:12px;max-width:calc(100vw - 24px);box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:10px 12px;background:#14171b;color:#e9ebe6;border:1px solid #343a40;font:400 13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:inherit}button{font:inherit;font-weight:600;min-width:56px;padding:7px 12px;background:none;color:inherit;border:1px solid #6b737b;cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid #e9ebe6;outline-offset:2px}</style>
<div role="region" aria-label="Ad measurement"><span>May Meta count your visit for our ads? <a href="/privacy#ads">Details</a></span><button type="button" value="no">No</button><button type="button" value="yes">Yes</button></div>`;
    r.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b.value); });
    document.body.append(bar);
  }
  function choose(v) {
    store(KEY, v);
    if (bar) { bar.remove(); bar = null; }
    if (v === 'yes') { if (window.fbq && live) { window.fbq('consent', 'grant'); view(); } else load(); }
    else {
      if (window.fbq && live) window.fbq('consent', 'revoke');
      const h = location.hostname.split('.');   // Meta's script sets them on the widest domain the browser allows
      for (const c of ['_fbp', '_fbc']) for (const d of ['', ...h.slice(1).map((_, i) => `; domain=.${h.slice(i).join('.')}`)]) document.cookie = `${c}=; path=/; max-age=0${d}`;
      // and what fbevents.js keeps in storage, the ad click id included (r4-site-meta-pixel-optout-localstorage)
      for (const k of ['multiFbc', 'lastExternalReferrer', 'lastExternalReferrerTime']) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch { /* blocked */ } }
    }
  }
  addEventListener('lp-ads', (e) => { if ((e.detail === 'yes' && !navigator.globalPrivacyControl) || e.detail === 'no') choose(e.detail); });

  async function country() {   // Cloudflare's own answer for this connection; only the two letters are kept, for this tab
    try {
      let c = sessionStorage.getItem('lp-loc');
      if (!c) { c = ((await (await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(4000) })).text()).match(/^loc=([A-Z0-9]{2})$/m) || [])[1] || ''; if (c) sessionStorage.setItem('lp-loc', c); }
      return c;
    } catch { return ''; }
  }
  async function start() {
    const said = store(KEY);
    if (navigator.globalPrivacyControl || said === 'no' || !clean()) return;
    if (said === 'yes') return load();
    const c = await country();
    if (store(KEY)) return;   // answered on /privacy in the meantime
    if (!/^[A-Z]{2}$/.test(c) || c === 'XX' || ASK.has(c)) ask(); else load();   // T1 (Tor) and XX are "not known"
  }
  // after the page has loaded and has nothing else to do
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 5000 }) : setTimeout(start, 2000));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle);
})();
