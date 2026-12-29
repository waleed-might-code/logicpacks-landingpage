// LogicPacks Spaces 1.0: what the site says about the release, in one place.
// Truth rule: a part is only described as live once it is shipped by the core build
// AND verified from this site's own URLs (install from /lp.sh, add a dummy key,
// `lp run` against an echo endpoint, `lp spaces search`). Until then every page,
// md twin and llms.txt label it COMING. Flip a flag here and everything follows.
import spacesData from '../content/spaces.json';
import { PACKS } from './packsData';

export const RELEASE_NAME = 'Spaces 1.0';
export const COMING = 'Coming in this release';

// STAGED: the full product on the preview branch (every part written as current, the "1,000+ verified packs"
// headline), so Waleed can review it before it is true. Production (main) shows only REAL_LIVE parts, and a part
// that is not live is not mentioned at all. Set at build time by vite.config.js (__STAGED__).
// eslint-disable-next-line no-undef
export const STAGED = typeof __STAGED__ !== 'undefined' && __STAGED__ === true;

export const REAL_LIVE = {
  macApp: true, // verified 2026-12-04: cask tech-realm/tap/logicpacks (public, homepage logicpacks.io) -> downloads.logicpacks.io/app/LogicPacks-2.0.3.dmg, SHA-256 matches the cask, notarized Developer ID (spctl accepted)
  teamHandover: false, // agent-tooling/team-handover pack (repo invites via gh, per-person key usage, team progress): draft L0 spec only on 2026-12-04, not published; flip when it is pushed public and I verify it
  repoPacks: false, // lp repo packs (init --repo, up, repo check, guard, Action): built on hand/repo, flip when released + verified on prod
  superSkills: false, // packs exported as standard Agent Skills (core 1.0.10); not on prod until it ships and I verify it
  machinesCli: true, // lp 1.0.22 on PyPI, verified by the release agent 2026-12-06. logicpacks machine up / MCP machine_* tools (hand/machines): flip when lp 1.0.22 is on PyPI and verified; the ssh front door itself is live (verified 2026-12-05)
  cli: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): install via lp.sh on macOS, lp doctor, push, pack use/check
  keys: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): dummy key, lp run: child sees lp_sealed_, allowed host gets value, other host gets placeholder, responses scrubbed, key kill
  registry: true, // api.logicpacks.io: verified 2026-12-04 (GET /, /v1/stats, /v1/spaces answer with the documented shape)
  publicSpaces: false, // public-approved spaces listed in the registry
  sharing: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): key shared to a 2nd handle over a quick tunnel; value never on the grantee machine
  revoke: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): lp revoke --from: immediate, upstream gets nothing
  windows: true, // lp 1.0.23 on PyPI; Windows smoke passed on the released version (release agent, 2026-12-06)
  startWindows: true, // verified 2026-12-05 on GitHub windows-latest (private CI mirror Tech-Realm/logicpacks-cli-ci run 47525055365): install.ps1 via iex in PowerShell 5.1, start flow with OpenCode free model ran the app on mocks, PowerShell 7 rerun idempotent
  start: true, // verified 2026-12-05: /install with a repo arg on a clean macOS home and a clean Ubuntu 24.04 container: OpenCode free model ran the app on mocks
  spaces122: true, // lp 1.0.22 on PyPI, verified by the release agent 2026-12-06. lp 1.0.22 space commands (space new/members/role/leave/remove, offboard, key give): passed on prod from the hand/starter CLI 2026-12-05; flip after 1.0.22 is on PyPI and re-checked
  // The registry checklist on /learn (Waleed's positioning, 2026-12-03).
  discovery: false, // open-source discovery: indexes MCP servers, Apify actors, Trigger.dev jobs, ...
  outcomeSearch: false, // natural-language search by outcome
  measured: false, // reliability and execution cost measured per pack
  sandboxes: false, // on-demand sandboxes to run packs
  verification: false, // independent outcome verification (3 of 3 in a sandbox)
  access: true, // verified 2026-12-04: lp mcp from a fresh logicpacks.io install; Claude Code shows Connected; 12 tools over stdio
  handles: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): lp login --handle, share/invites/accept/reject/unshare
  profiles: true, // verified 2026-12-05 on prod: tests/acceptance/identity.py --site https://logicpacks.io test 3 PASS (throwaway lpqa_id_* handles, deleted): /@handle HTML, markdown twin, .json, 404 for unknown, 301 after rename
  trustListing: false, // only packs tested by LogicPacks in our sandbox + approved by a TechRealm reviewer are listed ("Verified by LogicPacks")
  signedPacks: false, // every pack and release signed; CLI refuses tampered or unsigned (today: installer checks the release SHA-256 only)
  permissions: false, // permissions manifest (network, files, keys) enforced + agent asks before the first run
  setupSigned: false, // setup.md signed and versioned in the public pack-protocol repo
  chatRunner: false, // works in chat apps (Claude.ai, ChatGPT) through the paired runner
  autoUse: true, // verified 2026-12-04 on lp 1.0.9 (fresh HOME): skill sync installs the built-in `logicpacks` skill into ~/.claude/skills and ~/.agents/skills (read preferences, search notes, find a pack before improvising, ask before a first run)
  openSourceCli: true, // the lp CLI and keyd published as open source
  preferences: true, // verified 2026-12-04 on lp 1.0.9 (fresh HOME, throwaway handle deleted): me init/learn (proposed until the user confirms; agents refused), skill draft; MCP get_preferences, learn_preference, propose_skill in the zipapp
  review: false, // lp review: human review step (until it ships, say "verified", never "human-verified")
  compute: true, // verified 2026-12-04: lp 1.0.4 from logicpacks.io/lp.sh; machine images lists 7 from the zipapp; machine up plans and stops cleanly without a provider key; GPU/own-server runs verified by core (docs/machines.md). DaVinci + training stay coming (COMPUTE.images)
};
// Held back even in the staged preview: parts that must not show anywhere yet (not just "not shipped").
const HELD = new Set([]);
export const LIVE = STAGED ? Object.fromEntries(Object.keys(REAL_LIVE).map((k) => [k, HELD.has(k) ? REAL_LIVE[k] : true])) : REAL_LIVE;

