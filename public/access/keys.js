/* logicpacks.io/access, signed-in tabs: API keys (one key, its services and limits) and "Ask your AI" (prompts that say what to use).
   Key routes: /v1/web/access/keys/* (registry/keys.py). A key's secret is shown once and is never stored by this page. */
window.LPKeys = (() => {
  'use strict';
  const BASE = 'https://api.logicpacks.io/ai/v1';
  const HOST = 'https://deploy.logicpacks.io/v1';
  const NAMES = {
    models: ['AI models', 'Chat and code models'],
    creative: ['Images and video', 'Paid from your creative grant'],
    gpu: ['GPUs', 'Paid from heavy compute'],
    compute: ['Workspaces and apps', 'Paid from compute credits'],
  };
  const SOON = [];                   // service ids the server does not take yet (shown as "Opening soon")
  const MACHINE_KEYS = true;         // a signed-in person's machine gets its own key at every start (it ends when the machine stops)
  // Where a key lives: "<workspace>.tt.<...>" and "<workspace>.own.<...>" are a person's turns in someone else's shared workspace
  // (launcher minst.py / mown.py), not their own workspace (r2-keys-shared-workspace-label).
  const where = (k) => (!k.machine ? '' : /\.(tt|own)\./.test(k.machine) ? 'Your turns in a shared workspace · ' : 'In your workspace · ');
  // A new secret made in one tab is told to the others (localStorage event): a tab still showing an older "shown once" secret for the
  // same key says it no longer works (r4-keys-rotate-two-tabs-dead-secret).
  const ROT = 'lp-keys-rotated', TAB = Math.random().toString(36).slice(2);
  const LIMITS = [['day_usd', 'AI spend per day', '$'], ['total_usd', 'AI spend in total', '$'], ['gpu_day_credits', 'GPU credits per day', ''], ['compute_day_credits', 'Compute credits per day', '']].filter(([id]) => !SOON.some((x) => id.startsWith(x)));

  // AI limits are dollars here and credits in the launcher and the CLI (1 credit = $0.01). A limit set there can be under a cent
  // (0.3 credits = $0.003): show it as it is with its credits, and let the form keep and save it (e2e r2-keys-ai-limit-units-mismatch).
  const usd = (n, num) => (n > 0 && n < 0.01 ? String(+Number(n).toFixed(4)) : num(n));
  const credits = (n) => String(+(Number(n) * 100).toFixed(2));
  // An expired key stays off (r2-keys-expired-keys-look-live): the registry says expired:true, and an older answer is read from the end
  // date. It gets no Change or Limit buttons, only a new secret with a new end date (registry keys/rotate with confirm) or Delete.
  const ended = (k) => k.expired === true || (k.expired == null && !!k.expires && k.expires * 1000 <= Date.now());
  const ENDS = [['30', '30 days from now'], ['90', '90 days from now'], ['365', 'A year from now'], ['', 'No end date']];

  function keys(box, { el, call, token, num, day }) {
    const post = (a, b) => call('/v1/web/access/keys/' + a, Object.assign({ token }, b)).then((r) => { if (a === 'rotate' && r && r.secret) { try { localStorage.setItem(ROT, JSON.stringify({ id: b.id, tab: TAB, t: Date.now() })); } catch { /* */ } } return r; });
    const ui = { open: null, secret: null, msg: '', focus: null };
    let data = null;

    const copy = (text) => async (e) => { const b = e.currentTarget, t = b.textContent; try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Select and copy it'; } setTimeout(() => { b.textContent = t; }, 1600); };

    function form(k) {
      const ready = Object.fromEntries((data.services || []).map((s) => [s.id, s]));
      const name = el('input', { required: true, maxlength: 40, value: k ? k.name : '', placeholder: 'e.g. My video app' });
      const sel = {}, lim = {};
      const svc = Object.keys(NAMES).map((id) => {
        sel[id] = el('select', {}, el('option', { value: '1', text: 'On' }), el('option', { value: '', text: 'Off' }));
        const has = !!k && k.services.includes(id), can = !!(ready[id] || {}).ready && !SOON.includes(id);
        sel[id].value = (k ? has : can) ? '1' : '';
        sel[id].disabled = !can && !has;
        const why = SOON.includes(id) ? 'Opening soon' : ready[id] && !ready[id].ready ? ready[id].why : NAMES[id][1];
        return el('label', { class: 'k-row' }, el('span', {}, el('b', { text: NAMES[id][0] }), el('small', { text: why })), sel[id]);
      });
      const lims = LIMITS.map(([id, label, unit]) => {
        const v = k && k.limits ? k.limits[id] : null;
        lim[id] = el('input', { type: 'number', min: '0.0001', step: 'any', inputmode: 'decimal', value: v == null ? '' : v, placeholder: 'No limit' });
        return el('label', { class: 'k-row' }, el('span', {}, el('b', { text: label + (unit ? ' (' + unit + ')' : '') }), unit === '$' ? el('small', { text: '$1 = 100 credits, as in the launcher and the CLI' }) : null), lim[id]);
      });
      // zones inside an area: only some AI models, only some GPU types (none = all); the gateway refuses the rest. Tick lists (fresh-eyes
      // #5: nobody should have to guess an id): the models of the price list below, the GPU types of /gpu-prices.json (asked once, when a
      // form opens); anything else, or an id the lists don't have yet, goes in the box under them.
      const only = {}, zones = [['models', 'Only these AI models'], ['gpus', 'Only these GPU types']].map(([id, label]) => {
        const cur = (k && k.limits && k.limits[id]) || [], list = el('div', { class: 'k-ticks' });
        const other = el('input', { maxlength: 600, placeholder: id === 'models' ? 'Other model ids, separated with commas' : 'Other GPU types, separated with commas', autocapitalize: 'off', spellcheck: 'false', 'aria-label': label + ': others' });
        const fill = (names) => {
          list.replaceChildren(...names.map((n) => el('label', { class: 'k-tick' }, el('input', { type: 'checkbox', value: n, checked: cur.includes(n) }), ' ' + n)));
          other.value = cur.filter((n) => !names.includes(n)).join(', ');
        };
        fill(id === 'models' ? MODEL_IDS : GPUS || []);
        if (id === 'gpus' && !GPUS) gpuTypes().then((g) => { const now = only.gpus.read(); cur.splice(0, cur.length, ...now); fill(g); });
        only[id] = { read: () => [...list.querySelectorAll('input:checked')].map((x) => x.value).concat(other.value.split(',').map((x) => x.trim()).filter(Boolean)) };
        return el('div', { class: 'k-row k-zone' }, el('span', {}, el('b', { text: label }), el('small', { text: 'Tick some to allow only those. None ticked: all.' })), el('div', {}, list, other));
      });
      const err = el('p', { class: 'err', role: 'alert' });
      const ok = el('button', { class: 'btn solid', type: 'submit', text: k ? 'Save' : 'Make the key' });
      return el('form', { class: 'acard k-form', onsubmit: async (e) => {
        e.preventDefault(); err.textContent = '';
        const services = Object.keys(sel).filter((id) => sel[id].value);
        if (!services.length) { err.textContent = Object.values(sel).every((x) => x.disabled) ? 'You need a grant first. Request one under Grants.' : 'Turn on at least one service.'; return; }
        const limits = Object.fromEntries(LIMITS.map(([id]) => [id, lim[id].value === '' ? null : Number(lim[id].value)]));
        for (const id of Object.keys(only)) limits[id] = [...new Set(only[id].read())];
        ok.disabled = true;
        try {
          const r = await post(k ? 'update' : 'create', Object.assign({ name: name.value.trim(), services, limits }, k ? { id: k.id } : {}));
          ui.open = null; ui.secret = r.secret ? { id: r.key.id, text: r.secret } : null; ui.msg = k ? 'Saved.' : ''; load();
        } catch (x) { err.textContent = x.message; ok.disabled = false; }
      } }, el('h2', { text: k ? 'Change this key' : 'New key' }), el('label', { class: 'k-name' }, 'Name', name),
      el('fieldset', {}, el('legend', { text: 'What it can use' }), svc), el('fieldset', {}, el('legend', { text: 'Limits' }), lims),
      el('fieldset', { class: 'k-zones' }, el('legend', { text: 'Only some models or GPUs' }), zones), err,
      el('div', { class: 'act' }, ok, el('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => { ui.open = null; draw(); } })));
    }

    function row(k) {
      const u = k.used || {}, l = k.limits || {};
      const amt = (unit, n) => (unit === '$' ? '$' + usd(n, num) : num(n));
      const use = LIMITS.filter(([id]) => l[id] != null || u[id]).map(([id, label, unit]) => label + ': ' + amt(unit, u[id] || 0) + (l[id] != null ? ' of ' + amt(unit, l[id]) + (unit === '$' ? ' (' + credits(l[id]) + ' credits)' : '') : ''));
      const zl = [['models', 'Only models'], ['gpus', 'Only GPUs']].filter(([id]) => l[id]).map(([id, t]) => t + ': ' + l[id].join(', '));
      const tries = Object.entries(k.blocked || {}).filter(([area]) => area !== 'account').reduce((n, [, x]) => n + x.tries, 0);   // account calls (lp's own) are not something Change can allow
      const act = (a, ask) => async () => {
        if (!window.confirm(ask)) return;
        try { const r = await post(a, { id: k.id }); ui.secret = r.secret ? { id: k.id, text: r.secret } : null; ui.msg = a === 'revoke' ? 'Key deleted. It no longer works.' : ''; load(); } catch (x) { ui.msg = x.message; draw(); }
      };
      if (ended(k)) return gone(k, act);
      return el('div', { class: 'acard k-item' },
        el('div', { class: 'k-top' }, el('b', { text: k.name }), el('code', { text: where(k) + k.hint })),
        el('p', { class: 'k-tags' }, Object.keys(NAMES).map((id) => el('span', { class: 'tag' + (k.services.includes(id) ? ' ok' : ''), text: NAMES[id][0] + (k.services.includes(id) ? '' : ': off') }))),
        use.length ? el('p', { text: use.join(' · ') }) : el('p', { text: 'No limits set. It stops when your own balance runs out.' }),
        zl.length ? el('p', { text: zl.join(' · ') }) : null,
        tries ? el('p', { class: 'k-dim', text: tries + (tries === 1 ? ' blocked try' : ' blocked tries') + ' this week, outside what this key may use. Change it to allow more.' }) : null,
        el('p', { class: 'k-dim', text: 'Made ' + day(k.created) + (k.last_used ? ' · last used ' + day(k.last_used) : ' · not used yet') + (k.expires ? ' · ends ' + day(k.expires) : '') }),
        el('div', { class: 'act' }, el('button', { class: 'btn', type: 'button', text: 'Change', onclick: () => { ui.open = k.id; draw(); } }),
          el('button', { class: 'btn', type: 'button', text: zl.length ? 'Change limits' : 'Limit this key', 'aria-label': (zl.length ? 'Change limits of ' : 'Limit ') + k.name + ': only some AI models or GPU types', onclick: () => { ui.open = k.id; ui.focus = 'zones'; draw(); } }),
          k.machine ? null : el('button', { class: 'btn', type: 'button', text: 'New secret', onclick: act('rotate', 'Make a new secret for "' + k.name + '"? The old one stops working.') }),
          el('button', { class: 'btn', type: 'button', text: 'Delete', onclick: act('revoke', 'Delete "' + k.name + '"? Anything using it stops working.') })));
    }

    // an expired key: marked as such, with its old secret off for good; reviving it is a new secret plus a new end date, asked for here
    function gone(k, act) {
      const head = el('div', { class: 'k-top' }, el('b', { text: k.name }), el('span', { class: 'tag no k-expired', text: 'Expired' }), el('code', { text: (k.machine ? 'In your workspace · ' : '') + k.hint }));
      const when = el('p', { class: 'k-dim', text: 'Made ' + day(k.created) + (k.last_used ? ' · last used ' + day(k.last_used) : '') + ' · ended ' + day(k.expires || (k.limits || {}).expires) });
      const why = el('p', { text: 'This key has expired and no longer works. Its secret stays off: to use it again, get a new secret with a new end date, or make a new key.' });
      if (ui.open === 'renew:' + k.id) {
        const end = el('select', { 'aria-label': 'New end date' }, ENDS.map(([v, t]) => el('option', { value: v, text: t })));
        const err = el('p', { class: 'err', role: 'alert' });
        const ok = el('button', { class: 'btn solid', type: 'submit', text: 'Make the new secret' });
        return el('form', { class: 'acard k-item k-form', onsubmit: async (e) => {
          e.preventDefault(); err.textContent = ''; ok.disabled = true;
          const expires = end.value ? Math.floor(Date.now() / 1000) + Number(end.value) * 86400 : null;
          try { const r = await post('rotate', { id: k.id, confirm: true, expires }); ui.open = null; ui.secret = r.secret ? { id: k.id, text: r.secret } : null; ui.msg = ''; load(); }
          catch (x) { err.textContent = x.message; ok.disabled = false; }
        } }, head, why, el('label', { class: 'k-row' }, el('span', {}, el('b', { text: 'New end date' }), el('small', { text: 'The old secret stays off. You copy the new one once.' })), end), err,
        el('div', { class: 'act' }, ok, el('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => { ui.open = null; draw(); } })));
      }
      return el('div', { class: 'acard k-item k-gone' }, head, why, when,
        el('div', { class: 'act' }, k.machine ? null : el('button', { class: 'btn', type: 'button', text: 'New secret and end date', onclick: () => { ui.open = 'renew:' + k.id; ui.msg = ''; draw(); } }),
          el('button', { class: 'btn', type: 'button', text: 'Delete', onclick: act('revoke', 'Delete "' + k.name + '"? It has expired already.') })));
    }

    function draw() {
      const all = (data.keys || []).filter((k) => !k.revoked), live = all.filter((k) => !ended(k)).concat(all.filter(ended));
      box.replaceChildren(...[
        ui.secret ? el('div', { class: 'acard k-secret', role: 'status' }, el('h2', { text: 'Copy your key now' }), el('code', { class: 'k-code', text: ui.secret.text }),
          el('p', { text: 'We show it once. Keep it private: whoever has it can spend your credits.' }),
          el('div', { class: 'act' }, el('button', { class: 'btn solid', type: 'button', text: 'Copy key', onclick: copy(ui.secret.text) }), el('button', { class: 'btn', type: 'button', text: 'Done', onclick: () => { ui.secret = null; draw(); } }))) : null,
        ui.msg ? el('p', { role: 'status', class: 'k-msg', text: ui.msg }) : null,
        ui.open === 'new' ? form(null) : el('div', { class: 'k-new' }, el('p', { text: 'One key for AI models, images and video. It can also start GPUs and wake your workspaces. You choose what each key can use and how much it can spend.' }),
          el('div', { class: 'act' }, el('button', { class: 'btn solid', type: 'button', text: 'New key', onclick: () => { ui.open = 'new'; ui.msg = ''; draw(); } }),
            el('a', { class: 'btn', href: '/docs/api', target: '_blank', rel: 'noopener', text: 'API docs' }))),
        ...live.map((k) => ui.open === k.id ? form(k) : row(k)),
        el('div', { class: 'acard' }, el('h2', { text: 'Where to use it' }), el('p', { text: 'Any app that works with OpenAI works with these two settings.' + (MACHINE_KEYS ? ' A workspace you start while signed in already has a key: open its terminal and type lpm-ai to see what is ready.' : '') }),
          el('pre', { class: 'k-code', text: 'OPENAI_BASE_URL=' + BASE + '\nOPENAI_API_KEY=your LogicPacks key' }), el('div', { class: 'act' }, el('button', { class: 'btn', type: 'button', text: 'Copy', onclick: copy('OPENAI_BASE_URL=' + BASE + '\nOPENAI_API_KEY=') })),
          el('p', { text: 'For workspaces and GPUs, send the same key as "Authorization: Bearer" to these addresses. Starting a GPU uses heavy compute credits.' }),
          el('pre', { class: 'k-code', text: 'GET  ' + HOST + '/machines\nPOST ' + HOST + '/machines/<name>/start\nPOST ' + HOST + '/machines/<name>/stop\nGET  ' + HOST + '/gpu/launch\nPOST ' + HOST + '/gpu/launch/<id>/stop' })),
      ].filter(Boolean));
      if (ui.focus) {   // "Limit this key": straight to the model and GPU fields of that key's form
        ui.focus = null; const z = box.querySelector('.k-zones');
        if (z) { if (z.scrollIntoView) z.scrollIntoView({ block: 'center', behavior: 'smooth' }); const f = z.querySelector('input'); if (f) f.focus({ preventScroll: true }); }
      }
    }
    async function load() {
      try { data = await post('list', {}); draw(); }
      catch (x) { box.replaceChildren(el('div', { class: 'acard' }, el('h2', { text: 'API keys' }), el('p', { text: x.status === 404 ? 'Keys open very soon.' : x.message }))); }
    }
    const rotated = (e) => {
      if (e.key !== ROT || !e.newValue) return;
      if (!box.isConnected) { window.removeEventListener('storage', rotated); return; }
      let m = null; try { m = JSON.parse(e.newValue); } catch { return; }
      if (!m || m.tab === TAB) return;
      if (ui.secret && ui.secret.id === m.id) { ui.secret = null; ui.msg = 'This key got a newer secret in another tab, so the secret shown here no longer works. Use the one from the other tab.'; }
      if (data) load();
    };
    window.addEventListener('storage', rotated);
    box.replaceChildren(el('p', { text: 'Loading…' })); load();
  }

  // ------------------------------------------------------------------ prompts
  const RULES = `Work like this:
1. Before you start, list what is missing: keys, credits, files, decisions. Ask me for all of it in one message. If my idea has a problem, say so plainly.
2. Look for a LogicPacks pack that already solves this: run "lp pack find <topic>" if you have the lp command. Read it and follow it before you invent your own way.
3. Use the tools named above. Do not swap in a weaker one without telling me.
4. Before anything that spends credits, tell me the price and wait for my yes.
5. When you say it is done, show the proof: the file, the link or the test output. If something failed, say it failed.`;
  const API = `My LogicPacks key is in the environment variable LOGICPACKS_API_KEY. Never print it or put it in code.
API base: ${BASE} (OpenAI format, header "Authorization: Bearer $LOGICPACKS_API_KEY").
See models and prices first: GET ${BASE}/models`;
  const PROMPTS = [
    ['Make a short video', 'creative', 'A 4 to 15 second clip from a sentence or a picture.', `I want a short video of: [describe it, and where you will post it]

${API}
Start a clip: POST ${BASE}/videos with {"model": a video model from the list, "prompt": "...", "seconds": 4, "resolution": "480p", "ratio": "16:9"}. Add "first_image_url" to start from a picture.
Then check GET ${BASE}/videos/<id> every 15 seconds. A clip can take 10 minutes, so wait at least 15 before giving up. Download it from /videos/<id>/content.
Make one cheap 480p test first. Only make the final version after I like the test.`],
    ['Make product images', 'creative', 'Clean pictures for a shop, an ad or a post.', `I want images of: [your product, the style, and where they will be used]

${API}
Make an image: POST ${BASE}/images/generations with {"model": an image model from the list, "prompt": "...", "resolution": "1K"}. One image per call.
Show me one image first. Make the rest after I agree on the style. Do not invent logos, labels or claims that are not on my product.`],
    ['Build an app that uses AI', 'models', 'A small web app with a real model behind it.', `Build this app: [what it does and who uses it]

${API}
Use POST ${BASE}/chat/completions with a chat model from the list and "stream": true for long answers.
Keep the key on the server, never in the browser. Handle these answers clearly: 401 bad key, 402 out of credits, 429 slow down.
Write a test that makes one real call, run it, and show me the output.`],
    ['Render 3D on a GPU', 'gpu', 'Blender and other work that needs a graphics card.', `Render this on a GPU: [your scene or file, the size, how many frames]

Work in my LogicPacks workspace (a Linux computer in the cloud): the "lp" command is ready there and already signed in. Run "lpm-ai" to see what I can use. Read "lp gpu --help" first, then "lp gpu prices" and "lp gpu credits".
Pick the cheapest GPU that fits the job. An RTX 3060 is enough for most Blender scenes.
Render one small frame first and work out the time and credits for the full job. Tell me that number before you go on.
Save the result to my workspace, then stop the GPU and show me "lp gpu status" so I know nothing is still running.`],
    ['Put my app online', 'compute', 'It wakes up when someone opens its link.', `Put this app online: [the folder or repo]

Work in my LogicPacks workspace (a Linux computer in the cloud): the "lp" command is ready there and already signed in. Run "lpm-ai" to see what I can use. Read "lp deploy --help" first.
The app sleeps when nobody uses it and wakes when its link is opened, so it must start by itself, read its port from PORT and save its data to disk.
Check for secrets in the code before you deploy. Afterwards open the link, test the main action, and show me what you got.`],
    ['Learn Linux, Python or security', null, 'Step by step, in a workspace that is already set up.', `Teach me: [Linux, Python or security] from my level: [beginner / some experience]

I have a LogicPacks workspace (a Linux computer in the cloud) open in the browser, with everything installed.
Give me one small task at a time. Wait for my output before the next one. If I get it wrong, explain why instead of giving me the answer at once.
For security, only use the practice targets inside my own workspace. Never scan or test anything that is not mine.`],
  ];

  let GPUS = null, gpuAsk = null;
  const gpuTypes = () => gpuAsk || (gpuAsk = fetch('/gpu-prices.json').then((r) => r.json()).then((d) => (GPUS = d.models.map((m) => m.gpu).filter(Boolean))).catch(() => (GPUS = [])));
  // What people pay, read from the gateway on the date shown. The live list is GET /ai/v1/models.
  const PRICED = '17 Dec 2026';
  const PRICES = [
    ['Images, each', [['nanobanana-lite-MF', '$0.04'], ['gpt-image-2-MF', '1K $0.06 · 2K $0.08 · 4K $0.20'], ['nanobanana-2-MF', '1K $0.07 · 2K $0.09 · 4K $0.11'], ['seedream-5.5-MF', '2K $0.10']]],
    ['Video, per second', [['seedance-2.0-mini-YH', '480p $0.07 · 720p $0.11'], ['seedance-2.0-fast-YH', '480p $0.10 · 720p $0.12'], ['seedance-2.5-flash-YH', '480p $0.13 · 720p $0.18'], ['seedance-2.0-YH', '480p $0.13 · 720p $0.21 · 1080p $0.42'], ['seedance-2.5-YH', '480p $0.21 · 720p $0.27 · 1080p $0.69']]],
    ['Chat', [['gpt-oss-20b', 'Default'], ['mistral-5-nano', 'Smarter']]],
  ];
  // Listed for the 'Only models' ticks; its price per key comes from /ai/v1/models (e2e r2-keys-web-keys-stale-price-table).
  const MORE_IDS = ['muse-video-2-x-MF'];

  const MODEL_IDS = [...PRICES.flatMap(([, rows]) => rows.map(([id]) => id)), ...MORE_IDS];

  function prompts(box, { el }) {
    box.replaceChildren(
      el('p', { class: 'k-intro', text: 'Copy one, fill in the [brackets], and paste it into OpenCode in your workspace, or any AI that can run commands. It tells the AI which tools to use, to say what is missing, and to prove the result.' }),
      ...PROMPTS.filter(([, need]) => !SOON.includes(need) && (MACHINE_KEYS || !['gpu', 'compute'].includes(need))).map(([title, need, what, text]) => {
        const full = text + '\n\n' + RULES;
        const b = el('button', { class: 'btn solid', type: 'button', text: 'Copy prompt', onclick: async () => { try { await navigator.clipboard.writeText(full); b.textContent = 'Copied'; } catch { b.textContent = 'Open it and copy'; } setTimeout(() => { b.textContent = 'Copy prompt'; }, 1600); } });
        return el('div', { class: 'acard k-item' }, el('div', { class: 'k-top' }, el('b', { text: title }), need ? el('span', { class: 'tag', text: 'Uses ' + NAMES[need][0].replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()) }) : el('span', { class: 'tag', text: 'Free' })),
          el('p', { text: what }), el('details', {}, el('summary', { text: 'Read it' }), el('pre', { class: 'k-code', text: full })), el('div', { class: 'act' }, b));
      }),
      el('div', { class: 'acard' }, el('h2', { text: 'Models and prices' }), PRICES.map(([title, rows]) => el('div', { class: 'k-prices' }, el('h3', { text: title }), el('dl', {}, rows.map(([m, c]) => el('div', {}, el('dt', { text: m }), el('dd', { text: c })))))),
        el('p', { class: 'k-dim', text: 'Images and video: rounded, checked ' + PRICED + '. A 4-second 480p clip is about $0.28. Chat is priced per token from the same balance. Prices can change: your AI sees the exact ones for its key at /ai/v1/models.' })));
  }
  return { keys, prompts };
})();
