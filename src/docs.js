// The agent docs (content/docs/*.md): served as /<slug>.md for agents and rendered
// at /docs/<slug> for people. Until the core build's docs are synced in
// (scripts/sync-release.mjs), these are the interim docs written from the release
// spec, and each carries the "coming in this release" banner while its part is not live.
import { marked } from 'marked';
import { CONNECT_AGENT, DOCS, INSTALL_REPO_LINE, LIVE, LP_SH, UVX, MAC_APP_BREW, MAC_APP_SH, MCP_CONNECTOR, PIPX } from './release';
import { leadMarkdown, trustMarkdown } from './spacesMd';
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

## Nothing to install: a machine in your browser

Open https://machines.techrealm.online and press Start. As a guest you get 15 minutes a day of Terminal, Cyber, Python,
Jupyter or Excalidraw. Sign in at https://logicpacks.io/access (Google or an email code) for more time, OpenCode, your own
apps, grants and API keys. Details: [machines.md](machines.md), [api.md](api.md).

## On your own computer

You install LogicPacks yourself, once. No account, licence or API key is needed. Pick one way:

### Command line (macOS, Linux)

\`\`\`sh
${LP_SH}
\`\`\`

No sudo; it brings its own Python if needed. Read the script, its SHA-256 and how to undo it at https://logicpacks.io/start. Already have uv? \`${UVX} ...\` works too, or \`${PIPX}\`. All of these install the \`logicpacks\` command (also \`lp\`; on macOS and Linux \`/usr/bin/lp\` is the printer command, so use \`logicpacks\` or \`~/.logicpacks/bin/lp\`).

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
  const lead = slug === 'setup' ? `${leadMarkdown()}\n` : '';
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

export const docHtml = (slug) => marked.parse(docMarkdown(slug), { gfm: true });
export const docBySlug = (slug) => DOCS.find((d) => d.slug === slug);
export { DOCS };
