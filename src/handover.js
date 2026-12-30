import CHANGES from '../content/changelog.json';
import { PACKS } from './packsData';

const LP_LATEST = CHANGES[0].version;   // the newest /changelog entry (e2e r2-site-changelog-stops-1014-latest-1023)

// The handover thesis (Waleed, 2026-12-05): packs are guardrails for agentic programming.
// Every line on the home page, its markdown twin, llms.txt, about.md and why.md reads from here.

// Hero, decided by Waleed via the coordinator (2026-12-05). He may still swap it: change it here only.
export const HERO = {
  // Repositioning (Waleed 2026-12-05 evening). "capped, logged" waits for the 1.0.22 confirmation: say only what is live.
  headline: 'Let someone work on your app without giving them your keys.',
  subline: 'Their agent runs your app on mocks from minute one. When they need live Stripe, Supabase or OpenAI, each person gets their own key: expiring, rate-limited and revocable. Your real key never leaves your machine.',
  previousHeadline: "Your agent can explain your code. It can't hand over the keys.",
  // Category line (Waleed 2026-12-05): <title>, first line of the twins, meta/OG lead, a short line under the hero.
  // Waleed 2026-12-05 (settled): the site leads with skills, tools and compute; the keys product block follows intact.
  // Waleed 2026-12-28: the home page now leads with workspaces; the twins, titles and llms.txt follow it.
  category: 'Ready-to-use workspaces for the agentic era.',
  previousSkillsCategory: 'Skills, tools and compute for AI agents.',
  keysCategory: 'Let someone work on your app without giving them your keys.',
  previousCategory: 'Deterministic sharing for agentic codebases.',
  categoryLine: 'Same environment, same rules, same access, every time, whichever agent opens it.',
  // Was the headline until the 2026-12-05 afternoon; now a section heading and the <title> suffix.
  tagline: 'Sane handovers for agents and humans.',
  // Eyebrow directly above the headline (Waleed 2026-12-05).
  kicker: 'Works on my machine. Now it works on theirs.',
  // Headline and subline 'above' or 'below' the prompt bar (Waleed: headline, subline, then the bar directly below).
  layout: 'above',
  // Options tested before the decision (kept for the record, not shown).
  considered: [
    'Sane handovers for agents and humans.',
    "Handing over your slop? Don't let the next agent wreck it.",
    'Packs are guardrails for agentic programming.',
  ],
};

// "Why not just ask your agent?" (Waleed's wording, 2026-12-05). `status`: live | beta | coming, set from what was
// verified on lp 1.0.15/MCP with test accounts. 2026-12-05 result: keys row live (use-only placeholders, --ttl 1d,
// --hosts allow list, revoke); revoke-everything, usage logs, env/log/schema transfer and commit refresh not built; any-agent
// loading works (MCP + built-in skill) but guardrail enforcement beyond first-run consent and read-only roles does not, so Beta (Cherry note logicpacks-landing-v2.md, 2026-12-05). Only live rows are claimed as working.
export const WHY_NOT = {
  title: 'Why not just ask your agent?',
  rows: [
    { k: 'Keys', text: 'Your agent can only paste raw keys into a file or chat, and the dev keeps them forever. A pack gives each dev their own key through your overlay: the real key never leaves your machine; it works only on the hosts you allow, expires, and you can revoke it.', status: 'live' },
    { k: 'Taking access back', text: "An agent can't un-share anything. With LogicPacks, one revoke stops a teammate's key or pack access at once.", status: 'live' },
    { k: 'Seeing what happened', text: "A pack logs which keys the dev's agent used, when, and for what.", status: 'coming' },
    { k: 'Any agent, same rules', text: 'The dev may use Cursor or Codex starting cold. A pack loads the same way into any agent, and the "don\u2019t touch the payment flow" lines arrive as guardrails, not a doc it may skim.', status: 'beta' },
    { k: "What's not in the repo", text: 'Env files, private scripts, logs and DB schema move with access control instead of a zip in a chat.', status: 'coming' },
    { k: 'Stays current', text: 'A handover doc goes stale; a pack is tied to the commit and refreshes.', status: 'coming' },
  ],
  honest: 'No secrets and no access to share? A doc from your agent is enough.',
};

export const CLOSING = "It's AI slop. But it works. Keep it that way.";
// Leads the social (OG/Twitter) description of the home page.
export const SOCIAL_LINE = "Your slop works. Don't let the next agent break it.";

// The pack definition, word for word everywhere on the site.
export const PACK_DEF =
  'A pack is everything the next agent or developer needs to take over a codebase safely: the core logic and purpose, use-only keys, environments, logs, and design/deploy/CI-CD/security playbooks.';

// Kept as a secondary line (About, For AI assistants), not in the hero.
export const SECONDARY_LINE = 'The shareable domain knowledge layer for AI agents.';

export const PROBLEM = {
  title: 'Nobody reads the code anymore.',
  points: [
    ['AI writes code faster than anyone reads it', 'As models get better, fewer people understand what their own code does. Soon nobody will.'],
    ['AGENTS.md is not a handover', 'A rules file does not carry a large codebase. The next agent still has to read everything and guess.'],
    ['A handover needs more than code', 'Keys, environments, logs and the core logic and purpose of the app, plus the design, deploy, CI/CD and security playbooks.'],
    ['Without them, the next agent goes off the rails', 'It fills the gaps with guesses. The same handover gives different results every time.'],
    ['Today this runs on trust between people', 'Handing over a codebase works when you know and trust the developer on the other side. That does not scale to agents.'],
  ],
};

