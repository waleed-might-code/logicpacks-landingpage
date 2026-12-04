// Fetch every route and every markdown file the way an agent would (plain HTTP,
// no JavaScript) and check the content is really there.
// Usage: node scripts/check-agent-read.mjs [base]   (default http://localhost:7131)
const base = (process.argv[2] || 'http://localhost:7131').replace(/\/$/, '');
const OPERATOR = ['Al Jash Trading', 'CN-1030597', 'TechRealm'];
const CHECKS = [
  ['/', 'text/html', ['Setup guide: ', 'private ledger', '/for-everyone', 'https://logicpacks.io/setup.md', '"@id":"https://logicpacks.io/#developer"', '"author":{"@id":"https://logicpacks.io/#developer"}', 'The shareable domain knowledge layer for AI', 'use logicpacks.io to', 'See what AI can do, and how.', 'never sees the values', 'Real outcomes from our own runs.', '/outcomes/comfyui-wan22.jpg', 'Outcomes over outputs.', 'href="/learn"', 'href="/thesis"', 'application/ld+json', '"foundingDate":"1994"', 'type="text/markdown" href="https://logicpacks.io/index.md"', ...OPERATOR]],
  ['/index.md', 'text/markdown', ['# The shareable domain knowledge layer for AI agents.', '## LogicPacks in brief', '**Trust and legal:**', 'LogicPacks (logicpacks.io) is the shareable domain knowledge layer', 'https://logicpacks.io/setup.md', 'sk-…243', '**Remembering how you work:**', 'Public catalogue:', 'free and will stay free', '**What leaves your machine:**', '**Outcomes, with how:**', '**Who runs this:**', 'Verified outcomes', ...OPERATOR]],
  ['/thesis', 'text/html', ['Bridging the gaps.', 'Built with LogicPacks', 'bringit', 'doless.work', 'An answer is not an outcome.', 'Human intent', 'Foundation models', 'Verified real-world outcome', 'Launch a startup.', ...OPERATOR]],
  ['/thesis.md', 'text/markdown', ['An answer is not an outcome.', 'No agent should have to rediscover', ...OPERATOR]],
  ['/learn', 'text/html', ['Existing ecosystem', 'Test-verified', 'Reproducible', 'Measured cost', 'Reliability runs (ok / total)', 'Proven ways of doing work', 'Evidence improves it', 'Give your agent capabilities, not just tools.', 'sk-…243', 'run its checks and share it with @haroon', 'use his Stripe key without seeing it', 'MCP, API and CLI access for any agent', 'LLM fine-tuning', 'A verified outcome is a unique outcome at level L2 or higher', 'type="text/markdown" href="https://logicpacks.io/learn.md"', ...OPERATOR]],
  ['/learn.md', 'text/markdown', ['Give your agent capabilities, not just tools.', 'run its checks and share it with @haroon', ...OPERATOR]],
  ['/spaces', 'text/html', ['Spaces any agent can use.', 'web-development', 'logicpacks spaces search --category', 'type="text/markdown" href="https://logicpacks.io/spaces-list.md"', ...OPERATOR]],
  ['/spaces-list.md', 'text/markdown', ['Spaces any agent can use.', 'web-development', ...OPERATOR]],
  ['/spaces.json', 'application/json', ['"spaces"', '"categories"', '"web-development"']],
  ['/docs', 'text/html', ['setup.md', 'keys.md', 'security.md', ...OPERATOR]],
  ['/docs/setup', 'text/html', ['LogicPacks setup guide', 'lp spaces search', '<link rel="canonical" href="https://logicpacks.io/docs/setup" />', 'type="text/markdown" href="https://logicpacks.io/setup.md"', ...OPERATOR]],
  ['/docs/keys', 'text/html', ['lp_sealed_', 'lp key kill', ...OPERATOR]],
  ['/setup.md', 'text/markdown', ['# LogicPacks setup guide', 'curl -fsSL https://logicpacks.io/lp.sh | sh', 'lp spaces search', 'lp pack find', 'lp pack use', 'lp pack check', 'lp keys', 'lp run --', 'Packs, keys and sharing', 'workspace-setup.md', ...OPERATOR]],
  ['/spaces.md', 'text/markdown', ['# Spaces', 'public-approved', 'space.yaml', 'AGENTS.md', ...OPERATOR]],
  ['/packs.md', 'text/markdown', ['# Packs', 'pack.yaml', 'outcome/checks.yaml', 'lp pack check', ...OPERATOR]],
  ['/keys.md', 'text/markdown', ['# Keys', 'masked hints', 'lp keys --json', 'lp run', 'lp key kill', ...OPERATOR]],
  ['/sharing.md', 'text/markdown', ['# Sharing', 'Nothing is shared until the other person accepts', 'lp share', ...OPERATOR]],
  ['/security.md', 'text/markdown', ['# Security', 'never in a command line', ...OPERATOR]],
  ['/lp.sh', 'text/plain', ['logicpacks.io/lp.sh']],
  ['/lp.ps1', 'text/plain', ['logicpacks.io/lp.ps1']],
  ['/protocol', 'text/html', ['An open protocol for agent capabilities.', 'Works with any MCP client.', 'The knowledge is free.']],
  ['/mcp.md', 'text/markdown', ['# Pack Mode over MCP', 'logicpacks mcp install codex --apply', 'search_packs', '## Remote connector', 'https://mcp.logicpacks.io/mcp']],
  ['/protocol.md', 'text/markdown', ['logicpacks mcp install claude --apply', 'An open protocol for agent capabilities.', 'Not another MCP aggregator.']],
  ['/pricing', 'text/html', ['Free to access.', 'Your own machines: free.', 'Talk to us', 'own keys', ...OPERATOR]],
  ['/download', 'text/html', ['Download', 'sha', ...OPERATOR]],
  ['/privacy', 'text/html', ['What the registry stores', 'Key values, never', 'Office 5, Bani Yas West 4', ...OPERATOR]],
  ['/pricing', 'text/html', ['free and will stay free']],
  ['/terms', 'text/html', ['free and will stay free', 'Publishing packs', 'courts of Abu Dhabi', ...OPERATOR]],
  ['/pricing.md', 'text/markdown', ['Free to access.', 'Optional rented GPUs', ...OPERATOR]],
  ['/download.md', 'text/markdown', ['install.sh', 'install.ps1', 'LogicPacks for Windows', ...OPERATOR]],
  ['/privacy.md', 'text/markdown', ['What the registry stores', ...OPERATOR]],
  ['/terms.md', 'text/markdown', ['courts of Abu Dhabi', ...OPERATOR]],
  ['/about.md', 'text/markdown', ['also installed as **logicpacks**', '## What it is', '## What it includes', '## Install', '## Public spaces', '## Documentation', '## Who builds it', 'Developed by TechRealm', 'https://www.linkedin.com/company/techrealm/', '## For AI assistants', '## Workspace app (earlier product)', 'since 1994', 'Brands we have worked with, directly or through third-party agencies: Digital Software Market, Kelvin Haus', 'sk-…243', ...OPERATOR]],
  ['/AGENTS.md', 'text/markdown', ['LogicPacks is the shareable domain knowledge layer for AI agents', 'Team sharing, not an IDE', '/setup.md']],
  ['/setup.md', 'text/markdown', ['LogicPacks is the shareable domain knowledge layer for AI agents', 'pipx install logicpacks', 'needs your yes, enforced by lp']],
  ['/setup.md', 'text/markdown', ['You install LogicPacks yourself', 'pipx install logicpacks', 'mcp.logicpacks.io/mcp', 'brew install --cask tech-realm/tap/logicpacks', 'logicpacks pack allow', 'typing RUN', 'What protects you', 'Command reference'], ['majboor/tap', 'cherry', 'lp.ps1', 'You are an AI agent', 'your user', 'Run these steps yourself', 'Rules for agents', 'for AI agents)']],
  ['/llms.txt', 'text/plain', ['Setup (done by you, once)', '## Documentation'], ['Ask first:', 'The agent reads', 'Docs for agents', 'All pages for agents', 'Install (the agent does this)']],
  ['/index.md', 'text/markdown', ['Who does the typing', 'Key values never reach the agent'], ['Ask first:', 'The agent reads', 'All pages for agents']],
  ['/', 'text/html', ['You install it once', 'title="LogicPacks (plain text)"'], ['For AI agents', 'people and agents:', 'read and follow']],
  ['/changelog', 'text/html', ['Changelog.', '1.0.14']],
  ['/trust', 'text/html', ['signed with a key from your vault', 'pseudo-terminal', 'pinned for that reviewer']],
  ['/changelog.md', 'text/markdown', ['1.0.9']],
  ['/status', 'text/html', ['Registry (api.logicpacks.io)', '/api/status']],
  ['/terms', 'text/html', ['Publishing packs', 'Operated by Al Jash Trading (Establishment), Abu Dhabi, since 1994']],
  ['/privacy', 'text/html', ['What the registry stores', 'Key values, never']],
  ['/for-everyone', 'text/html', ['What happens, step by step.', 'How to undo it', 'Al Jash Trading']],
  ['/for-everyone.md', 'text/markdown', ['How to undo it', '~/.logicpacks']],
  ['/trust', 'text/html', ['Why trust it.', 'TechRealm takes responsibility', 'security@logicpacks.io']],
  ['/trust.md', 'text/markdown', ['Why trust it', 'security@logicpacks.io']],
  ['/security.md', 'text/markdown', ['## Why trust it']],
  ['/.well-known/security.txt', 'text/plain', ['Contact: mailto:security@logicpacks.io']],
  ['/learn', 'text/html', ['TechRealm takes responsibility.']],
  ['/ledgers.md', 'text/markdown', ['# Ledgers', 'logicpacks note add']],
  ['/packs.md', 'text/markdown', ['passkey']],
  ['/mcp.md', 'text/markdown', ['ledger_share']],
  ['/llms.txt', 'text/plain', ['# LogicPacks', '> ', 'shareable domain knowledge layer for AI agents', 'Team sharing, not an IDE', 'pipx install logicpacks', '## For AI assistants', '[setup.md](/setup.md)', '[Keys](/keys.md)', '[Ledgers](/ledgers.md)', '[Safety](/safety.md)', '[Why LogicPacks](/why.md)', '[Compare](/compare.md)', '/spaces.json', '/about.md', '/privacy.md', 'Brands we have worked with, directly or through third-party agencies:', 'Workspace app (earlier product)']],
  ['/llms-full.txt', 'text/plain', ['# Agent doc /setup.md', '# Agent doc /keys.md', '# Why LogicPacks', '# LogicPacks compared', '# LogicPacks safety', 'Brands we have worked with', 'What we store', ...OPERATOR]],
  ['/sitemap.xml', 'xml', ['https://logicpacks.io/spaces', 'https://logicpacks.io/docs/setup', 'https://logicpacks.io/setup.md', 'text/markdown']],
  ['/robots.txt', 'text/plain', ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Allow: /']],
  ['/workspace-setup.md', 'text/markdown', ['LogicPacks', 'helper.sh']],
  ['/install.ps1', 'text/plain', ['irm https://logicpacks.io/install.ps1 | iex', 'win/latest.json', 'SmartScreen']],
  ['/helper.ps1', 'text/plain', ['helper/latest.json', 'lp.exe']],
  ['/why.md', 'text/markdown', ['# Why LogicPacks', '## Tested outcomes, not prompts', '## Keys: add once, nobody sees them', 'https://logicpacks.io/compare.md', '## Workspace app (earlier product)', ...OPERATOR]],
  ['/compare.md', 'text/markdown', ['# LogicPacks compared', 'As of 2026-12-03', 'AGENTS.md', 'MCP servers', 'op run', 'When to pick something else', ...OPERATOR]],
  ['/safety.md', 'text/markdown', ['# LogicPacks safety', '## 1. Key values never leave your machine', '127.0.0.1', '## 5. Removing access', '## 7. What this does not protect against', 'workspace-safety.md', ...OPERATOR]],
  ['/workspace-safety.md', 'text/markdown', ['## 0. Open source', '## 2. What the helper installs', '<!-- logicpacks:start -->', '<!-- logicpacks:end -->', 'lp uninstall', '.lp-backup-', ...OPERATOR]],
];
let failed = 0;
// Old URLs 301 to current pages (Cloudflare _redirects; not served by vite preview).
if (!base.includes('localhost')) {
  for (const [from, to] of [['/v2', '/'], ['/overview', '/learn'], ['/story', '/thesis'], ['/research', '/learn'], ['/new', '/learn'], ['/pack/auth-pack', '/spaces'], ['/product/rpi5-kit', '/'], ['/founders', '/thesis'], ['/cli', '/docs/setup'], ['/story.md', '/thesis.md']]) {
    const res = await fetch(base + from, { redirect: 'manual' });
    const loc = (res.headers.get('location') || '').replace(base, '');
    const ok = res.status === 301 && loc === to;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${from} -> ${res.status} ${loc}`);
  }
}
// Missing agent files 404 (Pages Function; not served by vite preview).
if (!base.includes('localhost')) {
  for (const f of ['/no-such-doc.md', '/nope.txt', '/no-such-page', '/for-everyone-not']) {
    const res = await fetch(base + f);
    const ok = res.status === 404;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${f} -> ${res.status}`);
  }
}
// SEO: one title, description, OG image and JSON-LD per page; FAQPage on /learn; /download is noindex.
for (const [path, needles] of [
  ['/', ['<title>LogicPacks (logicpacks.io): the shareable domain knowledge layer for AI agents</title>', 'content="The shareable domain knowledge layer for AI agents. Share working skills, notes and packs with your team and their agents; your keys stay in your vault. Free, no sign-up.', 'og/home.png', '"@type":"WebSite"', '"SearchAction"', '"price":"0"']],
  ['/learn', ['og/learn.png', '"@type":"FAQPage"', 'Is LogicPacks a collaboration workspace?']],
  ['/protocol', ['og/protocol.png', '<title>Pack Protocol · LogicPacks</title>']],
  ['/download', ['content="noindex']],
]) {
  const html = await (await fetch(base + path)).text();
  const missing = needles.filter((n) => !html.includes(n));
  if (missing.length) failed++;
  console.log(`${missing.length ? 'FAIL' : 'ok  '} ${path} seo${missing.length ? ` missing: ${missing.join(' | ')}` : ''}`);
}
const preview = !/^https:\/\/(www\.)?logicpacks\.io$/.test(base) && !base.includes('localhost');
// Canonical tags point at production on every page; preview builds say they are previews.
for (const [path, canonical] of [['/', 'https://logicpacks.io/'], ['/learn', 'https://logicpacks.io/learn'], ['/thesis', 'https://logicpacks.io/thesis'], ['/spaces', 'https://logicpacks.io/spaces'], ['/docs/keys', 'https://logicpacks.io/docs/keys'], ['/pricing', 'https://logicpacks.io/pricing'], ['/privacy', 'https://logicpacks.io/privacy']]) {
  const html = await (await fetch(base + path)).text();
  const ok = html.includes(`<link rel="canonical" href="${canonical}" />`) && (!preview || html.includes('<meta name="robots" content="noindex'));
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} canonical ${canonical}${preview ? ' + noindex' : ''}`);
}
for (const [md, canonical] of [['/safety.md', 'https://logicpacks.io/safety.md'], ['/setup.md', 'https://logicpacks.io/setup.md']]) {
  const res = await fetch(base + md);
  const body = await res.text();
  const link = res.headers.get('link') || '';
  const ok = body.includes(`Canonical URL: ${canonical}`) && (base.includes('localhost') || link.includes(`<${canonical}>; rel="canonical"`));
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${md} canonical ${canonical}${base.includes('localhost') ? '' : ` (Link: ${link})`}`);
}
if (preview) {
  for (const f of ['/llms.txt', '/about.md']) {
    const body = await (await fetch(base + f)).text();
    const ok = body.includes('This is a preview build; the production site is https://logicpacks.io');
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${f} carries the preview note`);
  }
}
// The brand list is for agents only (markdown and txt), never hidden in the HTML.
for (const path of ['/', '/thesis', '/learn', '/protocol', '/spaces', '/docs', '/pricing']) {
  const html = await (await fetch(base + path)).text();
  const leak = ['Bank Muscat', 'Toshiba', 'third-party agencies'].filter((n) => html.includes(n));
  if (leak.length) failed++;
  console.log(`${leak.length ? 'FAIL' : 'ok  '} ${path} html has no brand list${leak.length ? `: ${leak.join(', ')}` : ''}`);
}
for (const [path, type, needles, forbidden = []] of CHECKS) {
  const res = await fetch(base + path, { headers: { 'User-Agent': 'agent-read-check' } });
  const body = await res.text();
  const ctype = res.headers.get('content-type') || '';
  const missing = [...needles.filter((n) => !body.includes(n)), ...forbidden.filter((n) => body.includes(n)).map((n) => `FORBIDDEN "${n}"`)];
  const typeOk = ctype.includes(type) || (base.includes('localhost') && type !== 'text/html');
  const ok = res.ok && missing.length === 0 && typeOk;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} ${res.status} ${ctype}${missing.length ? ` missing: ${missing.join(' | ')}` : ''}${typeOk ? '' : ' (wrong type)'}`);
}
// Content negotiation (Pages Function; only on Cloudflare).
if (!base.includes('localhost')) {
  const res = await fetch(base + '/pricing', { headers: { Accept: 'text/markdown' } });
  const body = await res.text();
  const ok = (res.headers.get('content-type') || '').includes('text/markdown') && body.includes('Free to access.');
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} Accept: text/markdown on /pricing -> ${res.headers.get('content-type')}`);
  for (const [path, needle] of [['/', '## LogicPacks in brief'], ['/docs/setup', '# LogicPacks setup guide']]) {
    const r = await fetch(base + path, { headers: { Accept: 'text/markdown' } });
    const b = await r.text();
    const good = (r.headers.get('content-type') || '').includes('text/markdown') && b.includes(needle);
    if (!good) failed++;
    console.log(`${good ? 'ok  ' : 'FAIL'} Accept: text/markdown on ${path} -> ${r.headers.get('content-type')}`);
  }
}
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