// "No onboarding": what a user does NOT need. Each line must stay true (checked 2026-12-04 against lp 1.0.4).
export const NO_ONBOARDING = [
  ['No registration', 'Finding and running public packs needs no account. An @handle is only for pushing, sharing or reviewing.'],
  ['No LogicPacks API key', 'The registry is public to read.'],
  ['No credits, no subscription', 'Nothing to top up. Third-party APIs run on your own keys; compute runs on your own machines, rented GPUs optional.'],
  ['No separate app', 'Your agent installs the small lp CLI itself and works in the chat you already use. You install nothing by hand.'],
];

// "Where others fit": `own` is a VERBATIM quote from each official home page (title/description), checked 2026-12-04.
export const OTHERS_FIT = {
  checked: '2026-12-04',
  rows: [
    { name: 'Skills.sh', fit: 'Skills', own: 'The Agent Skills Directory', src: 'https://skills.sh' },
    { name: 'GitHub', fit: 'Code', own: 'AI-powered developer platform', src: 'https://github.com' },
    { name: 'Hugging Face', fit: 'Models and datasets', own: 'The AI community building the future.', src: 'https://huggingface.co' },
    { name: 'Smithery', fit: 'Tool discovery', own: 'Discover MCP servers that connect agents to thousands of tools and services.', src: 'https://smithery.ai' },
    { name: 'Composio', fit: 'Integrations', own: 'Put the AI you already use to work across 2,000+ apps.', src: 'https://composio.dev' },
    { name: 'E2B', fit: 'Sandboxes', own: 'An isolated machine for every AI agent', src: 'https://e2b.dev' },
  ],
};