export const BELIEF = {
  title: 'Most code will be open source.',
  text: 'We believe most code should be open source in the AI age, and what is not will be soon. The hard part is no longer access to the code. It is handing it over with the access gates, the keys and the purpose intact, so the next agent keeps it consistent with the product.',
};

export const FLOOD_INTRO = {
  title: 'Maintainers are already closing the door.',
  text: 'Projects are flooded with AI-written pull requests, issues and bug reports from agents that never understood the code. Here is what maintainers have said in public.',
};

// Digest tools vs a pack. Both tools were opened and tried on 2026-12-05 (GitIngest home page and a repo digest;
// GitReverse home page and the prompt it returns for octocat/Hello-World). `own` is quoted from each home page.
export const DIGEST = {
  line: 'A digest tells an agent what the code is. A pack also gives it the keys, the rules and the purpose to work on it safely.',
  checked: '2026-12-05',
  rows: [
    { name: 'GitIngest', url: 'https://gitingest.com', swap: 'github.com → gitingest.com', own: 'Turn any Git repository into a simple text digest of its codebase.', gives: 'One text digest of the repository' },
    { name: 'GitReverse', url: 'https://gitreverse.com', swap: 'github.com → gitreverse.com', own: 'Reverse engineer any codebase or website into a prompt.', gives: 'A prompt that describes how to rebuild it' },
    { name: 'LogicPacks pack', url: null, swap: 'github.com → logicpacks.io', own: null, gives: 'A digest and the purpose, plus keys (enter, mock or hand over), private files, environments, playbooks, access control and an install line' },
  ],
};

// The converter (logicpacks.io/<owner>/<repo>), built by another agent. Flip `live` only after
// the coordinator says it is live and it has been checked from the site; until then nothing links to it.
// Live since 2026-12-05 (coordinator GO: logicpacks.io/<owner>/<repo> on production, lp 1.0.17 on PyPI, recipient flow
// add --clone + local stateful mocks + run verified on a clean home).
export const CONVERTER = { live: true, label: 'live', soon: 'Coming this week', docs: '/docs/packs' };
export const MOCKS_LIVE = true;
// The command a recipient's agent runs (the converter page's own instructions use @latest).
export const AGENT_ADD = 'uvx logicpacks@latest add github.com/<owner>/<repo> --clone';
// The URL swap line under the hero bar (branch hero-runnable): github.com/<owner>/<repo> -> logicpacks.io/<owner>/<repo>.
export const SWAP = { example: 'Tech-Realm/pack-protocol', from: 'github.com', to: 'logicpacks.io' };
export const swapUrl = (input) => String(input || '').trim().replace(/^(https?:\/\/)?(www\.)?github\.com\/?/i, '').replace(/^\/+|\/+$/g, '').replace(/\.git$/, '');

export const HOW = [
  ['Swap the URL', 'Change github.com to logicpacks.io in any public repository link. No account needed.', 'logicpacks.io/<owner>/<repo>'],
  ['Read the pack', 'The page shows the repo\u2019s purpose, commands, dependencies, key names and its design, deploy, CI/CD and security playbooks.', null],
  ['Clone it with your agent', 'Your agent runs one command to clone the repo with the pack wired in.', 'uvx logicpacks@latest add github.com/<owner>/<repo> --clone'],
  ['Run it without the keys', 'Keys you don\u2019t have get a local, stateful mock with demo data. Real keys, when shared, stay on the owner\u2019s machine.', null],
];

// What already works today (lp 1.0.x, verified on the site's own URLs: see src/release.js REAL_LIVE).
export const TODAY = [
  ['Keys stay yours', 'Agents get placeholders. A local proxy swaps in the real value only for the hosts you allow.'],
  ['Share by @handle', 'Give a teammate a pack or a key for a day. Revoke it at once.'],
  ['Your yes before a first run', 'A pack someone else wrote asks you first, enforced by lp, not by the agent.'],
  ['Works with your agent', 'Claude Code, Codex and OpenCode today; Cursor and Gemini CLI supported; Claude.ai and ChatGPT through the connector (Beta).'],
];

