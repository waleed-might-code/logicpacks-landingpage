// The agent docs (content/docs/*.md): served as /<slug>.md for agents and rendered
// at /docs/<slug> for people. Until the core build's docs are synced in
// (scripts/sync-release.mjs), these are the interim docs written from the release
// spec, and each carries the "coming in this release" banner while its part is not live.
import { marked } from 'marked';
import { MONTHLY_HOURS, POOL_EQ } from './hosted.js';
import { CONNECT_AGENT, DOCS, INSTALL_REPO_LINE, LIVE, LP_SH, UVX, MAC_APP_BREW, MAC_APP_SH, MCP_CONNECTOR, PIPX } from './release';
import { trustMarkdown } from './spacesMd';
import { teamSpacesMarkdown } from './teamSpaces';

// The pack format doc is served at /pack-format.md: /packs.md is the public packs directory (2026-12-05).
export const docFile = (slug) => (slug === 'packs' ? 'pack-format' : slug);

const raw = import.meta.glob('../content/docs/*.md', { query: '?raw', import: 'default', eager: true });
const file = (name) => raw[`../content/docs/${name}.md`] ?? '';

// Which release part each doc depends on.
const DOC_FLAG = { api: 'cli', setup: 'cli', spaces: 'cli', packs: 'cli', keys: 'keys', sharing: 'sharing', security: 'keys', mcp: 'access', machines: 'compute', deploys: 'compute', media: 'compute', ledgers: 'cli', repo: 'repoPacks', roadmap: 'cli' };