// What a pack bundles, and how it relates to skills and MCP. Neutral cells: skills and MCP servers
// can carry scripts and assets too. LogicPacks GPU/isolation = yes only because logicpacks machine exists.
export const PACK_DEFINITION = [
  'A skill gives your agent know-how.',
  'MCP gives it tools.',
  'Compute gives it somewhere to work.',
  'A pack gives it everything needed to finish an outcome.',
];
export const PACK_BUNDLE = ['Knowledge', 'Code', 'Files', 'References', 'Tools', 'Compute', 'Environment', 'Verification'];
export const SKILL_MCP_PACK = [
  ['Instructions', '✓', 'Tool descriptions', '✓'],
  ['Domain knowledge', '✓', 'Tool-dependent', '✓'],
  ['References', 'Optional', 'Tool-dependent', '✓'],
  ['Code', 'Optional (scripts)', 'Runs on the server', '✓'],
  ['Project files and assets', 'Optional', 'Tool-dependent', '✓'],
  ['Tool access', 'Depends on host', '✓', '✓ (lp, MCP, your keys)'],
  ['Compute', 'Depends on host', 'Depends on host', '✓ (your machine or logicpacks machine)'],
  ['GPU', 'Depends on host', 'Tool-dependent', '✓ (logicpacks machine)'],
  ['Isolated runs', 'Depends on host', 'Tool-dependent', '✓ (logicpacks machine)'],
  ['Defined outcome', 'Optional', 'Tool-dependent', '✓ (spec goal)'],
  ['Outcome verification', 'Optional', 'Tool-dependent', '✓ (checks, L1 to L2)'],
  ['Human verification', 'Optional', 'Tool-dependent', 'L3 only with a signed approval'],
  ['Knows your preferences', 'No', 'No', '✓ (your ledger)', 'preferences'],
];
// "Your agent, your way": packs say what to do; your ledger says how YOU want it done.
export const YOUR_WAY = {
  line: 'None of these platforms teaches an agent your preferences.',
  packs: 'Packs: what to do. Verified steps, code and checks for one outcome.',
  ledger: 'Your ledger: how YOU want it done. How you work, your technical level, your style, your spending preferences, your approval rules.',
  how: 'Every agent reads your preferences first, and can propose what it learns; nothing is added until you confirm. Confirmed preferences can become skills for Claude Code, Codex and OpenCode.',
  privacy: 'Private by default. Share it selectively with your team.',
  cmd: 'logicpacks me',
};
// Worked example. The pack column is our splat-capture-to-web-viewer pack (checks passed 3/3 on 2026-12-04,
// one video; in our spaces, not yet in the public registry).
export const EXAMPLE = {
  task: 'reconstruct a 3D scene from video',
  parts: [
    ['A skill', 'How to shoot and which steps to run'],
    ['An MCP server', 'A tool to call, if one exists for the step'],
    ['GitHub', 'COLMAP, GLOMAP, gsplat and a web viewer, each to install and wire up'],
    ['A sandbox', 'A machine, which you still have to set up'],
    ['Hugging Face', 'Models and sample datasets'],
  ],
  pack: {
    name: 'splat-capture-to-web-viewer',
    has: 'Frame extraction, pose solving and training scripts, three routes (your Mac, your own server, a rented GPU), a web viewer, and checks: frames extracted, scripts parse, viewer loads headless.',
    note: 'Ours, checks passed on 2026-12-04 for a single video; not in the public registry yet.',
  },
};

// Pack Protocol 1.0. The spec repo is linked only once it exists (null until then).
export const PROTOCOL = { version: '1.0', repo: 'https://github.com/Tech-Realm/pack-protocol', license: 'Apache-2.0', verbs: ['Discover', 'Execute', 'Create', 'Share', 'Verify'] };