// "Works with": agentic IDEs and CLIs. Each product page was opened on 2026-12-05 and the name is spelled as its site
// spells it. `mark` = simple-icons slug (CC0, v16.39.0) in src/components/BrandIcons.jsx; no mark = wordmark.
// `tested` = connected end to end by us; `supported` = config verified, no full model run (src/release.js MCP_CLIENTS) (lp mcp install / the remote connector); the rest reach LogicPacks through MCP
// or the logicpacks CLI in their terminal. Left out on purpose: Roo Code (its site is now Roomote), Continue (acquired
// by Cursor), Windsurf (its site is now Devin Desktop).
export const WORKS_WITH = [
  { name: 'Claude Code', mark: 'claudecode', tested: true, url: 'https://www.anthropic.com/claude-code' },
  { name: 'Codex', tested: true, url: 'https://openai.com/codex/' },
  { name: 'OpenCode', mark: 'opencode', tested: true, url: 'https://opencode.ai' },
  { name: 'Cursor', mark: 'cursor', supported: true, url: 'https://cursor.com' },
  { name: 'Gemini CLI', mark: 'googlegemini', supported: true, url: 'https://github.com/google-gemini/gemini-cli' },
  { name: 'GitHub Copilot', mark: 'githubcopilot', url: 'https://github.com/features/copilot' },
  { name: 'Devin Desktop', url: 'https://windsurf.com' },
  { name: 'Cline', mark: 'cline', url: 'https://cline.bot' },
  { name: 'Kilo', url: 'https://kilocode.ai' },
  { name: 'Zed', mark: 'zedindustries', url: 'https://zed.dev' },
  { name: 'JetBrains Junie', mark: 'jetbrains', url: 'https://www.jetbrains.com/junie/' },
  { name: 'Amp', url: 'https://ampcode.com' },
  { name: 'Kiro', url: 'https://kiro.dev' },
  { name: 'goose', url: 'https://goose-docs.ai' },
  { name: 'Aider', url: 'https://aider.chat' },
  { name: 'Warp', mark: 'warp', url: 'https://www.warp.dev' },
  { name: 'TRAE', mark: 'trae', url: 'https://www.trae.ai' },
  { name: 'Augment Code', url: 'https://www.augmentcode.com' },
  { name: 'Factory', url: 'https://factory.ai' },
  { name: 'Crush', url: 'https://github.com/charmbracelet/crush' },
  { name: 'Qwen Code', mark: 'qwen', url: 'https://github.com/QwenLM/qwen-code' },
  { name: 'OpenHands', url: 'https://github.com/OpenHands/OpenHands' },
  { name: 'Claude.ai', mark: 'claude', beta: true, url: 'https://claude.ai' },
  { name: 'ChatGPT', beta: true, url: 'https://chatgpt.com' },
];

// The hero prompt bar (Waleed, 2026-12-05): "Use logicpacks.io to …" with the ending typed in, one at a time.
// `works` must be true only for flows verified end to end through lp/MCP with test accounts (see the Cherry note
// logicpacks-landing-v2.md, 2026-12-05). Unverified ones stay out of the bar.
export const PROMPT_LEAD = 'Use logicpacks.io to';
// Hero prompt set (Waleed 2026-12-05, via coordinator). "Ahmed" is the generic collaborator (no real names; the old named
// lines were read as an instruction in c1). `works`: live now. `how`: the real command path behind each line.
// `at: '1.0.22'` lines rotate only once the coordinator confirms them live (flip `works`). Keep 6-10 in rotation.
export const PROMPT_EXAMPLES = [
  { text: 'make me a 3D landing page', works: true, how: 'logicpacks pack use web-development-public/3d-website' },
  { text: 'run this repo on mocks: github.com/<owner>/<repo>', works: true, how: 'uvx logicpacks@latest add github.com/<owner>/<repo> --clone (missing keys get local mocks)' },
  { text: 'let Ahmed use my Stripe key without seeing it', works: true, how: 'lp key add STRIPE_KEY --hosts api.stripe.com; lp share STRIPE_KEY @ahmed --ttl 1d; lp host up' },
  { text: "take back Ahmed's access", works: true, how: 'lp revoke STRIPE_KEY --from ahmed' },
  { text: 'make me an ordering system with a working backend for my home restaurant, and deploy it', works: false, at: '1.0.22', how: 'pack + logicpacks deploy' },
  { text: 'add Ahmed to my app', works: false, at: '1.0.22', how: 'logicpacks invite ahmed' },
  { text: "show me what Ahmed's agent has been doing to my app", works: false, at: '1.0.22', how: 'call log' },
  { text: "make sure Ahmed can't destroy my app", works: false, at: '1.0.22', how: 'endpoint rules + GitHub branch protection via invite' },
  { text: 'deploy it', works: false, at: '1.0.22', how: 'logicpacks deploy' },
  // Deploy agent 2026-12-05: `logicpacks deploy stats [app] --week` (hand/deploy c902593; MCP deploy_stats; owner-only,
  // signed-in deploy account). Sample: "cr-a: 15 backend calls in the last 7 days (2xx 5, 3xx 0, 4xx 10, 5xx 0) ...".
  { text: 'show how many backend calls my app got this week', works: false, at: '1.0.22', how: 'logicpacks deploy stats --week' },
];
// The lines the bar rotates through. Since the 2026-12-05 review ("agents verify the claims"): verified flows only.
// The other direction line (orders-API-only keys) needs a feature that is not built yet; flip `works` once it is verified
// with test accounts. 'mock the API keys…' stays false until lp ships `logicpacks open` + local stateful mocks (lp branch
// hand/skills, acceptance tests/acceptance/skills.py 1-5 green) and it is verified from a logicpacks.io/lp.sh install.
export const PROMPT_LINES = PROMPT_EXAMPLES.filter((e) => e.works).map((e) => e.text);

