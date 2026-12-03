// LogicPacks Spaces 1.0: what the site says about the release, in one place.
// Truth rule: a part is only described as live once it is shipped by the core build
// AND verified from this site's own URLs (install from /lp.sh, add a dummy key,
// `lp run` against an echo endpoint, `lp spaces search`). Until then every page,
// md twin and llms.txt label it COMING. Flip a flag here and everything follows.
import spacesData from '../content/spaces.json';

export const RELEASE_NAME = 'Spaces 1.0';
export const COMING = 'Coming in this release';

export const LIVE = {
  cli: false, // lp CLI installs from /lp.sh and /lp.ps1
  keys: false, // local vault + keyd swap-in proxy + lp run
  registry: false, // api.logicpacks.io spaces index
  publicSpaces: false, // public-approved spaces listed in the registry
  sharing: false, // lp share / lp host up over Cloudflare tunnels
  revoke: false, // lp revoke / lp key kill
  windows: false, // lp.ps1 tested on Windows
  // The registry checklist on /learn (Waleed's positioning, 2026-12-03).
  discovery: false, // open-source discovery: indexes MCP servers, Apify actors, Trigger.dev jobs, ...
  outcomeSearch: false, // natural-language search by outcome
  measured: false, // reliability and execution cost measured per pack
  sandboxes: false, // on-demand sandboxes to run packs
  verification: false, // independent outcome verification (3 of 3 in a sandbox)
  access: false, // MCP server + HTTP API + CLI for any agent
  handles: false, // plain-sentence use, @handles, profiles at /@handle, invites (accept/reject)
  review: false, // lp review: human review step (until it ships, say "verified", never "human-verified")
  compute: false, // lp machine: compute layer (until Waleed confirms it shipped)
};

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

export const COMPUTE = {
  targets: ['Vast spot GPUs', 'our homelab', 'Android emulators', 'VPS sandboxes'],
  images: ['Chrome', 'Blender', 'DaVinci Resolve', 'ComfyUI', 'media tools', 'Android'],
};

export const isLive = (k) => !!LIVE[k];
export const statusOf = (k) => (LIVE[k] ? 'Live' : COMING);
export const anyLive = Object.values(LIVE).some(Boolean);

export const SITE = 'https://logicpacks.io';
export const API_URL = 'https://api.logicpacks.io';
export const LP_SH = `curl -fsSL ${SITE}/lp.sh | sh`;
export const LP_PS1 = `irm ${SITE}/lp.ps1 | iex`;

// What a user types into any agent. The agent reads setup.md and does the rest.
export const TELL_AGENT = 'use logicpacks.io to';
// Each task maps to a real or planned space (space/pack in the comment).
export const TELL_EXAMPLES = [
  'build a landing page', // web-development
  'deploy my site to Cloudflare', // cloudflare (planned public)
  'crop a reel to 9:16', // video-editing/vertical-crop-9x16
  'add a motion background', // web-development/motion-background
  'place an order on a Shopify store', // ordering-web/shopify
  'run a cold email campaign', // email-marketing/cold-outreach-campaign
  'spin up a server', // vps-hosting
  'scrape product pages every morning', // scraping-automation (planned public)
  'level the audio on my video', // video-editing/loudness-master
  'call the Stripe API with my key', // integrations (planned public)
  'push this as a pack', // lp push (coming, handles)
  'share it with @haroon', // invites (coming, handles)
];

// How people use it: plain sentences to their agent (the commands live in /docs).
export const SAY = [
  'use logicpacks.io to push this',
  'edit my pack',
  'how many packs do I have?',
  'share this with @haroon',
  'do I have any invites?',
];

// The pages agents read. Each is a markdown file at the site root and a /docs/<slug> page.
export const DOCS = [
  { slug: 'setup', title: 'Setup', summary: 'From "use logicpacks.io" to a finished, checked job: install, find a space, use a pack, run its checks, use keys.' },
  { slug: 'spaces', title: 'Spaces', summary: 'What a space is, visibility (private, team, public-approved), categories, space.yaml, search and clone.' },
  { slug: 'packs', title: 'Packs', summary: 'The pack folder: pack.yaml, spec, code, outcome checks, refs. Find, use and check a pack.' },
  { slug: 'keys', title: 'Keys', summary: 'The local vault and swap-in proxy: add a key once, every agent reuses it without seeing it. lp run, masked hints, kill.' },
  { slug: 'sharing', title: 'Sharing', summary: 'Share a key with a teammate over a tunnel, run tickets, revoke and kill.' },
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