// Pack Mode over MCP: one line per client. Each is live only once the core build verifies that client
// (lp 1.0.5: remote connector verified 2026-12-04: OAuth metadata + 401 challenge; local Claude Code/Codex/OpenCode end to end). Works with any MCP client; no partnership implied.
// status: live (verified end to end) | supported (config verified, no full model run) | beta | coming.
export const MCP_CLIENTS = [
  { id: 'claude-code', name: 'Claude Code', add: 'logicpacks mcp install claude --apply', status: 'live' },
  { id: 'codex', name: 'Codex', add: 'logicpacks mcp install codex --apply', status: 'live' },
  { id: 'opencode', name: 'OpenCode', add: 'logicpacks mcp install opencode --apply', status: 'live' },
  { id: 'cursor', name: 'Cursor', add: 'logicpacks mcp install cursor --apply', status: 'supported' },
  { id: 'gemini', name: 'Gemini CLI', add: 'logicpacks mcp install gemini --apply', status: 'supported' },
  { id: 'remote', name: 'Remote connector (any MCP client; no account for public tools)', add: 'https://mcp.logicpacks.io/mcp', status: 'live', note: 'Find, inspect and share packs; running stays local.' },
  { id: 'apps', name: 'Claude.ai and ChatGPT', add: 'add https://mcp.logicpacks.io/mcp as a custom connector', status: 'beta' },
];
export const MCP_STATUS = { live: 'Live', supported: 'Supported', beta: 'Beta', coming: 'Coming in this release' };

// "No registry combines all of these at scale." Each item is live or coming per LIVE.
export const REGISTRY_CHECKLIST = [
  ['discovery', 'Open-source discovery'],
  ['outcomeSearch', 'Search by outcome, in plain language'],
  ['cli', 'Tested, executable workflows'],
  ['measured', 'Measured reliability and execution cost'],
  ['sandboxes', 'On-demand sandboxes'],
  ['verification', 'Independent outcome verification'],
  ['access', 'MCP, API and CLI access for any agent'],
];

// Compute (logicpacks machine). Facts: logicpacks-spaces/docs/machines.md. An image marked ready shows live once
// LIVE.compute is on; DaVinci Resolve and training stay coming until core finishes them.
export const COMPUTE = {
  targets: ['your own computer', 'your own machines over ssh', 'Android emulators', 'a rented spot GPU if you opt in'],
  images: [
    { name: 'Chrome', ready: true },
    { name: 'Dev box', ready: true },
    { name: 'Media tools and Whisper', ready: true },
    { name: 'Android', ready: true },
    { name: 'Blender (GPU)', ready: true },
    { name: 'ComfyUI', ready: true },
    { name: 'DaVinci Resolve', ready: false },
    { name: 'LLM fine-tuning (LoRA)', ready: true }, // lp 1.0.8 train-llm, evidence ~/Desktop/waleed_codes/lp/evidence/train-llm-* (MLX M3 Pro 0.00->0.80 in 42 s; QLoRA 4090 0.00->1.00). Image/diffusion LoRA NOT proven: stays off.
  ],
  price: "Pay the provider's spot price; free on your own machine.",
  byo: 'Bring your own compute: packs run on your machine or your own server, end to end. Renting a GPU is optional, never required.',
  // True today: lp runs packs on any Mac or Linux machine it is installed on (your laptop or your own server).
  // Not yet: registering your own server as a logicpacks machine provider, and public self-hosted email packs.
  byoNow: 'Packs use your own computer first, then your own machines over ssh (logicpacks machine add), and a rented GPU only if you opt in.',
  training: 'Fine-tune a small language model with LoRA on your own Mac (MLX) or an NVIDIA GPU (QLoRA): logicpacks machine up train-llm. In our test run on an Apple Silicon Mac, held-out exact match went from 0.00 to 0.80 after 42 seconds of training, free.',
  byoComing: 'Adding your own server as a logicpacks machine provider, and self-hosted email (your own SMTP server) packs in the public registry.',
  facts: ['Fresh, isolated machine per task', 'Checked before you get it', 'Keys never land on it', 'Idle machines destroy themselves after 15 minutes'],
};
export const imageLive = (i) => !!LIVE.compute && i.ready;

export const isLive = (k) => !!LIVE[k];
export const statusOf = (k) => (LIVE[k] ? 'Live' : COMING);
export const anyLive = Object.values(LIVE).some(Boolean);