// setup.md is documentation for the person installing LogicPacks, not orders for a visiting agent (2026-12-04).
// The synced core file opens with an agent-addressed bootstrap and phrasebook intro; replace those with a guide
// written for people, and keep the command reference. check-agent-read fails if agent-addressed lines come back.
function humanSetup(md) {
  // Keep core's reference from "## Ledgers" (the first section after its own install/connect text).
  const ref = md.indexOf('## Ledgers');
  const rest = (ref >= 0 ? md.slice(ref) : '')
    // Windows is untested on a real machine: keep it off the site.
    .replace(/Windows \(PowerShell\):\n\n```powershell\n[^`]*```\n\n/g, '')
    .replace(/ \(Windows: `%USERPROFILE%[^`]*`\)/g, '');
  const head = `# LogicPacks setup guide

{{STATUS}}

LogicPacks gives an AI agent models, images and video, GPUs and Linux workspaces behind one key, plus packs of skills and tools.
Prices are in credits.

## With a LogicPacks API key (\`lpk_...\`)

Make a key on https://logicpacks.io/access (API keys), or in Billing on https://machines.techrealm.online with "Copy prompt
for your AI". A key is shown once; revoke it on https://logicpacks.io/access at any time. Keep it in an environment
variable such as \`LOGICPACKS_API_KEY\`, never in code or in a browser page.

AI models, images and video (OpenAI-compatible):

- Base URL \`https://api.logicpacks.io/ai/v1\`, header \`Authorization: Bearer $LOGICPACKS_API_KEY\`
- Models and their prices: \`GET /models\`
- Chat: \`POST /chat/completions\` (any OpenAI client: set its base URL and key)
- An image: \`POST /images/generations\` with \`{"model", "prompt", "resolution": "1K"}\`
- A video: \`POST /videos\` with \`{"model", "prompt", "seconds": 4, "resolution": "480p", "ratio": "16:9"}\`, then
  \`GET /videos/<id>\` until it is done (up to about 10 minutes) and download \`/videos/<id>/content\`
- Answers: 401 bad key, 402 out of credits, 429 slow down

Workspaces and GPUs, base \`https://deploy.logicpacks.io/v1\`, the same header:

- Workspaces: \`GET /machines\`, \`POST /machines/<name>/start\`, \`POST /machines/<name>/stop\`
- GPUs: \`GET /gpu/launch\`, \`POST /gpu/launch\`, \`POST /gpu/launch/<id>/stop\` (\`lp gpu --help\` shows the options)

One call to check a key:

\`\`\`sh
curl -s https://api.logicpacks.io/ai/v1/models -H "Authorization: Bearer $LOGICPACKS_API_KEY"
\`\`\`

A key only reaches what its account has: no grant for a service means a plain refusal that says what to ask for.

## With the lp command

Install it (below), then \`logicpacks login\`: it opens the browser, you press Allow, and it gets its own key. After that
\`logicpacks deploy\` puts an app online (https://logicpacks.io/docs/deploys) and \`logicpacks gpu --help\` rents a GPU.
The command is \`logicpacks\`; the curl installer also adds the short name \`lp\`, which the rest of this guide uses (pipx and uvx
install only \`logicpacks\`, and on macOS a plain \`lp\` is the printer command). Inside a
LogicPacks workspace, lp is already installed and signed in; \`lpm-ai\` shows what the workspace key can use.

## Plans and limits

- Workspace time is active hours per calendar month (UTC): guests ${MONTHLY_HOURS.guest}, Free ${MONTHLY_HOURS.free}, the \$1 plan ${MONTHLY_HOURS.paid}, a grant
  ${MONTHLY_HOURS.grant}. Asleep time does not count (an idle tab sleeps after 15 quiet minutes). At the limit the workspace pauses, nothing
  is lost, until the 1st at 00:00 UTC; with pay as you go credits you get extra hours instead.
- Guest, no account: a workspace in the browser at https://machines.techrealm.online of Terminal, Python, Jupyter, the
  cyber lab or Excalidraw. Guests get no key.
- Free (Google or an email code on https://logicpacks.io/access): compute only. Workspaces (new accounts: invite code or
  add credits; older accounts keep their monthly hours), the terminal, the editor and 3 apps that wake on visit (always-on by spending hours). AI with your own key or pay as you go.
- $1 plan (launch price): \$1 a month plus a \$0.38 card fee (\$1.38 a month), paid by card on https://logicpacks.io/access.
  Everything in Free, plus the coding AI in Multiplayer Coding (Default and Smarter) and Creative Studio, from one balance each
  month: up to ${POOL_EQ.tokens} AI tokens on Default, or up to ${POOL_EQ.images} images, or up to ${POOL_EQ.video_seconds} seconds of video, or up to ${POOL_EQ.gpu_minutes} GPU minutes, or
  up to ${POOL_EQ.compute_hours} extra workspace hours. Use it on any mix of them. 3 apps, 1 always-on included. Cancel any time.
  Invite only during launch: you need a founder invite code.
- Pay as you go (Free too): in Billing on https://machines.techrealm.online/?view=billing (or https://logicpacks.io/access/?credits=1)
  add \$5, \$25 or any amount from \$5 to \$500. The card fee is shown on top before you pay (\$5 is \$5.60). Credits never
  expire and are used after your monthly plan. They pay for AI, images, video, GPUs and extra workspace hours (20 hours per
  \$1) at the model makers' public list prices. New accounts can add up to \$25 a day in their first week. A refund or
  dispute takes the credits back.
- Grants for more: Grants on https://logicpacks.io/access.

## On your own computer

You install LogicPacks yourself, once. No account, licence or API key is needed. Pick one way:

### Command line (macOS, Linux)

\`\`\`sh
${LP_SH}
\`\`\`

No sudo; it brings its own Python if needed. Read the script, its SHA-256 and how to undo it at https://logicpacks.io/start. Already have uv? \`${UVX} ...\` works too, or \`${PIPX}\`. All of these install the \`logicpacks\` command. Only the curl installer also adds \`lp\` (\`~/.logicpacks/bin/lp\`, ahead of the printer command \`/usr/bin/lp\`); after pipx or uvx type \`logicpacks\` wherever this guide says \`lp\`.

${INSTALL_REPO_LINE}

Or connect the agent you use yourself:

\`\`\`sh
${CONNECT_AGENT}
\`\`\`

(or \`codex\`, \`opencode\`, \`cursor\`, \`gemini\`). This adds Pack Mode over MCP and installs a small built-in skill called \`logicpacks\` into ~/.claude/skills and ~/.agents/skills (\`logicpacks skill sync\` refreshes it). The skill is a plain markdown file on your machine; read it, edit it or delete it. It has your agent read your preferences (\`logicpacks me\`), search your notes, look for a pack before improvising and report the pack's results to you. See it with \`logicpacks skill show logicpacks\`; remove it with \`logicpacks skill rm logicpacks\`.

Setting up the LogicPacks workspace app instead (the earlier, separate product)? See https://logicpacks.io/workspace-setup.md

No agent of your own? \`lp agent\` is a small coding agent built into lp that runs on your AI tokens: [mcp.md](mcp.md).

Check everything with \`logicpacks doctor\`. Remove it all with \`logicpacks uninstall\` (keeps your vault and notes unless --purge).
${LIVE.macApp ? `
### Mac app

LogicPacks for Mac is a menu bar app for your spaces, packs, keys and notes (macOS 14 Sonoma or later, signed and notarized):