// Traction line (Waleed 2026-12-06, after an outside review): no self-reported headline numbers as proof (the token counter
// and "400+ repos" are gone). Internal use is dated from our agents' token logs, which start 2026-04-26.
export const TRACTION = "We've used LogicPacks internally since April 2026 across our own projects. Try it on your own repo now.";
export const TRY_CMD = AGENT_ADD;
export const PROOF = `${TRACTION} \`${TRY_CMD}\``;
// Waleed 2026-12-05 (via coordinator): a PRIVATE disclosure program exists and independent researchers have tested it.
// No public HackerOne/Bugcrowd pages yet (checked 2026-12-05: 404). Never name researchers; never link programs that do not exist.
// Early users: ON HOLD (Waleed 2026-12-05). Do not publish names until the coordinator says so.
// Age facts (GitHub API, checked 2026-12-05): landing repo created 2026-02-27 (public), Tech-Realm/logicpacks 2026-11-01
// (public, MIT), Tech-Realm/logicpacks-cli 2026-12-05 (open-source export of the CLI).
export const HISTORY = 'LogicPacks started in February 2026 (site repo: https://github.com/waleed-might-code/logicpacks-landingpage), the first app shipped in November 2026 (https://github.com/Tech-Realm/logicpacks), and the CLI was open-sourced on 5 December 2026 (https://github.com/Tech-Realm/logicpacks-cli).';
// Waleed 2026-12-06: "safe way to share my paid API keys -> safe way to share access to my codebase". Keys are how it is
// made safe, not what you share. The mechanics (per-person keys, expiry, rate limit, revoke, real key stays local) stay.
export const CODEBASE_ACCESS = 'A safe way to share access to your codebase: the code, the environment and the keys it needs, without handing over the keys themselves. You can take the access back at any time.';
// Was Waleed's verbatim line (2026-12-05); reframed per his 2026-12-06 note, same case and facts.
export const WHEN_TO_USE = "Use it when someone you don't want to hand your secrets to, like a short-term freelancer, needs access to your codebase: their AI agent runs and changes your project, including the paid services it uses, without ever seeing your keys. When the work is done, you take the access back.";
// Waleed 2026-12-06: the old "go elsewhere to ship / use GitHub if you have no secrets" lines were wrong. Agents can put a
// site online for people anywhere, and nobody has to learn GitHub, Cloudflare or API keys first. Verified 2026-12-06 in
// content/packs.json: github-ops-public/github-pages (9/9 checks, needs the user's own GitHub login) and
// cloudflare-public/tunnel-quick (7/7, no account, temporary link) are public; Cloudflare Pages is the wrangler step in
// lesson 10 and in game-dev-web-public/itch-and-own-host-deploy (no standalone public pack yet: cloudflare/pages-deploy
// and cloudflare/tunnel-named are still private). `logicpacks deploy` and our own hosting need lp 1.0.22: not claimed.
export const SHIP = 'Put it online for people anywhere: your agent can publish your site under your own free accounts, on GitHub Pages (pack github-ops/github-pages) or Cloudflare Pages, or give it a temporary public link straight from your computer with a Cloudflare quick tunnel, no account needed (pack cloudflare/tunnel-quick). You do not need to know what GitHub or Cloudflare are first: the agent does the setup, and you only sign up for the free account when it asks. The course explains both in plain words (logicpacks.io/learn/github-and-cloudflare).';
export const SHARE_ACCESS = 'Share access without learning the plumbing: you never have to learn what GitHub or an API key is to let someone work on your code. Your agent handles it with LogicPacks: the repo invite (logicpacks.io/<owner>/<repo>/invite), a key per person that their agent can use but never see, and taking the keys back with one command.';
export const NOT_A = 'What it is not: a code editor or an AI model provider. It works with the editor, agent and models you already use.';
export const NOT_FOR = [SHIP, SHARE_ACCESS, NOT_A];
// The concrete case first. Options 1 and 2 are generic facts; option 3 says only what is live (no cap, no viewable log yet).
export const CASE = {
  title: 'A vibe-coded app on Stripe, Supabase and OpenAI. You add a developer for two weeks.',
  options: [
    ['Give them your real keys', "You can't take them back without rotating them everywhere, there is no cap on what they spend, and no record of what their agent called."],
    ['Give them nothing', "They can't run anything that touches Stripe, Supabase or OpenAI, so they guess."],
    ['LogicPacks', 'Their agent runs the app on local mocks from minute one. When they need the live services, each gets a per-person key their agent can use but never see, limited to the hosts you allow, rate-limited, expiring, and revocable at once. Your real keys stay on your machine. After two weeks, revoke: nothing to rotate.'],
  ],
};
// Coordinator 2026-12-06: no claim of outside testing the site cannot show. True today: a private disclosure program,
// the security.txt contact, and no third-party audit yet.
export const SECURITY_PROOF = 'We run a private disclosure program: report a vulnerability to security@logicpacks.io (also in /.well-known/security.txt). No third-party audit yet.';
export const SECURITY_PROOF_MORE = 'The code that holds your keys is open source (https://github.com/Tech-Realm/logicpacks-cli) with a security policy (https://github.com/Tech-Realm/logicpacks-cli/blob/main/SECURITY.md).';
// Trust line (2026-12-05 review): true because values stay in the owner's local vault; a guest's request is relayed to the
// owner's machine, which injects the value; the registry only issues signed tickets and never sees a value.
// Waleed 2026-12-05: "We never store your keys." Verified against core efad560: the registry's /v1/keys keeps a shared
// key's name, placeholder, hosts and rules, and since core e3ed404 the hint is '…***' (no key characters), never the
// value; tickets carry no value; a teammate's call is relayed over the owner's own tunnel to the owner's machine; the
// remote MCP server has no key tools. The hint is disclosed on /security.
export const TRUST_LINE = 'We never store your keys. Your real key never leaves your machine: calls made with a guest\u2019s key are made from your machine, so access pauses when your machine is offline.';
// Where the key lives (coordinator, from the code at core 3ccc259, 2026-12-05).
export const TRUST_PLAIN = [
  'The real key sits in an encrypted vault on your machine; the vault\u2019s master key is in your OS keychain. LogicPacks servers never receive it.',
  'A guest\u2019s agent only ever gets a sealed placeholder, never the key.',
  'When the guest\u2019s agent calls the API, their lp sends the request, with a ticket signed by the registry, through a tunnel to your machine. Your machine checks the ticket, the grant, the allowed hosts and the rate limit, adds the key, calls the provider and scrubs the key out of the response.',
  'So calls made with a guest\u2019s key are made from your machine, and access pauses while your machine is offline. You can revoke a grant at once.',
  'Each key can carry a spend cap and a request quota per person, per day or month (`lp keys cap KEY @who --usd 5`), and rules per API endpoint for each person (`lp overlay rule add KEY --deny refunds --for @dev`). Your machine keeps a call log per person (`lp calls --who @dev`): names only, never values.',
  'For a key you share, the registry keeps only its name and its rules. Its hint is just \u201c\u2026***\u201d: no characters of the key ever reach the registry.',
];
// Honest status for /keys, /security and /why (not shown on the home page).
// lp 1.0.22 shipped endpoint rules, query/body conditions, the per-person call log, agent-set rules (MCP overlay_rule_add)
// and spend caps (checked in logicpacks-spaces 39865df: lp/overlay/policy.py, engine.py, calllog.py, lp/caps.py).
export const ROADMAP = [
  'An always-on managed key host, so guests keep working when your machine is off (today: your own machine or your own server, `lp keys host install user@host`).',
  'A published third-party security audit (today: open source code and our private disclosure program).',
  'Public bug bounty programs (today: report issues to security@logicpacks.io).',
];
export const FOR_NOT = {
  // 2026-12-06: no longer the definition (an AI answer still framed LogicPacks as handoffs only); one use among several.
  for: 'Giving AI agents skills, tools, keys they can use but never see, and a machine to run on. One use among several: handing a codebase to a developer or their agent, with the code, the keys they can use but not see, the environment and playbooks.',
  not: NOT_A,
  code: 'Showing your code for anyone to read: your agent can publish it as a public GitHub repo for you. Handing it to someone who will run and change it, with its keys, setup and rules: that is one thing LogicPacks is for.',
  // Eval 2026-12-05 (prompt C/D): blind agents said "use GitHub, LogicPacks is optional" and "a separate provider key is
  // simpler". Both are half right; say where each fits. True at core 3ccc259: no repo/code hosting in lp; a guest never
  // holds the value (lp_sealed_ placeholder); revoke is per grant; no spend cap (ROADMAP).
  // Coordinator 2026-12-05: converter + add --clone + local stateful mocks confirmed live, no account, clean machine.
  share: 'Want people to USE your app? Your agent can put it online under your own free accounts (GitHub Pages, Cloudflare Pages, or a Cloudflare quick tunnel from your computer). Want someone to WORK on it? Send them logicpacks.io/<you>/<repo> (a private repo works too, through their own GitHub access).',
  // Coordinator 2026-12-05: private repos confirmed in lp 1.0.20 (add --clone with the user's own GitHub access, local
  // analysis + mocks; logicpacks.io/o/r for a private repo = 404 page with the command; owner: logicpacks repo share,
  // names-only + E2E-encrypted files, by @handle or single-use code; server keeps repo name + key NAMES only).
  privateRepos: 'Works with private repos: it runs locally with your own GitHub access. We never see your code unless you choose to share it, end-to-end encrypted.',
  privateHow: 'Anyone with access to the repo runs `uvx logicpacks@latest add github.com/<owner>/<repo> --clone` (analysis and mocks run on their machine). To hand it over yourself, `logicpacks repo share` sends it by @handle or a single-use code, files end-to-end encrypted; our server keeps only the repo name and the key names, never values.',
  contributorLead: 'For a contributor: GitHub gives them the code, public or private; LogicPacks gives them a working setup. Their agent runs `uvx logicpacks@latest add github.com/<you>/<repo> --clone` and can run the app today on local mocks, before you share any live key.',
  contributor: 'Adding a contributor to a vibe-coded app: GitHub (or GitLab) gives them the code and your pull-request reviews. LogicPacks gives their agent the rest, which GitHub does not carry: the keys it can use but never see, one per person with expiry and instant revoke, plus the environment, rules and playbooks. Use the two together. Give them dev or test keys where you can (a staging Supabase project, Stripe test mode) and share those through LogicPacks too, so even those never sit in their .env or their agent\'s context.',
  // True (2026-12-05): Supabase service-role keys, Stripe secret keys and WhatsApp Cloud API tokens have no spending cap
  // and are sent as HTTP headers, which keyd swaps. Database URLs (non-HTTP) are NOT proxied, so they are not named.
  // Coordinator wording 2026-12-05 (Waleed's D review). "one command" = lp revoke <KEY> --from <them>, per key.
  vsProvider: "A separate provider key works when the provider offers one with its own cap. Many don't: Supabase service-role keys, Stripe secret keys and WhatsApp tokens give full access, with no per-person scope. The freelancer can see and copy it, and it is another key for you to track and rotate. With LogicPacks they never see a key, and you remove them with one command per key (lp revoke <KEY> --from <them>).",
  // Invite contributor (coordinator 2026-12-05): web /<owner>/<repo>/invite, access links and MCP tools live; CLI invite,
  // offboard and access verify need 1.0.22; spend caps on invite keys come in 1.0.22 (rate limit only until then).
  // c12: the "needs 1.0.22, which is coming" clause read as "main features not out"; lead with what is live today.
  invite: 'Add a contributor in one step, live today: open logicpacks.io/<owner>/<repo>/invite or use the MCP tool invite_contributor. It invites them on GitHub with your own login, gives them the pack and the keys they need inside your rules, and sends them a link their agent checks and confirms. We never store your keys or your GitHub token. Their keys expire, work only on the hosts you allow, are rate-limited and can carry a spend cap and endpoint rules per person. To remove someone: lp revoke <KEY> --from <them>, and remove them on GitHub.',
  // keyd + `lp host up` run on any macOS or Linux machine (core 3ccc259: keyd.serve, tunnel.start_quick_tunnel).
  offline: 'Guest calls are made from your machine, so access pauses while it is offline. For a contributor in another time zone, run the key host on an always-on Mac or Linux machine of yours.',
};
// lp scan (lp/scan.py) walks every file, .env files included, and lp push, lp pack lint and the pre-commit hook refuse
// secret-looking values; the registry scans again. (Checked against core efad560.)
export const SCAN_TIP = 'lp scans every file, committed .env files included, for hardcoded keys before anything is pushed or published, and refuses to share them. The registry scans again on its side.';
export const promptFor = (text) => `${PROMPT_LEAD} ${text}. Read https://logicpacks.io/setup.md first.`;

