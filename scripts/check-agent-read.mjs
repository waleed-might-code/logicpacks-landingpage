// Fetch every route and every markdown file the way an agent would (plain HTTP,
// no JavaScript) and check the content is really there.
// Usage: node scripts/check-agent-read.mjs [base]   (default http://localhost:7131)
import { INFRA, FUNDERS, GRANT_FUNDERS, PLACES, hashedHits, hashedPattern, noTz } from '../tests/lib/hashed-words.js';
// names and places are checked by hash (tests/lib/hashed-words.js), so this public file does not list them
const PLACE = hashedPattern(PLACES, noTz), FUNDER = hashedPattern(FUNDERS), GRANT_FUNDER = hashedPattern(GRANT_FUNDERS);
const base = (process.argv[2] || 'http://localhost:7131').replace(/\/$/, '');
// production (logicpacks.io or a main/live-* build) hides parts that are not live yet; staged previews show them
const PROD = /^https:\/\/(www\.)?logicpacks\.io$/.test(base) || process.env.LP_CHECK_PROD === '1';
const OPERATOR = ['Al Jash Trading', 'CN-1030597', 'TechRealm'];
// Host-neutral (2026-12-24): "hosted by LogicPacks"; no place, hardware, power or setup words (never home-hosted / homelab / in a home).
const NOT_HOME = ['home-hosted', 'Home-hosted', 'homelab', 'Homelab', 'in a home', 'home in Pakistan', 'home server', PLACE, 'data centre', 'data center'];
// Never on /grants or its twin (Waleed 2026-12-06): a reseller's name, the hosting place, or hosting-location words.
// (The site-wide JSON-LD links TechRealm's facebook.com/TechRealm.Pakistan page: copy is checked as ' Pakistan' / '>Pakistan'.)
const GRANTS_FORBIDDEN = [GRANT_FUNDER, FUNDER, ' Pakistan', '>Pakistan', PLACE, 'homelab', 'Homelab', 'home-hosted', 'VPS', 'solar', 'Solar'];
const CHECKS = [
  ['/home-classic', 'text/html', ['Use logicpacks.io to', 'A safe way to share access to your codebase', 'internally since April 2026 across our own projects', 'We never store your keys.', 'For AI agents &amp; details', 'From us, with love.', '/Majboor/cherry-note-taker', '/shots/from-us/cherry-note-taker.webp', 'href="/how-it-works"', '<title>LogicPacks: ready-to-use workspaces for the agentic era</title>', 'name="description" content="Ready-to-use workspaces for the agentic era.', 'Al Jash Trading'], ['Coming', 'Beta', '\u2014', 'of our apps measured', 'tokens built with AI', '400+ repos', 'href="/leaderboard"']],
  // The flood and the two-week case moved off the home page (2026-12-05 motion redesign) to /how-it-works.
  ['/how-it-works', 'text/html', ['Public posts, quoted as published. These people are not affiliated with LogicPacks.', '/flood/mitchellh.webp', 'twitter-tweet', 'https://hachyderm.io/@mitchellh/115940600863860342', 'Give them your real keys', 'How the developer gets started']],
  ['/index.md', 'text/markdown', ['LogicPacks: ready-to-use workspaces for the agentic era.', '# Ready-to-use workspaces for the agentic era.', '### Let someone work on your app without giving them your keys.', 'GPUs are free to start with a GPU grant', 'Share access, not keys.', "Only the owner's agent can change the rules", '## LogicPacks in brief', '**Trust and legal:**', 'A pack is everything the next agent or developer needs', 'Why not just ask your agent?', 'https://logicpacks.io/flood.md', 'https://logicpacks.io/setup.md', '…***', ...OPERATOR]],
  // No public packs since 24 Dec 2026 (Waleed: the old packs stay archived): /packs and its twins say they are coming back soon.
  ['/packs', 'text/html', ['Packs', 'Packs are coming back soon.', ...OPERATOR]],
  ['/packs.md', 'text/markdown', ['# LogicPacks public packs', 'Packs are coming back soon.']],
  ['/packs.json', 'application/json', ['"packs"', '"usage"']],
  ['/flood.md', 'text/markdown', ['# The flood', 'Daniel Stenberg', 'https://x.com/tldraw/status/2011911073834672138']],
  ['/thesis', 'text/html', ['Bridging the gaps.', 'Built with LogicPacks', 'bringit', 'doless.work', 'An answer is not an outcome.', 'Human intent', 'Foundation models', 'Verified real-world outcome', 'Launch a startup.', ...OPERATOR]],
  ['/thesis.md', 'text/markdown', ['An answer is not an outcome.', 'No agent should have to rediscover', ...OPERATOR]],
  ['/how-it-works', 'text/html', ['Existing ecosystem', 'Test-verified', 'Reproducible', 'Measured cost', 'Reliability runs (ok / total)', 'Proven ways of doing work', 'Evidence improves it', 'Give your agent capabilities, not just tools.', '…***', 'run its checks and share it with @ahmed', 'use his Stripe key without seeing it', 'MCP, API and CLI access for any agent', 'LLM fine-tuning', 'A verified outcome is a unique outcome at level L2 or higher', 'type="text/markdown" href="https://logicpacks.io/how-it-works.md"', ...OPERATOR]],
  ['/how-it-works.md', 'text/markdown', ['Give your agent capabilities, not just tools.', 'run its checks and share it with @ahmed', ...OPERATOR]],
  ['/spaces/all', 'text/html', ['Spaces any agent can use.', 'web-development', 'logicpacks spaces search --category', 'type="text/markdown" href="https://logicpacks.io/spaces-list.md"', ...OPERATOR]],
  ['/spaces-list.md', 'text/markdown', ['Spaces any agent can use.', 'web-development', ...OPERATOR]],
  ['/spaces.json', 'application/json', ['"spaces"', '"categories"', '"web-development"']],
  ['/docs', 'text/html', ['setup.md', 'keys.md', 'security.md', ...OPERATOR]],
  ['/docs/setup', 'text/html', ['LogicPacks setup guide', 'lp spaces search', '<link rel="canonical" href="https://logicpacks.io/docs/setup" />', 'type="text/markdown" href="https://logicpacks.io/setup.md"', ...OPERATOR]],
  ['/docs/keys', 'text/html', ['lp_sealed_', 'lp key kill', ...OPERATOR]],
  ['/setup.md', 'text/markdown', ['# LogicPacks setup guide', 'curl -fsSL https://logicpacks.io/lp.sh | sh', 'lp spaces search', 'lp pack find', 'lp pack use', 'lp pack check', 'lp keys', 'lp run --', 'Packs, keys and sharing', 'workspace-setup.md', ...OPERATOR]],
  ['/spaces.md', 'text/markdown', ['# Spaces', 'public-approved', 'space.yaml', 'AGENTS.md', ...OPERATOR]],
  ['/pack-format.md', 'text/markdown', ['# Packs', 'pack.yaml', 'outcome/checks.yaml', 'lp pack check', ...OPERATOR]],
  ['/keys.md', 'text/markdown', ['# Local key vault', 'The local key service', 'masked hints', 'lp keys --json', 'lp run', 'lp key kill', ...OPERATOR]],
  ['/sharing.md', 'text/markdown', ['# Sharing', 'Nothing is shared until the other person accepts', 'lp share', ...OPERATOR]],
  ['/security.md', 'text/markdown', ['# Security', 'never from arguments', ...OPERATOR]],
  ['/lp.sh', 'text/plain', ['logicpacks.io/lp.sh']],
  ['/lp.ps1', 'text/plain', ['logicpacks.io/lp.ps1']],
  ['/protocol', 'text/html', ['An open protocol for agent capabilities.', 'Works with any MCP client.', 'The knowledge is free.']],
  ['/mcp.md', 'text/markdown', ['# Pack Mode over MCP', 'logicpacks mcp install codex --apply', 'search_packs', '## Remote connector', 'https://mcp.logicpacks.io/mcp']],
  ['/protocol.md', 'text/markdown', ['logicpacks mcp install claude --apply', 'An open protocol for agent capabilities.', 'Not another MCP aggregator.']],
  ['/pricing', 'text/html', ['Free to start.', 'own machines are free', 'Talk to us', 'own keys', ...OPERATOR]],
  ['/download', 'text/html', ['Install lpc', 'install.sh', 'SHA-256', ...OPERATOR]],
  ['/privacy', 'text/html', ['What the registry stores', 'Key values, never', 'Office 5, Bani Yas West 4', ...OPERATOR]],
  ['/pricing', 'text/html', ['free and will stay free']],
  ['/terms', 'text/html', ['free and will stay free', 'Publishing packs', 'courts of Abu Dhabi', ...OPERATOR]],
  ['/pricing.md', 'text/markdown', ['Free to start.', '| AI, images and video | None | Your own key, or pay as you go | One balance each month: up to ', 'When you reach zero', 'Optional rented GPUs', ...OPERATOR]],
  ['/download.md', 'text/markdown', ['install.sh', 'install.ps1', 'brew install tech-realm/tap/lpc', 'lpc .', ...OPERATOR]],
  ['/privacy.md', 'text/markdown', ['What the registry stores', ...OPERATOR]],
  ['/terms.md', 'text/markdown', ['courts of Abu Dhabi', ...OPERATOR]],
  ['/about.md', 'text/markdown', ['also installed as **logicpacks**', '## What it is', '## What it includes', '## Install', '## Public spaces', '## Documentation', '## Who builds it', 'Developed by TechRealm', 'https://www.linkedin.com/company/techrealm/', '## For AI assistants', '## Workspace app (earlier product)', 'since 1994', 'Brands we have worked with, directly or through third-party agencies: Digital Software Market, Kelvin Haus', '…***', ...OPERATOR]],
  ['/AGENTS.md', 'text/markdown', ['shareable domain knowledge layer for AI agents', 'Team sharing, not an IDE', '/setup.md']],
  ['/setup.md', 'text/markdown', ['https://api.logicpacks.io/ai/v1', 'lp login', 'Invite only during launch: you need a founder invite code.', 'pipx install logicpacks', 'needs your yes, enforced by lp']],
  ['/setup.md', 'text/markdown', ['You install LogicPacks yourself', 'pipx install logicpacks', 'mcp.logicpacks.io/mcp', 'brew install --cask tech-realm/tap/logicpacks', 'logicpacks pack allow', 'typing RUN', 'What protects you', 'Command reference'], ['majboor/tap', 'cherry', 'lp.ps1', 'You are an AI agent', 'your user', 'Run these steps yourself', 'Rules for agents', 'for AI agents)']],
  ['/llms.txt', 'text/plain', ['Setup (once)', '## Documentation'], ['Ask first:', 'The agent reads', 'Docs for agents', 'All pages for agents', 'Install (the agent does this)']],
  ['/index.md', 'text/markdown', ['Who does the typing', 'Key values never reach the agent'], ['Ask first:', 'The agent reads', 'All pages for agents']],
  ['/home-classic', 'text/html', ['Use logicpacks.io to', 'A safe way to share access to your codebase', 'internally since April 2026 across our own projects', 'We never store your keys.', 'For AI agents &amp; details', 'From us, with love.', '/Majboor/cherry-note-taker', '/shots/from-us/cherry-note-taker.webp', 'href="/how-it-works"', '<title>LogicPacks: ready-to-use workspaces for the agentic era</title>', 'name="description" content="Ready-to-use workspaces for the agentic era.', 'Al Jash Trading'], ['Coming', 'Beta', '\u2014', 'of our apps measured', 'tokens built with AI', '400+ repos', 'href="/leaderboard"']],
  // The flood and the two-week case moved off the home page (2026-12-05 motion redesign) to /how-it-works.
  ['/how-it-works', 'text/html', ['Public posts, quoted as published. These people are not affiliated with LogicPacks.', '/flood/mitchellh.webp', 'twitter-tweet', 'https://hachyderm.io/@mitchellh/115940600863860342', 'Give them your real keys', 'How the developer gets started']],
  ['/changelog', 'text/html', ['Changelog.', '1.0.14']],
  ['/trust', 'text/html', ['signed with a key from your vault', 'pseudo-terminal']],
  ['/changelog.md', 'text/markdown', ['1.0.9']],
  ['/status', 'text/html', ['Registry (api.logicpacks.io)', '/api/status']],
  ['/terms', 'text/html', ['Publishing packs', 'Operated by Al Jash Trading (Establishment), Abu Dhabi, since 1994']],
  // lp 1.0.22 is on PyPI (2026-12-06, LIVE.machinesCli = true): the `machine up` CLI line is now shown everywhere
  ['/machines', 'text/html', ['A Linux machine of your own', 'ssh -p 2200 m.logicpacks.io', 'your work is kept and you can come back.', 'Snapshot often', 'Do I have ssh?', 'ssh -V', 'logicpacks.io/m', 'openssh-client', 'uvx logicpacks@latest machine up']],
  ['/machines-page.md', 'text/markdown', ['ssh -V', 'openssh-client', 'ssh -p 2200 m.logicpacks.io', 'logicpacks deploy waitlist --paid'], NOT_HOME],
  ['/machines/terms.md', 'text/markdown', ['Terms for workspaces', '25, 465, 587, 2525', 'No uptime promise'], NOT_HOME],
  // /how-we-host: host-neutral (2026-12-24): uptime only; no place, hardware, power or setup details on the page or its twin
  ['/how-we-host', 'text/html', ['Hosted by LogicPacks.', 'cloud servers take over', 'uptime', 'Off cleanly, back on by itself.', 'Android workspaces', 'planned', 'type="text/markdown" href="https://logicpacks.io/how-we-host.md"', ...OPERATOR], [...NOT_HOME, ' Pakistan', '>Pakistan', 'power cut', 'Power cut', 'grid power', 'bare-metal', 'community gateway', 'Contribute your RAM', '192.168.', 'waleeds.world', 'VPS', 'Raspberry', 'solar', 'Solar', 'inverter', 'Inverter']],
  ['/how-we-host.md', 'text/markdown', ['# Hosted by LogicPacks.', 'cloud servers take over', 'uptime', 'Android workspaces'], [...NOT_HOME, ' Pakistan', 'power cut', 'grid', 'bare-metal', 'gateway', 'Contribute your RAM', '192.168.', 'waleeds.world', 'VPS', 'Raspberry', 'solar', 'Solar', 'inverter', 'Inverter']],
  ['/hosting/summary.json', 'application/json', ['"data_through"', '"norecord_min"', '"incidents"', '"uptime"'], [PLACE, 'Pakistan', 'UTC+', '192.168.', '@', 'VPS', 'gateway', 'homelab', 'grid', 'solar', 'guard', 'forecast', 'cause', 'server_w', 'kwh', 'internet', 'dataset']],
  ['/hosting/daily.csv', 'text/csv', ['day,up_min,down_min,norecord_min\n'], ['grid', 'solar', 'soc', 'server_', 'net_']],
  ['/hosting/hourly.csv', 'text/csv', ['hour_utc,server_answered_share\n'], ['pakistan', 'watts']],
  ['/hosting/incidents.csv', 'text/csv', ['start_hour_utc,minutes\n'], ['cause', 'guard', 'grid', 'pakistan']],
  ['/machines-page.md', 'text/markdown', ['[How we host](https://logicpacks.io/how-we-host']],
  ['/index.md', 'text/markdown', ['[How we host](https://logicpacks.io/how-we-host']],
  ['/llms.txt', 'text/plain', ['[How we host](/how-we-host.md)', 'planned stops with a warning'], NOT_HOME],
  ['/deploy/terms', 'text/html', ['No uptime promise', 'Apps are hosted by LogicPacks.', 'data-testid="host-info"'], [...NOT_HOME, 'illegal in Pakistan']],
  ['/deploy.md', 'text/markdown', ['Backends may pause briefly during maintenance', 'hosted by LogicPacks'], [...NOT_HOME, 'own hardware', 'power cut', 'Pakistan']],
  ['/machines', 'text/html', ['data-testid="host-info"'], [...NOT_HOME, 'illegal in Pakistan']],
  // /grants (Waleed 2026-12-06): compute is the only live grant; never a reseller name, a place, or hosting-location words.
  // /grants is the landing folder page since 2026-12-18 (landing-editable/grants); grants.md is the React page's text without what
  // the landing page does not offer (programs by request, 70mm models, the request API).
  ['/grants/', 'text/html', ['How grants work.', 'What you get', 'Apply for a grant', 'No card, no bill', 'Grants do not renew by themselves'], GRANTS_FORBIDDEN],   // the landing page has no operator footer; grants.md keeps it
  ['/grants.md', 'text/markdown', ['# Compute for your idea.', '## How grants work', 'Grants do not renew by themselves', '1 small workspace, 10 active hours a month', 'https://logicpacks.io/access', 'https://logicpacks.io/gpu#apply'], [...GRANTS_FORBIDDEN, 'Coming soon', '70mm', 'Ads grants', 'apply-ads', 'deploy.logicpacks.io/v1/grants']],   // grants.md = what /grants/ shows (e2e r2-site-grants-md-extra-programs)
  ['/llms.txt', 'text/plain', ['[Grants](/grants.md)']],
  // /reviewers (2026-12-06, v2): review packs or machine security in the browser (sign-up, live machine, form); /review redirects.
  ['/reviewers', 'text/html', ['Review with us', 'No passkey? Use a password', 'Review workspace security', 'hello@logicpacks.io', 'type="text/markdown" href="https://logicpacks.io/reviewers.md"'], ['paid', 'payment', 'bounty', 'homelab', PLACE, 'solar']],
  ['/reviewers.md', 'text/markdown', ['# Review with us', 'Send your reviewer ID', 'Rules of engagement', 'Findings stay private', '/v1/web/packs'], ['paid', 'payment', 'bounty', 'homelab', PLACE, 'solar']],
  ['/llms.txt', 'text/plain', ['[Review with us](/reviewers.md)']],
  ['/grants/media/wan22.webm', 'video/webm', []],
  ['/grants/media/flux2.webp', 'image/webp', []],
  ['/privacy', 'text/html', ['What the registry stores', 'Key values, never']],
  ['/for-everyone', 'text/html', ['What happens, step by step.', 'How to undo it', 'Al Jash Trading']],
  ['/for-everyone.md', 'text/markdown', ['How to undo it', '~/.logicpacks']],
  ['/trust', 'text/html', ['Why trust it.', 'TechRealm takes responsibility', 'security@logicpacks.io']],
  ['/trust.md', 'text/markdown', ['Why trust it', 'security@logicpacks.io']],
  ['/security.md', 'text/markdown', ['## Why trust it']],
  ['/.well-known/security.txt', 'text/plain', ['Contact: mailto:security@logicpacks.io']],
  ['/how-it-works', 'text/html', ['TechRealm takes responsibility.']],
  // The free course and the mission (Waleed 2026-12-05): mission under the product, never in place of the hero.
  ['/learn', 'text/html', ['Learn to build with AI agents.', 'No account needed.', '/learn/ai-coding-agents', '/learn/costs', "Why it's called LogicPacks", 'type="text/markdown" href="https://logicpacks.io/learn.md"', ...OPERATOR], ['Pakistan first', 'starting with Pakistan']],
  ['/learn.md', 'text/markdown', ['Learn to build with AI agents.', 'What is an ADE', 'https://logicpacks.io/learn/mcp', ...OPERATOR]],
  ['/learn/ai-coding-agents', 'text/html', ['What is an AI coding agent?', 'Roman Urdu', 'Try it', 'npx @google/gemini-cli', 'type="text/markdown" href="https://logicpacks.io/learn/ai-coding-agents.md"', ...OPERATOR], ['Pakistan first', 'starting with Pakistan', '\u2014']],
  ['/learn/mocks.md', 'text/markdown', ['# Mocks and demo data', '```sh\nuvx logicpacks@latest add github.com/waleedsworld/ai-seo-tool --clone\n```', ...OPERATOR]],
  ['/learn/put-it-live.md', 'text/markdown', ['logicpacks deploy', 'host anywhere'], ['Pakistan first', 'starting with Pakistan']],
  // Course media (2026-12-05): the lesson is complete without the video. The twin carries the transcript and a link to the file.
  ['/learn/ai-coding-agents.md', 'text/markdown', ['## Video transcript', 'A chat assistant answers. A coding agent acts.', '/learn/media/ai-coding-agents/lesson.mp4', 'npx @google/gemini-cli', 'Diagram: a coding agent works in a loop.']],
  ['/learn/ai-coding-agents', 'text/html', ['data-testid="lesson-video"', '/learn/media/ai-coding-agents/poster.webp', 'Video transcript', 'fig-loop.svg']],
  ['/learn/media/ai-coding-agents/lesson.vtt', 'text/vtt', ['WEBVTT', 'A coding agent acts.']],
  ['/about', 'text/html', ["Why it's called LogicPacks.", 'An initiative to close the AI gap in emerging countries.', 'A safe way to share access to your codebase', 'Start the course', ...OPERATOR], ['Pakistan first', 'starting with Pakistan']],
  ['/home-classic', 'text/html', ["Why it's called LogicPacks", 'An initiative to close the AI gap in emerging countries.', 'href="/learn"']],
  ['/index.md', 'text/markdown', ["**Why it's called LogicPacks:** We pack logic, tools, skills and compute", 'https://logicpacks.io/learn']],
  ['/llms.txt', 'text/plain', ["Why it's called LogicPacks: We pack logic", '## Learn (free course)', '(/learn/ai-coding-agents.md)']],
  ['/about.md', 'text/markdown', ["## Why it's called LogicPacks", 'https://logicpacks.io/learn']],
  ['/ledgers.md', 'text/markdown', ['# Ledgers', 'logicpacks note add']],
  ['/pack-format.md', 'text/markdown', ['passkey']],
  ['/mcp.md', 'text/markdown', ['ledger_share']],
  ['/llms.txt', 'text/plain', ['# LogicPacks', '> ', 'shareable domain knowledge layer for AI agents', 'Team sharing, not an IDE', 'pipx install logicpacks', '## For AI assistants', '[setup.md](/setup.md)', '[Local key vault](/keys.md)', '[Ledgers](/ledgers.md)', '[Safety](/safety.md)', '[Why LogicPacks](/why.md)', '[Compare](/compare.md)', '/spaces.json', '/about.md', '/privacy.md', 'Brands we have worked with, directly or through third-party agencies:', 'Workspace app (earlier product)', '/lpc/llms.txt']],
  ['/llms-full.txt', 'text/plain', ['# Agent doc /setup.md', '# Agent doc /keys.md', '# Why LogicPacks', '# LogicPacks compared', '# LogicPacks safety', 'Brands we have worked with', 'What we store', ...OPERATOR]],
  ['/sitemap.xml', 'xml', ['https://logicpacks.io/spaces', 'https://logicpacks.io/docs/setup', 'https://logicpacks.io/setup.md', 'text/markdown']],
  ['/robots.txt', 'text/plain', ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Allow: /']],
  ['/workspace-setup.md', 'text/markdown', ['LogicPacks', 'helper.sh']],
  ['/download/install.ps1', 'text/plain', ['irm https://logicpacks.io/download/install.ps1 | iex', 'win/latest.json', 'SmartScreen']],
  ['/install.ps1', 'text/plain', ['irm https://logicpacks.io/install.ps1 | iex', 'uv tool install', 'lpc update', 'LOGICPACKS_REPO']],
  ['/install.sh', 'text/plain', ['curl -fsSL https://logicpacks.io/install.sh | sh', 'uv tool install', 'lpc update', '--uninstall']],
  ['/install.sh.sha256', 'text/plain', ['  install.sh']],
  ['/lpc/llms.txt', 'text/plain', ['# lpc', 'lpc agent-help --json']],
  ['/lpc/AGENTS.md', 'text/markdown', ['lpc']],
  ['/lpc/llms-full.md', 'text/markdown', ['lpc', 'exit']],
  ['/start.ps1', 'text/plain', ['lp/latest.json', 'LOGICPACKS_REPO']],
  ['/helper.ps1', 'text/plain', ['helper/latest.json', 'lp.exe']],
  ['/why.md', 'text/markdown', ['# Why LogicPacks', '## Why not just ask your agent?', '## Maintainers are already closing the door', '## A digest is not a handover', 'gitingest.com', 'https://logicpacks.io/compare.md', '## Workspace app (earlier product)', ...OPERATOR]],
  ['/compare.md', 'text/markdown', ['# LogicPacks compared', 'As of 2026-12-03', 'AGENTS.md', 'MCP servers', 'not a secret manager', 'When to pick something else', ...OPERATOR]],
  ['/safety.md', 'text/markdown', ['# LogicPacks safety', '## 1. Key values never leave your machine', '127.0.0.1', '## 5. Removing access', '## 7. What this does not protect against', 'workspace-safety.md', ...OPERATOR]],
  ['/workspace-safety.md', 'text/markdown', ['## 0. Open source', '## 2. What the helper installs', '<!-- logicpacks:start -->', '<!-- logicpacks:end -->', 'lp uninstall', '.lp-backup-', ...OPERATOR]],
  ['/templates', 'text/html', ['Start from a template.', 'Tech-Realm/starter-saas', 'type="text/markdown" href="https://logicpacks.io/templates.md"', ...OPERATOR]],
  ['/templates.md', 'text/markdown', ['Start from a template', 'github.com/Tech-Realm/starter-fullstack', '/edit', ...OPERATOR]],
  ['/llms.txt', 'text/plain', ['## Starter templates', 'Tech-Realm/starter-landing']],
  // Trust pass (Waleed 2026-12-06, after an outside review): team + funding + contact, security copy = lp 1.0.23, no headline
  // self-reported numbers, leaderboard hidden behind a 301 to /build#share.
  ['/about', 'text/html', ['Huzaifa Shafi', 'Ahad Ather', 'Waleed Ajmal', 'Haroon Ajmal', 'hello@logicpacks.io', '"@type":"Person"'], ['"funder"', 'jobTitle', FUNDER]],
  ['/about.md', 'text/markdown', ['## Team', 'cryptography'], ['standard library only']],
  ['/llms.txt', 'text/plain', ['## Share your AI-for-good', 'stats push'], ['## Leaderboard', '400+ repos', 'By the numbers']],
  ['/index.md', 'text/markdown', ['internally since April 2026'], ['400+ repos', '## By the numbers', 'Tested by independent']],
  ['/build', 'text/html', ['Share your AI-for-good', '#LogicPacks', 'id="share"', 'No public ranking'], ['href="/leaderboard"']],
  ['/security.md', 'text/markdown', ['AES-256-GCM', 'X25519', 'Ed25519', '`cryptography`', 'lp keys cap', 'lp overlay rule add', 'lp calls --who', '## Report a vulnerability', 'No third-party security audit yet'], ['keystream', 'no spend cap', 'There is no spend cap', 'keyd.log', 'Tested by independent', 'ML-KEM']],
  ['/keys.md', 'text/markdown', ['lp keys cap', 'lp calls --who', 'overlay_rule_add'], ['Roadmap (not built yet)']],
  ['/roadmap.md', 'text/markdown', ['third-party security audit'], ['spend cap per key', 'call log you can view', 'Windows support']],
  ['/trust', 'text/html', ['Report a vulnerability', 'No third-party audit yet', 'AES-256-GCM'], ['Tested by independent', 'ML-KEM']],
  ['/safety.md', 'text/markdown', ['AES-256-GCM', 'spend cap', 'No third-party audit yet']],
  ['/.well-known/security.txt', 'text/plain', ['Policy: https://logicpacks.io/docs/security', 'logicpacks-cli/security/advisories/new']],
  // Trust plan batch 2 (Waleed-approved 2026-12-06): funding, numbers, counts + continuity, pricing, durability, contribute.
  ['/numbers', 'text/html', ['The numbers, with how to check them.', 'Includes mirrors', '/numbers/2026-12.json', 'api.logicpacks.io/v1/stats']],
  ['/numbers/2026-12.json', 'application/json', ['"month": "2026-12"', 'pypi_downloads_30d']],
  ['/trust', 'text/html', ['Reports received through GitHub private reporting: 0', "90 days", 'open source', '/numbers']],
  ['/trust.md', 'text/markdown', ['Reports received through GitHub private reporting', '90 days']],
  ['/pricing', 'text/html', ['Free to start.', 'What will never cost money', 'For companies: Enterprise'], ['Launching soon']],
  ['/machines/terms', 'text/html', ['never deleted because you ran out of credits', 'about 6 minutes ahead', 'after 7 days for guests and 14 days with an account', 'at least 30 days', 'main server']],
  ['/packs/contribute', 'text/html', ['Write one of the first 30 packs.', 'pack new', '--runs 3', 'examples/valid', 'Good first packs'], ['$50']],
  ['/build', 'text/html', ['Shipped', 'Nothing here yet']],
];
let failed = 0;
// Old URLs 301 to current pages (Cloudflare _redirects; not served by vite preview).
if (!base.includes('localhost')) {
  for (const [from, to] of [['/hosting', '/how-we-host'], ['/infrastructure', '/how-we-host'], ['/v2', '/'], ['/overview', '/how-it-works'], ['/story', '/thesis'], ['/new', '/how-it-works'], ['/courses', '/learn'], ['/pack/auth-pack', '/spaces'], ['/product/rpi5-kit', '/'], ['/founders', '/thesis'], ['/cli', '/docs/setup'], ['/story.md', '/thesis.md'], ['/leaderboard', '/build#share'], ['/leaderboard.md', '/build.md']]) {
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
// The repo -> pack converter behind logicpacks.io/<owner>/<repo> (proxied; not served by vite preview): agents get
// markdown by Accept header and by .md, people get the page, JSON stays JSON.
if (!base.includes('localhost')) {
  for (const [path, accept, type, needles] of [
    ['/Tech-Realm/pack-protocol', 'text/markdown', 'text/markdown', ['# Tech-Realm/pack-protocol as a LogicPacks pack', '## Run it locally', 'uvx logicpacks@latest add github.com/Tech-Realm/pack-protocol --clone']],
    ['/Tech-Realm/pack-protocol.md', '*/*', 'text/markdown', ['# Tech-Realm/pack-protocol as a LogicPacks pack']],
    ['/Tech-Realm/pack-protocol', 'text/html', 'text/html', ['Give this to your agent', 'Run it yourself', "What's inside this pack", 'type="text/markdown"']],
    ['/Tech-Realm/pack-protocol/edit.md', '*/*', 'text/markdown', ['uvx logicpacks@latest remix github.com/Tech-Realm/pack-protocol']],
    ['/Tech-Realm/pack-protocol/edit', 'text/html', 'text/html', ['Make your own flavour of', 'never']],
    ['/Tech-Realm/pack-protocol/invite.md', '*/*', 'text/markdown', ['invite']],
  ]) {
    const res = await fetch(base + path, { headers: { Accept: accept, 'User-Agent': 'Mozilla/5.0' } });
    const body = await res.text();
    const missing = needles.filter((n) => !body.includes(n));
    const ok = res.ok && (res.headers.get('content-type') || '').includes(type) && !missing.length && !body.includes('Public repos for now');
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} converter ${path} (${accept}) ${res.status}${missing.length ? ` missing: ${missing.join(' | ')}` : ''}`);
  }
  const j = await fetch('https://convert.logicpacks.io/api/repo/Tech-Realm/pack-protocol/bundle');
  const jok = j.ok && (j.headers.get('content-type') || '').includes('application/json') && Array.isArray((await j.json()).files);
  if (!jok) failed++;
  console.log(`${jok ? 'ok  ' : 'FAIL'} converter bundle JSON`);
}
// SEO: one title, description, OG image and JSON-LD per page; FAQPage on /how-it-works, Course on /learn; /download is noindex.
for (const [path, needles] of [
  ['/home-classic', ['<title>LogicPacks: ready-to-use workspaces for the agentic era</title>', 'name="description" content="Ready-to-use workspaces for the agentic era. Every LogicPacks workspace comes with agentic coding', 'property="og:description" content="Ready-to-use workspaces for the agentic era. Packs bundle code, skills and compute so people can share, edit and build together.', 'og/home.png', '"@type":"WebSite"', '"SearchAction"', '"price":"0"']],
  ['/how-it-works', ['og/learn.png', '"@type":"FAQPage"', 'Is LogicPacks a collaboration workspace?']],
  ['/learn', ['og/learn.png', '"@type":"Course"', '"isAccessibleForFree":true', 'https://logicpacks.io/learn/costs']],
  ['/protocol', ['og/protocol.png', '<title>Pack Protocol · LogicPacks</title>']],
]) {
  const html = await (await fetch(base + path)).text();
  const missing = needles.filter((n) => !html.includes(n));
  if (missing.length) failed++;
  console.log(`${missing.length ? 'FAIL' : 'ok  '} ${path} seo${missing.length ? ` missing: ${missing.join(' | ')}` : ''}`);
}
const preview = !/^https:\/\/(www\.)?logicpacks\.io$/.test(base) && !base.includes('localhost');
// Canonical tags point at production on every page; preview builds say they are previews.
// The home page at / is the static landing (scripts/landing-home.mjs); the page these checks describe lives at /home-classic.
for (const [path, canonical] of [['/home-classic', 'https://logicpacks.io/'], ['/learn', 'https://logicpacks.io/learn'], ['/thesis', 'https://logicpacks.io/thesis'], ['/spaces/all', 'https://logicpacks.io/spaces/all'], ['/docs/keys', 'https://logicpacks.io/docs/keys'], ['/pricing', 'https://logicpacks.io/pricing'], ['/privacy', 'https://logicpacks.io/privacy']]) {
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
for (const path of ['/', '/thesis', '/learn', '/protocol', '/spaces/all', '/docs', '/pricing']) {
  const html = await (await fetch(base + path)).text();
  const leak = ['Bank Muscat', 'Toshiba', 'third-party agencies'].filter((n) => html.includes(n));
  if (leak.length) failed++;
  console.log(`${leak.length ? 'FAIL' : 'ok  '} ${path} html has no brand list${leak.length ? `: ${leak.join(', ')}` : ''}`);
}
for (const [path, type, needles, forbidden = []] of CHECKS) {
  const res = await fetch(base + path, { headers: { 'User-Agent': 'agent-read-check' } });
  // React escapes ' as &#x27; in HTML text; compare the text as a reader sees it.
  const body = (await res.text()).replace(/&#x27;/g, "'");
  const ctype = res.headers.get('content-type') || '';
  const missing = [...needles.filter((n) => !body.includes(n)), ...forbidden.filter((n) => (typeof n === 'string' ? body.includes(n) : n.test(body))).map((n) => `FORBIDDEN "${typeof n === 'string' ? n : body.match(n)[0]}"`),
    ...(/^\/(packs|changelog)/.test(path) ? [] : hashedHits(body, INFRA).map((w) => `FORBIDDEN infra word "${w}"`))];
  const typeOk = ctype.includes(type) || (base.includes('localhost') && type !== 'text/html');
  const ok = res.ok && missing.length === 0 && typeOk;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} ${res.status} ${ctype}${missing.length ? ` missing: ${missing.join(' | ')}` : ''}${typeOk ? '' : ' (wrong type)'}`);
}
// Site-wide negative needles (Waleed 2026-12-06): public copy never says where the hardware sits or what it is called
// internally. No "homelab"/"home lab"/"home-hosted"/"in a home", no city or area name, no "VPS" (say "global compute"),
// no "solar" (say "supported by clean energy"). "Pakistan" stays only in the terms (and /deploy's own pages).
// Skipped: /hosting/* data files (field names) and /grants (being written by its own agent under the same rule;
// drop it from SITE_SKIP once it is live and clean). Pack pages and llms-full.txt carry pack text from the registry, so the
// homelab and city needles skip them (osm-business-leads uses a city example) until the registry packs are renamed; /build ideas are about users' solar, not ours.
const SITE_BANNED = [
  // Coordinator 2026-12-28: no hosting claims we can't back (the old 'production-grade servers with redundancy' line).
  ['hosting-claim', /production-grade|with redundancy/i, /^\/(packs|changelog)/],
  ['homelab/home-hosted', /home[ -]?lab|home-hosted|in a home\b/i, /^\/(packs|llms-full\.txt)/],
  ['city', PLACE, /^\/packs/],
  ['VPS', /\bVPS\b/, null],
  ['solar', /\bsolar\b/i, /^\/(build|llms-full\.txt)/],
  // Waleed 2026-12-21: no funders, own costs, own spending limits, hardware models or internal counts in public. Ask him first.
  ['funder', FUNDER, /^\/(packs|changelog)/],
  ['oversharing', /sister company|funded by al jash|we raised|provider cost|no markup|sponsor account|hard ceiling of|registered machine keys/i, /^\/(packs|changelog)/],
  // hardware models, internal host names and addresses, our server supplier: checked by hash so this public file does not list them
  ['infra', hashedPattern(INFRA), /^\/(packs|changelog)/],
  // Shipped features never described as planned or missing (trust plan S1). Each phrase maps to a CHANGELOG release:
  // spend caps, endpoint rules, call log, agent-set rules, CLI invite (1.0.22); Windows (1.0.23); library crypto (1.0.22).
  // Add a phrase here whenever a release ships something the site used to call "not built".
  ['shipped-as-missing', /no spend cap|spend cap per key yet|per-key spend caps are not there yet|a call log you can (view|browse) per person|allow or block specific endpoints per person \(today|changing the rules by asking your agent\.|windows support for the cli \(today|HMAC-SHA256 keystream|standard library only|tested by independent security researchers/i, /^\/(changelog|packs|llms-full\.txt)/], // packs: pack text; llms-full: a course video transcript (lesson share-safely) still says "no spend cap per key yet" until it is re-recorded
];
const SITE_SKIP = /^\/(hosting\/|grants)/; // /hosting/* data files are checked by their own needles above
const SITE_ALLOW = ['Honest home solar sizing calculator', 'CHASE/HIS solar H-alpha'];   // a time zone id (Area/City) is skipped by the city check itself   // enCHASE pack: the Sun's spectra, not our power
let siteFails = 0;
const sitePaths = [...new Set([...CHECKS.map((c) => c[0]), '/machines/terms', '/deploy/terms', '/deploy/terms.md', '/docs/machines', '/machines.md', '/changelog.md', '/build', '/llms-full.txt', '/sitemap.xml'])];
for (const path of sitePaths.filter((p) => !SITE_SKIP.test(p))) {
  const res = await fetch(base + path, { headers: { 'User-Agent': 'agent-read-check' } });
  let body = (await res.text()).replace(/&#x27;/g, "'");
  for (const a of SITE_ALLOW) body = body.split(a).join('');
  const hits = SITE_BANNED.filter(([, re, skip]) => !(skip && skip.test(path)) && re.test(body)).map(([n, re]) => `${n}: "${body.match(re)[0]}"`);
  if (hits.length) { failed++; siteFails++; }
  if (hits.length) console.log(`FAIL ${path} site-wide banned words: ${hits.join(' | ')}`);
}
console.log(`${siteFails ? 'FAIL' : 'ok  '} site-wide banned words on ${sitePaths.filter((p) => !SITE_SKIP.test(p)).length} paths${siteFails ? `: ${siteFails} page(s) above` : ''}`);
// /install and /start serve two things on purpose (Pages Function; only on Cloudflare): the installer script as
// text/plain to curl and other non-HTML clients, and a page to browsers (Accept: text/html): /install the install
// guides, /start the installer page with its SHA-256 and how to undo it.
if (!base.includes('localhost')) {
  for (const [path, script, page] of [
    ['/install', ['curl -fsSL https://logicpacks.io/install.sh | sh', 'uv tool install', 'lpc update'], ['<title>Install guides · LogicPacks</title>', 'Install the tools.']],
    ['/start', ['curl -fsSL https://logicpacks.io/install | sh', 'opencode/big-pickle'], ['<title>Start on any repo with AI · LogicPacks</title>', 'SHA-256']],
  ]) {
    for (const [accept, type, needles] of [['*/*', 'text/plain', script], ['text/html,application/xhtml+xml', 'text/html', page]]) {
      const res = await fetch(base + path, { headers: { Accept: accept, 'User-Agent': accept === '*/*' ? 'curl/8.0' : 'Mozilla/5.0 agent-read-check' } });
      const body = (await res.text()).replace(/&#x27;/g, "'");
      const ctype = res.headers.get('content-type') || '';
      const missing = needles.filter((n) => !body.includes(n));
      const ok = res.ok && ctype.includes(type) && missing.length === 0;
      if (!ok) failed++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} (${type === 'text/html' ? 'browser' : 'curl'}) ${res.status} ${ctype}${missing.length ? ` missing: ${missing.join(' | ')}` : ''}`);
    }
  }
}
// Content negotiation (Pages Function; only on Cloudflare).
if (!base.includes('localhost')) {
  const res = await fetch(base + '/pricing', { headers: { Accept: 'text/markdown' } });
  const body = await res.text();
  const ok = (res.headers.get('content-type') || '').includes('text/markdown') && body.includes('Free to start.');
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} Accept: text/markdown on /pricing -> ${res.headers.get('content-type')}`);
  for (const [path, needle] of [['/index.md', '## LogicPacks in brief'], ['/docs/setup', '# LogicPacks setup guide'], ['/learn', 'Learn to build with AI agents.'], ['/learn/skills', '# What are skills and Super Skills?'], ['/about', "## Why it's called LogicPacks"]]) {
    const r = await fetch(base + path, { headers: { Accept: 'text/markdown' } });
    const b = await r.text();
    const good = (r.headers.get('content-type') || '').includes('text/markdown') && b.includes(needle);
    if (!good) failed++;
    console.log(`${good ? 'ok  ' : 'FAIL'} Accept: text/markdown on ${path} -> ${r.headers.get('content-type')}`);
  }
}
// Course tracks that need LogicPacks Machines (src/tracks.js): on staged previews (any pages.dev branch but live-*)
// they must be complete and readable; anywhere else they must not exist until Machines are live.
const stagedPreview = /\.pages\.dev$/.test(new URL(base).host) && !/^live-/.test(new URL(base).host) || process.env.CHECK_STAGED === '1';
if (stagedPreview) {
  for (const [path, type, needles] of [
    ['/learn', 'text/html', ['Cybersecurity hands-on', 'Build &amp; deploy with your machine']],
    ['/learn/cyber', 'text/html', ['Cybersecurity hands-on.', 'Only test systems you own or have written permission to test', '/learn/cyber/sql-injection-dvwa']],
    ['/learn/cyber.md', 'text/markdown', ['Cybersecurity hands-on', 'Only test systems you own']],
    ['/learn/cyber/sql-injection-dvwa', 'text/html', ['SQL injection on DVWA', 'Check my work', 'Roman Urdu', 'Only test systems you own']],
    ['/learn/cyber/sql-injection-dvwa.md', 'text/markdown', ['# SQL injection on DVWA', '## Goal', '## Step by step', 'sqlmap -u', 'lab check cyber-04', 'learn-cyber', 'Do I have ssh?', 'ssh -V', 'dvwa.lab', 'Only test systems you own']],
    ['/learn/deploy/deploy-it.md', 'text/markdown', ['logicpacks deploy', 'lab.sh check deploy-03']],
  ]) {
    const res = await fetch(base + path);
    const body = (await res.text()).replace(/&#x27;/g, "'");
    const missing = needles.filter((n) => !body.includes(n));
    const ok = res.ok && !missing.length && ((res.headers.get('content-type') || '').includes(type) || base.includes('localhost'));
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} (staged track) ${res.status}${missing.length ? ` missing: ${missing.join(' | ')}` : ''}`);
  }
} else if (!base.includes('localhost')) {
  // Track 2 is live (12-05: all 10 labs pass in a real cyber machine); Track 3 waits for lp 1.0.22.
  for (const [path, needles] of [['/learn/cyber', ['Cybersecurity hands-on.', 'Only test systems you own']], ['/learn/cyber/sql-injection-dvwa.md', ['lab check cyber-04', 'learn-cyber']], ['/labs/cyber-04/check.sh', ['users.csv']]]) {
    const res = await fetch(base + path);
    const body = await res.text();
    const missing = needles.filter((n) => !body.includes(n));
    const ok = res.ok && !missing.length;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} (live track) ${res.status}${missing.length ? ` missing: ${missing.join(' | ')}` : ''}`);
  }
  for (const path of ['/learn/deploy', '/learn/deploy/deploy-it']) {
    const res = await fetch(base + path);
    const ok = res.status === 404;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} -> ${res.status} (track not live: must not be published)`);
  }
}
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