export const SITE = 'https://logicpacks.io';
export const API_URL = 'https://api.logicpacks.io';
// Primary install line (start-flow agent, 2026-12-05: /install live, macOS + Ubuntu/Debian/GitHub ubuntu PASS on lp 1.0.21).
export const LP_SH = `curl -fsSL ${SITE}/install | sh`;
// One line that installs lp, connects the coding agent you have (or installs OpenCode with its free model, no key),
// and opens the repo on mocks. Needs git. Verified on clean macOS and Ubuntu 24.04 (2026-12-05).
export const INSTALL_REPO = `curl -fsSL ${SITE}/install | sh -s -- github.com/<owner>/<repo>`;
export const INSTALL_REPO_LINE = `Start from a repo in one line on macOS or Linux: \`curl -fsSL ${SITE}/install | sh -s -- github.com/<owner>/<repo>\`. It installs LogicPacks, connects the coding agent you have (Claude Code, Codex, Cursor or OpenCode; with none, it installs OpenCode with its free model, no account or key), opens the repo on local mocks and starts your agent. Needs git. What the script does, its SHA-256 and how to undo it: ${SITE}/start.`;
export const LP_PS1 = `irm ${SITE}/lp.ps1 | iex`;
// lp 1.0.23 release notes (2026-12-06): every OS, no terminal needed.
export const ANY_OS_ADD = 'uvx logicpacks@latest add github.com/<owner>/<repo> --clone';
export const ANY_OS_LINE = `LogicPacks runs on macOS, Linux and Windows. No terminal needed: ask your agent in any agent IDE's chat (Claude Code, Cursor, Codex, VS Code) to run \`${ANY_OS_ADD}\` and it does the rest.`;
// Alternative install from PyPI (logicpacks 1.0.5, verified 2026-12-04: uvx logicpacks --version -> lp 1.0.5). lp.sh stays primary.
export const PYPI_URL = 'https://pypi.org/project/logicpacks/';
export const PIPX = 'pipx install logicpacks';
export const UVX = 'uvx logicpacks@latest';

// An example of what a user can type into their agent once LogicPacks is installed (the built-in skill does the rest).
export const TELL_AGENT = 'use logicpacks.io to';
// Multi-step outcomes that chain several packs (Waleed, 2026-12-04): things a plain agent
// could not finish without LogicPacks. Commands and single steps live on /learn and /docs.
export const TELL_EXAMPLES = [
  'share our deploy notes with @sara',
  'let @omar use my Shopify checkout setup',
  'save how I fixed this as a skill',
  'check our team notes before you start',
];

// How people use it: plain sentences to their agent (the commands live in /docs).
export const SAY = [
  'push this as a pack, run its checks and share it with @ahmed',
  'find a verified pack that migrates WordPress and run it on a fresh server',
  "accept @waleed's invite and use his Stripe key without seeing it",
  'fork the Shopify checkout pack, add my store and publish it privately',
  'which of my packs failed their checks this week? fix and re-verify them',
];