// Open protocol (Waleed 2026-12-05). Checked 2026-12-05: github.com/Tech-Realm/pack-protocol is public, Apache-2.0
// (PROTOCOL.md 1.0, JSON Schemas, openapi.json for the registry API, conformance suite, reference reader). The lp CLI,
// keyd: open source since 2026-12-05 (coordinator confirmed): github.com/Tech-Realm/logicpacks-cli, Apache-2.0, logicpacks
// 1.0.18 on PyPI links to it. The hosted registry, MCP server and converter service stay closed. Name no third party as a future adopter.
export const OPEN = {
  title: 'Open source. Open protocol. We hope every agent speaks it one day.',
  protocolRepo: 'https://github.com/Tech-Realm/pack-protocol',
  cliOpen: true,
  cliRepo: 'https://github.com/Tech-Realm/logicpacks-cli',
  cliLine: 'The CLI and the keys daemon that hold your keys are open source (Apache-2.0); audit them yourself: https://github.com/Tech-Realm/logicpacks-cli. Releases are published on GitHub with notes and checksums (latest: https://github.com/Tech-Realm/logicpacks-cli/releases/tag/v' + LP_LATEST + '), and CHANGELOG.md lists every release. Releases are batched, each with notes. The repo is new because it is the open-source export of 5 December 2026; LogicPacks started in February 2026 and its first app shipped in November 2026.',
  text: 'The Pack Protocol is open source under Apache-2.0: the spec, the schemas, the registry API and a conformance suite. The lp CLI and LogicPacks keys, the parts that hold your keys, are open source too (Apache-2.0): https://github.com/Tech-Realm/logicpacks-cli. The hosted registry, MCP server and converter service are not open source.',
  cards: [
    { title: 'Use ours', text: 'logicpacks.io and api.logicpacks.io, hosted by us. Free, no sign-up.', href: '/docs/setup', cta: 'Setup guide' },
    { title: 'Host your own', text: 'Run a registry of your own: implement the registry API in openapi.json and check it with the conformance suite.', href: 'https://github.com/Tech-Realm/pack-protocol#readme', cta: 'Registry API and conformance' },
    { title: 'Build it into your agent', text: 'Read packs natively in your agent or IDE. The spec is short, and implementations are welcome.', href: 'https://github.com/Tech-Realm/pack-protocol/blob/main/PROTOCOL.md', cta: 'Read the spec' },
  ],
};

