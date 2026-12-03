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
export const TELL_EXAMPLES = [
  'build a landing page for my app',
  'deploy this folder to Cloudflare Pages',
  'call the Stripe API with my key',
  'scrape these product pages every morning',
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