\`\`\`sh
${MAC_APP_BREW}
\`\`\`

Newer Homebrew may first ask you to run \`brew trust tech-realm/tap\`. Without Homebrew: \`${MAC_APP_SH}\` (downloads the DMG from downloads.logicpacks.io and checks its SHA-256).
` : ''}
### Claude.ai or ChatGPT (no terminal)

Add \`${MCP_CONNECTOR}\` as a custom connector (Claude.ai: Settings > Connectors > Add custom connector; ChatGPT: Settings > Connectors > Create, developer mode) and sign in. The connector finds, inspects and shares packs and reads your preferences; running a pack needs the command line on your computer. Details: [mcp.md](mcp.md).

## What protects you

- Key values never reach an agent. lp gives it placeholders (\`lp_sealed_...\`); LogicPacks keys, on 127.0.0.1, swaps in the real value only for the hosts you allowed.
- The first run of a pack someone else wrote needs your yes, enforced by lp: on a Mac, a click in a system dialog (no setting turns it into a prompt an agent could type into); on Linux or over ssh, typing RUN in your terminal. Your OKs are signed with a key from your vault. No flag skips it, each new version asks again, and with nobody to ask lp refuses. To allow a pack ahead of time, run \`logicpacks pack allow <space/pack>\` in your own terminal. Limits: [/trust](https://logicpacks.io/trust).
- Your agent can propose preferences, skills and reviews; lp refuses to let an agent confirm them. Human reviews need your passkey.
- \`lp push\` and the registry refuse anything that looks like a secret.
- Nothing starts at login. LogicPacks keys starts when a command needs it and stops after 15 idle minutes.

## Command reference

What people ask for, and the \`lp\` command that does it. An agent with the built-in skill runs these same commands on your machine.

`;
  return (head + rest)
    .replace(' / "add this to cherry"', '')
    .replace(/^Rules for agents:/m, 'Key and secret handling:')
    .replace('| The user says | You run |', '| What you ask for | Command |')
    .replace('## Agent phrasebook (packs, keys, sharing)', '## Packs, keys and sharing')
    .replace(/^- If a command prints a notice like/m, '- When a command prints a notice like');
}

export function docMarkdown(slug) {
  const status = LIVE[DOC_FLAG[slug]] ? '' : file('_status').trim();
  let md = file(slug);
  // Synced core docs carry no marker: put the banner right after the title.
  if (!md.includes('{{STATUS}}')) md = md.replace(/^(# [^\n]*\n)/, '$1\n{{STATUS}}\n');
  // setup.md opens with the definition, usage and no-onboarding lead (agents often read only the top).
  const lead = '';   // setup.md: the short guide only (2026-12-18); the long lead stays on index.md and AGENTS.md
  // Internal names (the app's old Cherry name) stay out of public docs.
  md = md.split('\n').filter((l) => !/cherry/i.test(l)).join('\n');
  if (slug === 'setup') md = humanSetup(md);
  if (slug === 'security') md = `${md.trimEnd()}\n\n${trustMarkdown()}`;
  // spaces.md opens with what a team/agency space is, prompts and the tested commands (then the format reference).
  if (slug === 'spaces') md = md.replace(/^(# [^\n]*\n)/, `$1\n${teamSpacesMarkdown(LIVE.spaces122)}\n## Space format and pushing packs\n`);
  return md
    .replace(/\]\((?:https:\/\/logicpacks\.io\/)?packs\.md\)/g, '](pack-format.md)')
    .replace('{{STATUS}}', `${lead}${status}`)
    .replace(/\n{3,}/g, '\n\n');
}

// The rendered page lives at /docs/<slug>, so a relative "keys.md" in the markdown would resolve to /docs/keys.md (404).
// Point each relative .md link at the doc's own page, or at the root .md file when it has no page (e2e 28 Dec).
export function docLinks(html) {
  return html.replace(/href="(?:\.\/)?([a-z0-9][a-z0-9-]*)\.md(#[^"]*)?"/g, (m, name, hash = '') => {
    const slug = name === 'pack-format' ? 'packs' : name;
    return DOCS.some((d) => d.slug === slug) ? `href="/docs/${slug}${hash}"` : `href="/${name}.md${hash}"`;
  });
}

export const docHtml = (slug) => docLinks(marked.parse(docMarkdown(slug), { gfm: true }));
export const docBySlug = (slug) => DOCS.find((d) => d.slug === slug);
export { DOCS };