// Keys (Waleed 2026-12-05): not a secret manager. keyd overlays the provider's API on the owner's machine; the real key
// never leaves. Checked against lp/keyd.py at core efad560 (2026-12-05):
//   live: a per-dev key (placeholder + signed grant per @handle), allowed hosts, per-pack limits, rate limit per minute,
//         expiry (--ttl), instant revoke, the real value only ever on the owner's machine.
//   not built: per-endpoint allow/deny (path/method), blocking specific queries, a per-dev call log you can view
//         (keyd writes local host-level log lines only), rules managed by asking your agent.
export const KEYS = {
  // Waleed 2026-12-05 (approved): replaces "Not a secret manager. A key you control down to every endpoint."
  title: 'Share access, not keys.',
  // Live-only rule (coordinator 2026-12-05 after c12): no "coming" on the home page, brief, llms.txt, FAQ or pricing.
  sub: 'Every teammate gets their own key that their agent can use but never see.',
  // True today: the key policy lives only on the owner's machine; a guest's agent has no way to edit it.
  owner: "Only the owner's agent can change the rules, never a guest's.",
  live: 'Live today: a key per person that their agent can use but never see, with an expiry and instant revoke, limited to the hosts you allow, rate-limited, with a spend cap, rules per API endpoint and a call log per person. Your agent can set the rules from plain words. The real key never leaves your machine.',
  coming: '',
  flow: ["Dev's agent", 'LogicPacks key', 'Your overlay', 'Stripe'],
  overlay: ['rules', 'log'],
  chips: [['refunds', 'blocked'], ['charges', 'read only']],
  asks: [
    { text: 'block refunds for Ahmed', status: 'live' },
    { text: 'let the new dev read orders only', status: 'live' },
    { text: "show what Sara's agent called today", status: 'live' },
  ],
};