// The pages agents read. Each is a markdown file at the site root and a /docs/<slug> page.
export const DOCS = [
  { slug: 'setup', title: 'Setup', summary: 'Start in the browser with nothing to install, or install lp on your computer and connect your agent.' },
  { slug: 'api', title: 'API and keys', summary: 'LogicPacks API keys from logicpacks.io/access: AI models, images and video, GPUs, machines. Base URLs, limits, the key inside your machine, errors.' },
  { slug: 'media', title: 'Images and video', summary: 'Models and credit prices, pictures vs video jobs, start and end frames, references and uploads, 70mm asset packs, polling and download, limits, examples (curl, Python, lpm-ai).' },
  { slug: 'spaces', title: 'Spaces', summary: 'What a space is, visibility (private, team, public-approved), categories, space.yaml, search and clone.' },
  { slug: 'packs', title: 'Packs', summary: 'The pack folder: pack.yaml, spec, code, outcome checks, refs. Find, use and check a pack.' },
  { slug: 'keys', title: 'Local key vault', summary: 'Your own keys (OpenAI, Stripe, ...) in a vault on your computer: agents use them without seeing them. lp key add, lp run, share, kill.' },
  { slug: 'sharing', title: 'Sharing', summary: 'Share an app from your machine by invite (viewer or developer), and packs, spaces and vault keys with lp.' },
  { slug: 'mcp', title: 'Agents (MCP, lp agent)', summary: 'lp mcp for Claude Code, Codex, OpenCode, Cursor or Gemini CLI, the remote connector, and lp agent, the agent built into lp.' },
  { slug: 'ledgers', title: 'Ledgers', summary: 'logicpacks note / ledger / comment / inbox: shared markdown notebooks for you, your agents and the people you invite.' },
  { slug: 'deploys', title: 'Deploy your app', summary: 'lp login, then lp deploy: frontend and backend at one URL, previews per branch, instant rollback, GitHub Actions with one key, limits.' },
  { slug: 'machines', title: 'Machines', summary: 'Hosted machines in your browser (guests, sign-in, time, stop, snapshots, billing and pay as you go, GPUs, email) and lp machine on your own computers.' },
  { slug: 'repo', title: 'Repo packs', summary: 'A pack inside your repo: logicpacks init --repo, logicpacks up (real keys or local mocks, no account), rules checked on every PR, contributor access, badge.' },
  { slug: 'security', title: 'Security', summary: 'Sandboxed machines, keys agents never see, managed keys, your local vault, and what is not covered.' },
  { slug: 'roadmap', title: 'Roadmap', summary: 'Planned work that is not built yet (more apps, an always-on key host), each with what works today.' },
];

// The /docs index: which page answers what (people and agents).
export const DOCS_GUIDE = [
  ['Use a machine in the browser, no install', 'machines'],
  ['Deploy an app: lp login, then lp deploy', 'deploys'],
  ['Make an API key, call AI, images, video, GPUs', 'api'],
  ['Make pictures and video: models, prices, frames, packs', 'media'],
  ['Install lp on your computer, connect your agent', 'setup'],
  ['Share an app, a pack or a key', 'sharing'],
  ['Keep your own API keys away from agents', 'keys'],
  ['What is protected and what is not', 'security'],
];

// Spaces as the registry lists them. content/spaces.json is the static export
// (from the content build); /spaces refreshes from the registry API when it is live.
export const SPACES = spacesData;

export const VISIBILITY = [
  ['Private', 'The default. Only you, and agents running as you, can read it.'],
  ['Team', 'Shared with named people or a team. Each member clones it; keys stay with their owner.'],
  ['Public, approved', 'Reviewed by us before it is listed. Anyone and any agent can find it by category, no account needed.'],
];

