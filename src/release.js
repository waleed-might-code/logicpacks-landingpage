// LogicPacks Spaces 1.0: what the site says about the release, in one place.
// Truth rule: a part is only described as live once it is shipped by the core build
// AND verified from this site's own URLs (install from /lp.sh, add a dummy key,
// `lp run` against an echo endpoint, `lp spaces search`). Until then every page,
// md twin and llms.txt label it COMING. Flip a flag here and everything follows.
import spacesData from '../content/spaces.json';

export const RELEASE_NAME = 'Spaces 1.0';
export const COMING = 'Coming in this release';

export const LIVE = {
  cli: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): install via lp.sh on macOS, lp doctor, push, pack use/check
  keys: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): dummy key, lp run: child sees lp_sealed_, allowed host gets value, other host gets placeholder, responses scrubbed, key kill
  registry: true, // api.logicpacks.io: verified 2026-12-04 (GET /, /v1/stats, /v1/spaces answer with the documented shape)
  publicSpaces: false, // public-approved spaces listed in the registry
  sharing: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): key shared to a 2nd handle over a quick tunnel; value never on the grantee machine
  revoke: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): lp revoke --from: immediate, upstream gets nothing
  windows: false, // lp.ps1 tested on Windows
  // The registry checklist on /learn (Waleed's positioning, 2026-12-03).
  discovery: false, // open-source discovery: indexes MCP servers, Apify actors, Trigger.dev jobs, ...
  outcomeSearch: false, // natural-language search by outcome
  measured: false, // reliability and execution cost measured per pack
  sandboxes: false, // on-demand sandboxes to run packs
  verification: false, // independent outcome verification (3 of 3 in a sandbox)
  access: true, // verified 2026-12-04: lp mcp from a fresh logicpacks.io install; Claude Code shows Connected; 12 tools over stdio
  handles: true, // verified 2026-12-04 from the preview URL, throwaway HOME + @handles (deleted): lp login --handle, share/invites/accept/reject/unshare
  profiles: false, // logicpacks.io/@handle profile pages (not built on the site yet)
  review: false, // lp review: human review step (until it ships, say "verified", never "human-verified")
  compute: true, // verified 2026-12-04: lp 1.0.4 from logicpacks.io/lp.sh; machine images lists 7 from the zipapp; machine up plans and stops cleanly without a provider key; GPU/homelab runs verified by core (docs/machines.md). DaVinci + training stay coming (COMPUTE.images)
};

// Pack Protocol 1.0. The spec repo is linked only once it exists (null until then).
export const PROTOCOL = { version: '1.0', repo: null, license: 'Apache-2.0', verbs: ['Discover', 'Execute', 'Create', 'Share', 'Verify'] };

// Pack Mode over MCP: one line per client. Each is live only once the core build verifies that client
// (lp mcp shipped in core 48e5c9a; Claude Code, Codex, OpenCode verified). Works with any MCP client; no partnership implied.
export const MCP_CLIENTS = [
  { id: 'claude-code', name: 'Claude Code', add: 'logicpacks mcp install claude --apply', live: true },
  { id: 'codex', name: 'Codex', add: 'logicpacks mcp install codex --apply', live: true },
  { id: 'opencode', name: 'OpenCode', add: 'logicpacks mcp install opencode --apply', live: true },
  { id: 'cursor', name: 'Cursor', add: 'logicpacks mcp install cursor --apply', live: false },
  { id: 'gemini', name: 'Gemini CLI', add: 'logicpacks mcp install gemini --apply', live: false },
  { id: 'remote', name: 'Claude.ai and ChatGPT (hosted connector)', add: 'mcp.logicpacks.io', live: false },
];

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
  targets: ['Vast spot GPUs', 'our homelab', 'Android emulators', 'VPS sandboxes'],
  images: [
    { name: 'Chrome', ready: true },
    { name: 'Dev box', ready: true },
    { name: 'Media tools and Whisper', ready: true },
    { name: 'Android', ready: true },
    { name: 'Blender (GPU)', ready: true },
    { name: 'ComfyUI', ready: true },
    { name: 'DaVinci Resolve', ready: false },
    { name: 'Training', ready: false },
  ],
  price: "Pay the provider's spot price; free on your own machine.",
  byo: 'Bring your own compute: packs run on your machine, your server or your homelab, end to end. Renting a GPU is optional, never required.',
  // True today: lp runs packs on any Mac or Linux machine it is installed on (your laptop, your VPS, your homelab box).
  // Not yet: registering your own server as a logicpacks machine provider, and public self-hosted email packs.
  byoNow: 'Today: install lp on any Mac or Linux machine you own and packs run there.',
  byoComing: 'Adding your own homelab or VPS as a logicpacks machine provider, and self-hosted email (your own SMTP server) packs in the public registry.',
  facts: ['Fresh, isolated machine per task', 'Checked before you get it', 'Keys never land on it', 'Idle machines destroy themselves after 15 minutes'],
};
export const imageLive = (i) => !!LIVE.compute && i.ready;