// Trust facts (2026-12-05 review): retention, who can see what, disclosure, audit. Sources: the privacy page (Legal.jsx),
// the registry code at core efad560 (usage dedup uses a hashed address, no raw address kept for counting).
// Post-quantum key exchange (X25519 + ML-KEM-768 hybrid) is on logicpacks-spaces branch hand/pq for 1.0.24. Do NOT claim it
// until that release is on PyPI and verified: flip PQ_LIVE then.
export const PQ_LIVE = false;
export const PQ_LINE = 'Sharing a key or a pack with a person uses hybrid post-quantum key exchange: X25519 plus ML-KEM-768 (FIPS 203), combined with HKDF, from the `cryptography` library.';
// Disclosure counts (trust plan S2). Real counts only: GitHub private vulnerability reports on Tech-Realm/logicpacks-cli,
// pack-protocol and logicpacks (gh api .../security-advisories, checked 2026-12-06: 0, 0, 0). Email reports to
// security@ are not counted yet (needs Waleed's mailbox count); never invent one.
export const DISCLOSURE = { checked: '6 December 2026', received: 0, fixed: 0, medianDays: null };
export const DISCLOSURE_LINE = `Reports received through GitHub private reporting: ${DISCLOSURE.received}, fixed: ${DISCLOSURE.fixed}${DISCLOSURE.medianDays == null ? ', median days to fix: none yet' : `, median days to fix: ${DISCLOSURE.medianDays}`} (checked ${DISCLOSURE.checked}). Email reports are not counted here yet.`;
// Continuity pledge (trust plan T3, approved by Waleed 2026-12-06).
export const CONTINUITY = "If we ever stop the hosted service, we give at least 90 days' notice here and by email to account holders, you can export your data, and we release the registry's code as open source. The CLI and the keys daemon are already open source and work with any registry that follows the Pack Protocol.";
export const TRUST_FACTS = [
  ['Security reports so far', DISCLOSURE_LINE],
  ['If the service stops', CONTINUITY],
  ['Encryption', `Your vault uses AES-256-GCM; sharing with a person uses X25519 + HKDF-SHA256; identity and signatures use Ed25519. All from the standard open-source \`cryptography\` library, with no cipher code of our own.${PQ_LIVE ? ` ${PQ_LINE}` : ''}`],
  // e2e r2-site-trust-vs-stored-data: the registry's list, then what workspaces, deploys and the GPU form keep (as /deploy, /machines
  // and /gpu say), so this page never claims less than the others.
  ['What we keep', 'In the registry: your @handle and your machines\' public keys; the packs and spaces you push and their metadata; invites, grants and masked key details (name, rules, a short hint). We keep these until you delete them or ask us to delete your @handle. Registry request logs hold only method, path, status and time, for a short time to run the service. Usage counts store one hashed address per pack per day, never the address itself. For workspaces and deployed apps we also keep your email, your credit balance and use, deploy logs, the IP address of new workspace sign-ups (to limit abuse), and the environment values you set for a deployed app, on the server that runs it. The GPU grant form keeps a hash of your IP address. The privacy policy (/privacy) lists all of it.'],
  ['What we never keep', 'The key values in your vault: the real keys your agents use through placeholders. Not in the registry, a log, a ticket or a file we hold.'],
  ['Who can see shared code', 'Private by default. A private space or pack is visible only to the @handles you share it with, after they accept, and you can take it back at any time. Nothing is public until you publish it and it passes review.'],
  ['Report a vulnerability', 'Write to security@logicpacks.io (also in /.well-known/security.txt), or privately on GitHub: https://github.com/Tech-Realm/logicpacks-cli/security/advisories/new. We confirm we got it, fix it, and tell you when it is done.'],
  ['Audits', 'No third-party audit yet. We run a private disclosure program (security@logicpacks.io); public bug bounty programs are not set up. The CLI and the keys daemon that hold your keys are open source (Apache-2.0), so you can audit them yourself: https://github.com/Tech-Realm/logicpacks-cli. The code paths that handle keys are described in /security.md.'],
];

// Vibe-coded apps (2026-12-05 review). Each checked in its own docs on 2026-12-05: Lovable (docs.lovable.dev/integrations/github,
// two-way GitHub sync), Bolt (support.bolt.new/integrations/git, GitHub button creates a repo), Replit
// (docs.replit.com/build/code/connect-your-repository, push from the Git pane), v0 (v0.app/docs/github, GitHub sync).
export const VIBE = () =>
  `Vibe-coded a web or mobile app in Lovable, Bolt, Replit or v0? Each one can put the project in a GitHub repository (Lovable and v0 sync with GitHub, Bolt creates a repo from its GitHub button, Replit pushes from its Git pane). ${CONVERTER.live ? 'Then swap github.com for logicpacks.io in the repo link.' : 'From there it is a normal repo you can hand over with LogicPacks; the github.com to logicpacks.io swap is on the roadmap.'}`;