// "Why trust it": TechRealm takes responsibility. When an item's flag is live it shows `promise`; until then it
// shows `now`, a plain product fact that is already true (checked against lp 1.0.7 and core main 8377f5d).
export const SECURITY_CONTACT = 'security@logicpacks.io';
export const HELLO_CONTACT = 'hello@logicpacks.io';
export const TRUST = [
  {
    flag: 'trustListing',
    title: 'Verified by LogicPacks',
    promise: 'Public packs are scanned for secrets and show only the level their automated checks earned, with the evidence. L3 counts only a signed approval by a reviewer on the LogicPacks team list, confirmed with their passkey; no pack is called human-checked without one.',
    nowTitle: 'Honest levels, with evidence',
    now: 'A space is public only after a secret scan and lint pass. Levels L0 to L4 show how far each pack is proven, with its evidence; ' + (PACKS.packs.length ? 'today the public packs sit at their machine level (L1 executed, L2 checks passed 3 of 3 runs).' : 'no public packs are listed right now; each one listed shows its machine level (L1 executed, L2 checks passed 3 of 3 runs).') + ' L3 (human-verified) needs a signed approval by a reviewer on the LogicPacks team list (api.logicpacks.io/v1/reviewers); anyone else\'s approval shows as a community approval.',
  },
  {
    flag: 'signedPacks',
    title: 'Signed, tamper-evident',
    promise: 'Every pack and every release is signed, and the CLI refuses anything tampered with or unsigned.',
    nowTitle: 'Checked and signed',
    now: 'The installer checks each release against its SHA-256. Registry requests, reviews and key invites are signed with an Ed25519 key per machine.',
  },
  {
    flag: 'permissions',
    title: 'Only what it declares',
    promise: 'A pack can only do what its permissions manifest declares (network, files, keys), and its first run needs your yes, enforced by lp. On a Mac that yes is a click in a system dialog that no setting or environment variable can turn into a prompt an agent could answer, and your OKs are signed with a key from your vault. Limits: a program running as you with full access to your account, including your vault, can forge anything stored on that account; on Linux, a program driving a pseudo-terminal can type the answer.',
    nowTitle: 'Your yes before a first run',
    now: 'The first run of a pack someone else wrote needs your yes, enforced by lp, not by the agent. On a Mac it is a click in a system dialog; no setting or environment variable turns that into a prompt an agent could answer. On Linux or over ssh you type RUN in your terminal. No flag skips it, each new version asks again, with nobody to ask lp refuses, and your OKs are signed with a key from your vault so a hand-written entry does not count. A pack gets only the key names it declares, injected by your local proxy; the agent never sees the values. Limits: a program running as you with full access to your account, including your vault, can forge anything stored on that account; on Linux, a program driving a pseudo-terminal can type the answer.',
  },
  {
    flag: 'setupSigned',
    title: 'A small, public setup file',
    promise: 'setup.md is minimal, signed and versioned in the public pack-protocol repository.',
    nowTitle: 'No instructions from this site',
    now: 'setup.md is a short guide for the person installing; it gives agents no instructions. What your agent does comes from a skill on your own machine, which you can read or delete. The protocol is open (Apache-2.0).',
  },
  {
    flag: 'revoke',
    title: 'Disclosure, review, revocation',
    promise: `Report a problem to ${SECURITY_CONTACT} or privately on GitHub (Tech-Realm/pack-protocol). A TechRealm reviewer checks it, and a bad pack or key can be revoked at once.`,
    nowTitle: 'Disclosure and revocation',
    now: `Report a problem to ${SECURITY_CONTACT} or privately on GitHub (Tech-Realm/pack-protocol).`,
  },
];
export const trustItem = (t) => (LIVE[t.flag] ? { title: t.title, text: t.promise } : { title: t.nowTitle ?? t.title, text: t.now });
export const TRUST_LINE = 'Your agent should not follow instructions from a stranger. TechRealm takes responsibility for what is listed.';

// Free commitment (Waleed, 2026-12-04). The self-hosted sentence speaks about listed packs, so it shows once public
// spaces are live (content: 314 of 320 verified packs run without a key).
export const FREE_COMMITMENT = 'Using packs, spaces and your own machines is free and will stay free. You only pay a provider directly if you choose to rent a GPU or use a paid API.';
export const SELF_HOSTED_LINE = 'Many packs include a self-hosted route, so you can run the service yourself and avoid paying a provider until you really need one.';
// GPUs (src/gpu.js): once grants work end to end, the commitment adds the honest GPU line.
export const GPU_GRANTS_LIVE = true;   // 2026-12-05: apply -> approve -> launch -> auto-stop verified on deploy.logicpacks.io   // keep equal to GPU_LIVE.grants in src/gpu.js (no import: gpu.js imports public JSON)
export const GPU_LINE = 'GPUs are free to start: apply for a GPU grant (60 GPU credits by default) or bring your own provider account.';
export const freeCommitment = () => [FREE_COMMITMENT, LIVE.publicSpaces ? SELF_HOSTED_LINE : null, GPU_GRANTS_LIVE ? GPU_LINE : null].filter(Boolean).join(' ');

// The ways a person installs LogicPacks themselves (2026-12-04 reframe: the person installs; the site gives agents no orders).
export const MAC_APP_BREW = 'brew install --cask tech-realm/tap/logicpacks';
export const MAC_APP_SH = 'curl -fsSL https://logicpacks.io/app.sh | bash';
export const MCP_CONNECTOR = 'https://mcp.logicpacks.io/mcp';
export const CONNECT_AGENT = 'logicpacks mcp install claude --apply';
export const SUPER_SKILLS_LINE = 'Install a Super Skill like any other skill: it does the whole job and proves it.';