export const isLive = (k) => !!LIVE[k];
export const statusOf = (k) => (LIVE[k] ? 'Live' : COMING);
export const anyLive = Object.values(LIVE).some(Boolean);

export const SITE = 'https://logicpacks.io';
export const API_URL = 'https://api.logicpacks.io';
export const LP_SH = `curl -fsSL ${SITE}/lp.sh | sh`;
export const LP_PS1 = `irm ${SITE}/lp.ps1 | iex`;

// What a user types into any agent. The agent reads setup.md and does the rest.
export const TELL_AGENT = 'use logicpacks.io to';
// Multi-step outcomes that chain several packs (Waleed, 2026-12-04): things a plain agent
// could not finish without LogicPacks. Commands and single steps live on /learn and /docs.
export const TELL_EXAMPLES = [
  'create a checkout link for any Shopify store',
  'turn this video into captioned reels and post them',
  'launch my startup page with a launch film on my domain',
  'find 50 dentists in Dubai and email each one personally',
  'migrate my Squarespace site to WordPress on my own server',
  'render my Blender character on a GPU and put it on my site',
  'fine-tune a small model on my support chats and serve it',
  'reconcile my bank CSV with Stripe and send me a P&L',
  'host my own email server and warm it up',
  'share my OpenAI key with @haroon for a week, without him seeing it',
  'alert me on WhatsApp when any of my sites goes down',
  'make a product photo, a 9:16 ad and a landing page from one image',
];

// How people use it: plain sentences to their agent (the commands live in /docs).
export const SAY = [
  'push this as a pack, run its checks and share it with @haroon',
  'find a verified pack that migrates WordPress and run it on a fresh server',
  "accept @waleed's invite and use his Stripe key without seeing it",
  'fork the Shopify checkout pack, add my store and publish it privately',
  'which of my packs failed their checks this week? fix and re-verify them',
];

// The pages agents read. Each is a markdown file at the site root and a /docs/<slug> page.
export const DOCS = [
  { slug: 'setup', title: 'Setup', summary: 'From "use logicpacks.io" to a finished, checked job: install, find a space, use a pack, run its checks, use keys.' },
  { slug: 'spaces', title: 'Spaces', summary: 'What a space is, visibility (private, team, public-approved), categories, space.yaml, search and clone.' },
  { slug: 'packs', title: 'Packs', summary: 'The pack folder: pack.yaml, spec, code, outcome checks, refs. Find, use and check a pack.' },
  { slug: 'keys', title: 'Keys', summary: 'The local vault and swap-in proxy: add a key once, every agent reuses it without seeing it. lp run, masked hints, kill.' },
  { slug: 'sharing', title: 'Sharing', summary: 'Share a key with a teammate over a tunnel, run tickets, revoke and kill.' },
  { slug: 'mcp', title: 'Pack Mode (MCP)', summary: 'lp mcp: add LogicPacks to Claude Code, Codex, OpenCode, Cursor or Gemini CLI. The tools, approvals and transports.' },
  { slug: 'machines', title: 'Machines', summary: 'logicpacks machine: a fresh, checked machine per task (Chrome, dev, media, Android, Blender GPU, ComfyUI), spend caps, keys and isolation.' },
  { slug: 'security', title: 'Security', summary: 'What leaves your machine and what never does, the threat model, and what is not covered.' },
];

// Spaces as the registry lists them. content/spaces.json is the static export
// (from the content build); /spaces refreshes from the registry API when it is live.
export const SPACES = spacesData;

export const VISIBILITY = [
  ['Private', 'The default. Only you, and agents running as you, can read it.'],
  ['Team', 'Shared with named people or a team. Each member clones it; keys stay with their owner.'],
  ['Public, approved', 'Reviewed by us before it is listed. Anyone and any agent can find it by category, no account needed.'],
];