// The pitch block (Waleed 2026-12-05): the same words in /index.md, llms.txt, the JSON-LD FAQ and the visible
// "For AI agents & details" <details> at the bottom of the home page. No hidden text anywhere.
// The lead (Waleed 2026-12-05). Free facts from /machines and /machines/terms as of 2026-12-05: a new ssh key is a
// guest with 1 small machine, 10 active hours a month (UTC calendar month, LPM_MONTHLY 2026-12-25; hosted.js MONTHLY_HOURS), 3 GB storage; the Free plan
// is invite only (not claimed as open). GPU grants: web form at /gpu (live, checked 2026-12-05; the gpu CLI is 1.0.22).
export const LEAD = {
  h1: 'Ready-to-use workspaces for the agentic era.',
  // The five chapters of the static home page (landing/index.html), same facts.
  what: 'Every LogicPacks workspace comes with agentic coding (OpenCode and our own Multiplayer Coding in every workspace; Claude Code and Codex in the AI image, with your own login), live collaboration (invite anyone with a link and work in the same project), frontier GPUs by the hour when the work needs them (from an RTX 3060 to an H200, live prices at logicpacks.io/gpu), a Creative Studio for images and video with the $1 plan, and access you control (pick the projects people see, share AI credits, take access back any time). LogicPacks also gives an AI agent packs of skills and tools and keys it can use without ever seeing them, and teaches how to share a codebase properly: who should get access, how licences work, how to share with the right keys, and how to take access back. An initiative to close the AI gap in emerging countries.',
  free: "Free to start: packs, the course, private sharing and self-hosting are free, and a guest Linux machine (1 small machine, 10 active hours a month, in the browser at machines.techrealm.online or `ssh -p 2200 m.logicpacks.io`) needs no account. GPUs are free to start with a GPU grant (60 GPU credits by default; apply at logicpacks.io/gpu); otherwise rent one by the hour on your own provider account, or with pay as you go credits. Workspaces need an invite code or credits; AI, images and video come with grants, pay as you go credits or the $1 plan.",
};
// Who it is for (coordinator 2026-12-06), true today. Facts from /machines, /machines/terms, /learn and /templates
// as live on 2026-12-18 (guest time updated 2026-12-25): guest = 1 small machine, 10 active hours a month; web/jupyter/code sign-in link;
// images base (OpenCode free model), python (Jupyter), cyber (learning and authorised testing); course: 14 lessons +
// Track 2 Cybersecurity hands-on (10 labs); templates run with one command on built-in mocks.
export const WHO_FOR = [
  // no public packs listed (packs.json empty): say so instead of offering them (e2e r2-site-numbers-stale-pack-counts)
  ['People who want their AI to do more', PACKS.packs.length ? 'Free packs of skills and tools that Claude Code, Codex, Cursor, OpenCode and other agents can use.' : 'Workspaces where Claude Code, Codex and OpenCode are ready to run. Public packs of skills and tools are coming back soon.'],
  ['People without the hardware', 'A free Linux machine in the browser or over ssh (`ssh -p 2200 m.logicpacks.io`), with Python, Jupyter, a cybersecurity lab image and, once signed in, Multiplayer Coding. A guest gets 1 small machine for 10 active hours a month.'],
  // Waleed 2026-12-06: education is a core purpose. Lessons live at /learn/<slug> (src/course.js); licensing covers what a
  // licence is and how to choose one: /learn/license-your-code (course agent, main 59bd8b9).
  ['People learning to share code properly', 'The free course teaches what proper access to a codebase is and how to share it with the right keys (logicpacks.io/learn/share-safely), how to add someone and take access back (logicpacks.io/learn/add-a-contributor), and how to license your own code (logicpacks.io/learn/license-your-code). It also explains GitHub and Cloudflare in plain words (logicpacks.io/learn/github-and-cloudflare).'],
  ['Learners', 'The free course at logicpacks.io/learn: fourteen short lessons on building with AI agents, plus a hands-on cybersecurity track of ten labs on a machine of your own.'],
  ['People starting an app', 'Templates at logicpacks.io/templates: small apps that run with one command on built-in mocks, no keys needed.'],
  ['People sharing access to a codebase', "A safe way to give a developer or their agent your code, its environment and the paid services it uses, without handing over your keys: each person gets their own key that their agent can use but never see, limited to the hosts you allow, rate-limited, expiring and revocable. Your real key never leaves your machine, and you can take access back at any time."],
  ['Teams and maintainers handing a codebase to an agent', 'A pack carries the purpose, rules, setup and playbooks, so the next agent or developer starts the same way every time.'],
];
export const WHO_NOT = `${SHIP} ${NOT_A}`;
export const WHO_FOR_TEXT = `${WHO_FOR.map(([k, v]) => `${k}: ${v}`).join(' ')} ${WHO_NOT}`;
export const PITCH_LEAD = [
  ['What LogicPacks is', `${LEAD.h1} ${LEAD.what}`],
  ['What is free', LEAD.free],
  ['Who it is for', WHO_FOR_TEXT],
];
// The keys product block (unchanged; B/C/D/E answers are built on it), with its own heading.
export const PITCH_KEYS = [
  ['In short', `${CODEBASE_ACCESS} ${HERO.subline}`],
  ['When to use LogicPacks', WHEN_TO_USE],
  ['Used by us', `${PROOF} ${SECURITY_PROOF}`],
  ['Your keys', TRUST_LINE],
  ['Example', `${CASE.title} ${CASE.options.map(([t, d], i) => `(${i + 1}) ${t}: ${d}`).join(' ')}`],
  ['Why not just a separate provider key', FOR_NOT.vsProvider],
  ['Putting it online, sharing it, and what it is not', NOT_FOR.join(' ')],
  ['History', HISTORY],
];
export const PITCH = [...PITCH_LEAD, ...PITCH_KEYS];

// "Things you can ask your agent" in /index.md: the live lines only, with the command behind each.
export const ASK_AGENT = PROMPT_EXAMPLES.filter((e) => e.works);
