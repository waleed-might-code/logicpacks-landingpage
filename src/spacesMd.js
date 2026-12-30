import { FROM_US, TEAM_LINE } from './fromUs';
import { appStat } from './siteStats';
import { CONTACT_EMAIL, TEAM, teamMarkdown } from './team';
import { MISSION, COURSE, LESSONS, lessonPath } from './course';
import { BUILD, FOCUS, goalPath } from './build';
import { GUIDES, INSTALL, guidePath } from './install';
import { shareMarkdown } from './leaderboard';
import { templatesMarkdownList } from './templates';
import { CODEBASE_ACCESS, BELIEF, CONVERTER, DIGEST, HERO, HOW, PACK_DEF, PROBLEM, SECONDARY_LINE, WHY_NOT, OPEN, KEYS, PROOF, HISTORY, NOT_FOR, CASE, WHEN_TO_USE, PITCH, PITCH_LEAD, PITCH_KEYS, LEAD, WHO_FOR, WHO_NOT, ASK_AGENT, PROMPT_LEAD, SWAP, SECURITY_PROOF, SECURITY_PROOF_MORE, TRUST_LINE as KEYS_NEVER, TRUST_PLAIN, ROADMAP, FOR_NOT, SCAN_TIP, TRUST_FACTS, VIBE, AGENT_ADD } from './handover';

const whyNotLines = () => WHY_NOT.rows.filter((r) => r.status !== 'coming').map((r) => `${r.k}: ${r.text}${r.status === 'live' ? '' : r.status === 'beta' ? ' (Beta)' : ' (Coming, not live yet)'}${r.note ? ` (${r.note})` : ''}`).join(' ');
import { FLOOD, FLOOD_DISCLAIMER } from './flood';
import { gpuLlmsSection } from './gpuMd';
import { FULL, PACKS } from './packsData';
// Agent-readable pages for LogicPacks Spaces 1.0: /index.md brief, /about.md, /why.md,
// /compare.md, /safety.md and /llms.txt. Every statement about a release part reads its
// status from src/release.js, so nothing is called live before it is verified.
import { COMPANY, CURRENT_VERSION, DEVELOPER, DOWNLOADS, INSTALL_COMMAND, INSTALL_COMMAND_WINDOWS, OPEN_SOURCE, PRICING, SITE_URL } from './site';
import { EVIDENCE, LEVELS, STATIC_STATS, VERIFIED_DEFINITION, verifiedBySource, verifiedCount } from './stats';
import { CONNECT_AGENT, MAC_APP_BREW, MCP_CONNECTOR, SUPER_SKILLS_LINE, COMPUTE, REGISTRY_CHECKLIST, SECURITY_CONTACT, TRUST, TRUST_LINE, freeCommitment, trustItem } from './release';
import { ANY_OS_LINE, COMING, DOCS, LIVE, INSTALL_REPO_LINE, LP_PS1, LP_SH, PIPX, PYPI_URL, RELEASE_NAME, SPACES, TELL_AGENT, TELL_EXAMPLES, UVX } from './release';

const u = (p) => `${SITE_URL}${p}`;
const st = (k) => (LIVE[k] ? 'live' : COMING.toLowerCase());
// The release is usable once lp installs from the site; until then pages carry the banner.
const allComing = !LIVE.cli;

// One-sentence definition: first line of every page, file and listing (SEO + agent snippets).
// Who runs it (Waleed, 2026-11-01). Never a subsidiary; never the owner's name, email or mobile.
export const OPERATOR_SENTENCE = 'Developed by TechRealm (techrealm.online), the software team. Operated by Al Jash Trading (Establishment), Abu Dhabi, since 1994, the legal entity that hosts and is responsible for the service.';

export const DEFINITION = `${LEAD.h1} ${LEAD.what} ${CODEBASE_ACCESS} ${HERO.subline}`;

export const SPACES_DESCRIPTION = `${LEAD.h1} ${LEAD.what} ${CODEBASE_ACCESS} ${HERO.subline} ${PACK_DEF} Free, no sign-up; keys stay in a local vault and packs run on your own machines.`;

// The lead block that opens llms.txt, llms-full.txt, about.md, setup.md and AGENTS.md. Many directory listings
// are written by agents reading these files, so it states the definition, how to use it, no onboarding, how a
// pack differs from a skill or MCP server, and that the old collaborative-workspace description is out of date.
// One number, one definition (2026-12-05 blind eval): public packs = packs listed in the public registry (/v1/packs).
// No public packs (Waleed, 24 Dec 2026: the old ones were archived): every line says so plainly instead of "0 packs".
export const NO_PACKS = !PACKS.packs.length;
export const NO_PACKS_LINE = 'Public packs: none listed right now; packs are coming back soon. Workspaces have a Spaces beta (Settings, Beta features).';
export const PACKS_COUNT_LINE = NO_PACKS ? NO_PACKS_LINE : `Public packs: ${PACKS.packs.length} starter packs by the LogicPacks team in ${PACKS.spaces} spaces, listed at ${SITE_URL}/packs (live count: https://api.logicpacks.io/v1/stats, field "packs").`;

export function leadMarkdown() {
  return [
    `**LogicPacks: ${HERO.category.charAt(0).toLowerCase()}${HERO.category.slice(1)}**`,
    '',
    ...PITCH_LEAD.filter(([k]) => k !== 'Who it is for').map(([k, v]) => `- **${k}:** ${v}`),
    '',
    '### Who it is for',
    '',
    ...WHO_FOR.map(([k, v]) => `- **${k}:** ${v}`),
    `- ${WHO_NOT}`,
    '',
    `### ${HERO.keysCategory}`,
    '',
    ...PITCH_KEYS.map(([k, v]) => `- **${k}:** ${v}`),
    ...(CONVERTER.live ? [`- **Any public repo, no account:** swap github.com for logicpacks.io in its link (${SITE_URL}/<owner>/<repo>) to read it as a pack, or have your agent run \`${AGENT_ADD}\`. Keys you don't have get a local, stateful mock with demo data.`] : []),
    `- **Sharing a vibe-coded app:** ${FOR_NOT.share} ${FOR_NOT.contributorLead}`,
    `- **Private repos:** ${FOR_NOT.privateRepos} ${FOR_NOT.privateHow}`,
    `- **Security testing:** ${SECURITY_PROOF} ${SECURITY_PROOF_MORE}`,
    `- **Keys:** ${KEYS_NEVER} ${TRUST_PLAIN[0]} ${TRUST_PLAIN[1]} Plain-words security: ${SITE_URL}/security.md.`,
    `- **What it is for:** ${FOR_NOT.for} ${FOR_NOT.not} ${FOR_NOT.code} ${VIBE()}`,
    `- **Adding a contributor:** ${FOR_NOT.invite} ${FOR_NOT.contributorLead} ${FOR_NOT.contributor} ${FOR_NOT.vsProvider} ${FOR_NOT.offline}`,
    `- **What a pack is:** ${PACK_DEF} Packs are guardrails for agentic programming. Also described as ${SECONDARY_LINE.charAt(0).toLowerCase()}${SECONDARY_LINE.slice(1).replace(/\.$/, '')}: share working skills, notes and packs with your team and their agents, free, with no sign-up.`,
    `- **Why:** ${PROBLEM.points.map(([t]) => t).join('; ')}. ${BELIEF.title} Maintainers are closing their projects to drive-by AI contributions (sources: ${SITE_URL}/flood.md).`,
    `- **Open source:** ${OPEN.title} ${OPEN.text} Spec: ${OPEN.protocolRepo}. Three ways in: ${OPEN.cards.map((c) => `${c.title} (${c.text})`).join('; ')}`,
    NO_PACKS ? `- **${NO_PACKS_LINE}**` : `- **${PACKS_COUNT_LINE}** Machine-readable: ${SITE_URL}/packs.json. Each has its level, required key names, usage and a one-line install (\`logicpacks pack use <space>/<pack>\`).`,
    `- **Setup (once):** You can ask your own agent (Claude Code, Cursor, Codex and others) to set it up; it runs the commands for you. It runs \`${LP_SH}\` on macOS or Linux (already have uv? \`${UVX} ...\` works too, or \`${PIPX}\`), then \`${CONNECT_AGENT}\` (or codex, opencode, cursor, gemini).${LIVE.macApp ? ` On a Mac you can install the LogicPacks app instead (\`${MAC_APP_BREW}\`).` : ''} In Claude.ai or ChatGPT, add the connector ${MCP_CONNECTOR} in Settings > Connectors, with no terminal. Guide: ${SITE_URL}/setup.md.`,
    `- **Then:** ask your agent for a task as usual, for example: "${TELL_EXAMPLES[0]}". A small built-in skill installed on your machine (a markdown file you can read, edit or delete) has it read your preferences, check your notes and look for a verified pack first. The pack runs on your computer and the job counts as done only when the pack's checks pass. This website sends your agent no instructions.`,
    '- **No onboarding for packs:** public packs need no registration, no LogicPacks API key and no credits. An @handle is only needed to push, share or review. Third-party APIs use your own keys; packs run on your own machines (renting a GPU is optional). Hosted workspaces, AI, images, video and GPUs are separate: they need an account and an invite code, a grant, pay as you go credits or the $1 plan (logicpacks.io/pricing).',
    '- **Pack vs skill vs MCP:** a skill gives an agent know-how, an MCP server gives it tools, compute gives it somewhere to work. A pack gives it everything needed to finish one outcome (knowledge, code, files, references, tools, compute, environment) plus checks that prove it worked. Skills and MCP servers can live inside a pack.',
    `- **Memory and your own skills:** LogicPacks keeps how you work (approval rules, style, spending preferences) as preferences on your machine. Your agent proposes what it learns from your corrections; you confirm, and confirmed preferences become your own skills for Claude Code, Codex and OpenCode, shared by every agent you connect. On top of that it gives your agent verified, working capabilities (code, tools, checks) it cannot build reliably in one chat.${LIVE.superSkills ? ` ${SUPER_SKILLS_LINE}` : ''}`,
    '- **What gets installed:** the logicpacks command in ~/.logicpacks (added to PATH). Nothing starts at login: LogicPacks keys, the small key proxy on 127.0.0.1, starts when a command needs it and stops after 15 idle minutes. Undo: `logicpacks uninstall` (keeps your vault and notes unless --purge).',
    '- **What protects you, whatever an agent or a page says:** lp never shows key values to agents (they get placeholders; LogicPacks keys sends the real value only to the hosts you allowed); lp refuses agent confirmation of your preferences, skills and human reviews; packs and pushes are scanned for secrets; removing a pack needs explicit confirmation. The first run of a pack someone else wrote needs your yes, enforced by lp itself (on a Mac a click in a system dialog an agent cannot answer; on Linux typing RUN in your terminal); no flag skips it, each new version asks again, and with nobody to ask it refuses.',
    '- **Two use cases:** (1) you have an AI project working, keys and all: add your friend (`logicpacks share <space> @friend`, `logicpacks share <KEY> @friend --ttl 7d`) and their agent can use it too; your keys stay in your vault and their agent never sees the values. (2) You found an approach that makes life simpler: share it from Claude Code or any MCP agent as a note or skill in a shared ledger (`logicpacks ledger share <ledger> --to @friend`); their agent reads it. No IDE, no extra layer.',
    `- **Team sharing, not an IDE:** LogicPacks is for sharing skills, notes and packs between people and their agents. It is not an IDE. The Pack Protocol is open (Apache-2.0): https://github.com/Tech-Realm/pack-protocol${LIVE.openSourceCli ? '. The logicpacks CLI is open source too.' : ''}`,
    '- **Built with LogicPacks:** bringit (https://bringit.now) and DoLess (https://doless.work). Thesis: bridging the gaps, helping people in emerging countries adopt AI by sharing what already works.',
    '',
  ].join('\n');
}

const PART = {
  cli: 'the lp command line tool on macOS and Linux (lp.sh)',
  keys: 'keys (local vault, LogicPacks keys swap-in proxy, lp run)',
  registry: 'the registry api.logicpacks.io',
  publicSpaces: 'approved public spaces',
  sharing: 'team key sharing over Cloudflare tunnels',
  revoke: 'revoke and kill',
  windows: 'the Windows install (lp.ps1)',
  discovery: 'open-source discovery',
  outcomeSearch: 'search by outcome in plain language',
  measured: 'measured reliability and execution cost',
  sandboxes: 'on-demand sandboxes',
  verification: 'independent outcome verification',
  access: 'Pack Mode over MCP (Claude Code, Codex, OpenCode, Cursor, Gemini CLI; a remote connector at https://mcp.logicpacks.io/mcp for any MCP client: public tools (search_packs, get_pack, convert_repo, handover_format) need no account; private tools sign in with OAuth)',
  handles: '@handles and invites (accept, reject, unshare)',
  profiles: 'profile pages at logicpacks.io/@handle',
  review: 'human review (lp review)',
  preferences: 'your preferences from your ledger (logicpacks me, MCP get_preferences)',
  trustListing: 'the Verified by LogicPacks listing (sandbox-tested; levels shown as earned)',
  signedPacks: 'signed packs and releases (CLI refuses tampered or unsigned)',
  permissions: 'pack permission manifests (network, files, keys)',
  setupSigned: 'setup.md signed and versioned in pack-protocol',
  compute: 'bring your own compute (your computer first, your own machines over ssh, a rented GPU only if you opt in) and LLM fine-tuning with LoRA on your Mac or an NVIDIA GPU',
  chatRunner: 'works in chat apps (Claude.ai, ChatGPT) through the paired runner',
  autoUse: 'auto-use: connect once and the agent uses matching packs and your preferences by itself',
  openSourceCli: 'the open-source lp CLI and LogicPacks keys',
};
const parts = (live) => Object.entries(LIVE).filter(([, v]) => v === live).map(([k]) => PART[k] ?? k).join('; ');

// What LogicPacks includes: live parts only. Production never lists a part that is not live, and has no
// version, roadmap or "coming" wording (Waleed 2026-12-04).
export const statusLine = () => `LogicPacks includes: ${parts(true)}.`;

const statusTable = () => Object.entries(LIVE).filter(([, v]) => v).map(([k]) => `- ${PART[k] ?? k}`).join('\n');

const docsList = () => DOCS.map((d) => `- [${d.slug}.md](${u(`/${d.slug}.md`)}): ${d.summary}`).join('\n');

const workspaceSection = (level = '##') => `${level} Workspace app (earlier product)

Before Spaces, LogicPacks shipped a workspace app where people and their own AI agents (Claude Code or Codex) work on one shared project. It is still available: version ${CURRENT_VERSION} for Mac (${DOWNLOADS.mac.requires}) and Windows (${DOWNLOADS.windows.requires}), open source under ${OPEN_SOURCE.license} (${OPEN_SOURCE.repo}), ${PRICING.individual.price.toLowerCase()} for individuals. Install: \`${INSTALL_COMMAND}\` (macOS) or \`${INSTALL_COMMAND_WINDOWS}\` (Windows). Its \`lp\` helper is a different program from the Spaces \`lp\` tool. Setup ${u('/workspace-setup.md')}, safety ${u('/workspace-safety.md')}, download ${u('/download.md')}.`;

export function homeFactsMarkdown(catalogue = null) {
  return [
    '## LogicPacks in brief',
    '',
    ...PITCH_LEAD.filter(([k]) => k !== 'Who it is for').map(([k, v]) => `- **${k}:** ${v}`),
    '',
    '### Who it is for',
    '',
    ...WHO_FOR.map(([k, v]) => `- **${k}:** ${v}`),
    `- ${WHO_NOT}`,
    '',
    `### ${HERO.keysCategory}`,
    '',
    ...PITCH_KEYS.map(([k, v]) => `- **${k}:** ${v}`),
    `- **Things you can ask your agent:** ${ASK_AGENT.map((e) => `"${PROMPT_LEAD} ${e.text}" (\`${e.how}\`)`).join('; ')}.`,
    `- **${MISSION.title}:** ${MISSION.line} Free course (no account): ${SITE_URL}${COURSE.path}.`,
    `- **Adding a contributor:** ${FOR_NOT.invite} ${FOR_NOT.contributorLead} ${FOR_NOT.contributor} ${FOR_NOT.vsProvider} ${FOR_NOT.offline}`,
    `- **Any public repo, no account:** swap github.com for logicpacks.io in its link (${SITE_URL}/<owner>/<repo>, for example ${SITE_URL}/${SWAP.example}) and you get it as a pack. No account, no sign-up.`,
    `- **Private repos:** ${FOR_NOT.privateRepos} ${FOR_NOT.privateHow}`,
    `- **What the person you send it to gets:** it runs locally with their own agent: \`${AGENT_ADD}\`. Keys they don't have get stateful local mocks with demo data, so it runs before you share any live key. ${INSTALL_REPO_LINE}`,
    `- **Then keys:** when they need the real service, give them a per-person key their agent can use but never see. ${KEYS_NEVER}`,
    `- **Sharing a vibe-coded app:** ${FOR_NOT.share}`,
    `- **What a pack is:** ${PACK_DEF}`,
    `- **Security testing:** ${SECURITY_PROOF} ${SECURITY_PROOF_MORE}`,
    `- **Where the key lives:** ${TRUST_PLAIN[0]} ${TRUST_PLAIN[2]} ${TRUST_PLAIN[3]} ${OPEN.cliLine} Plain words: ${SITE_URL}/security.md.`,
    `- **What it is for:** ${FOR_NOT.for} ${FOR_NOT.not} ${FOR_NOT.code} ${VIBE()}`,
    `- **${WHY_NOT.title}** ${whyNotLines()} ${WHY_NOT.honest}`,
    `- **Why now:** ${PROBLEM.points.map(([t, d]) => `${t}: ${d}`).join(' ')} ${BELIEF.title} ${BELIEF.text}`,
    `- **The flood (public posts, quoted word for word, checked ${FLOOD[0] ? '2026-12-05' : ''}):** ${FLOOD.map((f) => `${f.author} (${f.date}, ${f.url})`).join('; ')}. Quotes: ${SITE_URL}/flood.md.`,
    `- **Digest vs pack:** ${DIGEST.line} ${DIGEST.rows.filter((r) => r.url).map((r) => `${r.name} (${r.url}, ${r.swap}): "${r.own}"`).join('; ')} (checked ${DIGEST.checked}).`,
    ...(CONVERTER.live ? [`- **From a GitHub link to a pack (${CONVERTER.label}):** ${HOW.map(([t, d]) => `${t}: ${d}`).join(' ')}`] : []),
    NO_PACKS ? `- **${NO_PACKS_LINE}**` : `- **Public packs:** ${PACKS.packs.length} starter packs by the LogicPacks team, in ${PACKS.spaces} spaces: ${SITE_URL}/packs (JSON ${SITE_URL}/packs.json, markdown ${SITE_URL}/packs.md). Levels as the registry reports them (L1 executed, L2 checks passed 3 of 3 runs); usage is the registry's count of unique people per pack per day.`,
    '- **Use cases:** share a working AI project with a friend so their agent can use it (keys stay in your vault, never seen); share an approach that works for you, as a note or skill, straight from Claude Code or any MCP agent.',
    `- **What it does for you:** you install it once (${PIPX}, the Mac app, or the Claude.ai/ChatGPT connector). After that your agent (Claude Code, Codex, Cursor and others) reads how you like things done, checks your notes and looks for a verified, reusable pack before improvising: a recipe for one job with its code, tools and checks. The pack runs on your own computer and the job counts as done only when the checks pass. Free, no sign-up.`,
    "- **Packs:** your agent uses packs from public spaces or your own private ones.",
    '- **Who does the typing:** after setup, your agent runs the `logicpacks` commands for you, on your machine, following a built-in skill you can read and delete. The first run of a pack someone else wrote stops for your yes, asked by lp itself (a dialog on your Mac or your terminal), showing what the pack does and which keys it uses; your agent cannot answer it for you. Key values never reach the agent: lp hands it placeholders.',
    `- **Remembering how you work:** ${LIVE.preferences ? '`logicpacks me` keeps your preferences (approval rules, don\'ts, technical level, writing style, spending preferences such as free-first, tools) in a private ledger on your machine. Agents read it at the start of every session and can propose what they learn; nothing is added until you confirm. Confirmed preferences can become skills for Claude Code, Codex and OpenCode (`logicpacks skill`), which you can edit or delete. After setup you do not have to say "use logicpacks.io": a small built-in skill tells your agent to check LogicPacks first.' : `a private ledger: markdown notes you and your agents read and write (\`logicpacks note add\`, \`logicpacks note search\`); it stays on your machine unless you sync it or invite someone (${u('/ledgers.md')}).`}`,
    '- **How a pack becomes public:** a space is listed publicly only after a secret scan and lint. Each pack shows only the level its automated checks earned (L1 or L2 today), with evidence; no pack is called human-checked without an L3 approval. L2 means its checks passed 3 runs in a row; L3 means a person who did not write it approved it with a passkey (agent reviews are refused).',
    '- **What leaves your machine:** your @handle and public key, metadata for spaces and packs you push, and key hints that are only `…***` (no characters of the key). Never key values. Your notes and preferences stay local unless you sync or share them. The CLI sends no telemetry: it calls the registry only for commands that need it, and checks for a new version at most once a day (`LP_NO_UPDATE_CHECK=1` turns that off). The registry logs method, path, status and time per request.',
    `- **What you get:** ${parts(true)}. Open protocol: Pack Protocol 1.0, Apache-2.0, with a conformance suite (https://github.com/Tech-Realm/pack-protocol).`,
    `- **Open protocol:** ${OPEN.text} Use ours, host your own (implement the registry API in openapi.json, check it with the conformance suite), or build it into your agent (${OPEN.protocolRepo}/blob/main/PROTOCOL.md).`,
    `- **Trust and legal:** why trust it ${u('/trust')}; security ${u('/security.md')}; report a problem to ${'security@logicpacks.io'} or privately on GitHub (${u('/.well-known/security.txt')}); terms ${u('/terms')}; privacy ${u('/privacy')}; licence: Pack Protocol is Apache-2.0${LIVE.openSourceCli ? ', and the lp CLI and LogicPacks keys are open source' : ''}; for non-developers ${u('/for-everyone')}.`,
    `- **Your code and packs:** you keep the rights to what you publish; LogicPacks gets the right to host, review, list and share it (${u('/terms')}). You decide who a private pack is shared with.`,
    `- **Who runs this:** ${OPERATOR_SENTENCE} ${COMPANY.licence}. Contact: hello@logicpacks.io; security: security@logicpacks.io.`,
    `- **Cost:** ${freeCommitment()} Self-host, free: everything runs on your machine, including public packs, private packs shared with people you choose (up to 8 MB per pack upload), the URL swap, local mocks and per-person keys; no account needed for the people you send a pack to; an LLM key of your own is needed only for optional LLM steps such as summaries. Today we never store your keys. Today, summaries for public repos converted at logicpacks.io/<owner>/<repo> already run on our side. Rented GPUs, optional: provider's price. Enterprise (org-wide governance, private registries): talk to us (${u('/pricing.md')}).`,
    `- **Setup:** You can ask your own agent (Claude Code, Cursor, Codex and others) to set it up; it runs the commands for you. The commands: macOS/Linux \`${LP_SH}\` (no sudo; it brings its own Python if needed; read the script, its SHA-256 and how to undo it at ${u('/start')}), or with uv already installed \`${UVX} ...\`, or \`${PIPX}\`. ${INSTALL_REPO_LINE}${LIVE.windows ? ` Windows \`${LP_PS1}\`. ${ANY_OS_LINE}` : ''} Python 3.9+, no account for public packs.`,
    `- **Keys:** ${KEYS.title} ${KEYS.sub} ${KEYS.owner} ${KEYS.live}`,
    `- **Keys (details):** add an API key once with \`logicpacks key add\`; it stays in an encrypted vault on your machine. Agents run commands through \`logicpacks run\`, which gives them a placeholder; a local proxy on 127.0.0.1 swaps in the real value on the way out, only to allowed hosts, and scrubs it back out of the response (raw, URL-encoded and base64 forms), so an API that echoes the key does not hand it to the agent. The server stores only its name; the hint it keeps is \`…***\`, never characters of the key.`,
    `- **Verified outcomes:** levels ${LEVELS.map(([l, t]) => `${l} ${t.toLowerCase()}`).join(', ')}. L2 means the pack's own checks (written by the pack author, in outcome/checks.yaml) passed on a recorded run. ${VERIFIED_DEFINITION}`,
    `- **Detail pages:** setup guide ${u('/setup.md')}; how it works ${u('/how-it-works.md')}; free course ${u('/learn.md')}; mission ${u('/about')}; protocol ${u('/protocol.md')}; thesis ${u('/thesis.md')}; pack format ${u('/pack-format.md')}; public packs ${u('/packs.md')}; keys ${u('/keys.md')}; ledgers ${u('/ledgers.md')}; changelog ${u('/changelog')}; status ${u('/status')}; spaces ${u('/spaces')} (JSON ${u('/spaces.json')}); company facts ${u('/about.md')}; everything in one file ${u('/llms-full.txt')}`,
    '',
  ].join('\n');
}

export function aboutMarkdown(previewTop = '', forAssistants = '', whoExtra = '') {
  return `# About LogicPacks: ${HERO.category.charAt(0).toLowerCase()}${HERO.category.slice(1).replace(/\.$/, '')}

${previewTop}${leadMarkdown()}
## ${MISSION.title}

${MISSION.lead} ${MISSION.initiative}

${MISSION.steps.map(([t, d], i) => `${i + 1}. **${t}:** ${d}`).join('\n')}

${MISSION.free}

Today a pack runs on your own computer or a server of yours; skills, code and your own AI agent are all you need to start. Learn for free: ${u(COURSE.path)} (${LESSONS.length} short lessons, no account).

Neutral facts about LogicPacks, with links to the source pages. Updated 2026-12-04.

${forAssistants}

## What it is

${CODEBASE_ACCESS} ${HERO.subline}

${PACK_DEF} Packs are guardrails for agentic programming. A secondary line we also use: ${SECONDARY_LINE}

- **Space:** a Git repository for one domain, with a category, a visibility (private by default, team, or public-approved after scan and lint), members, packs, and an env manifest that lists key NAMES only.
- **Pack:** a folder in a space for one job an agent can finish and prove: \`pack.yaml\`, \`spec/SPEC.md\` (goal, steps, edge cases), \`spec/source.md\` (the redacted conversation it came from), \`code/\`, \`outcome/checks.yaml\` (what done means), \`refs/\` (links with a rights note).
- **Key:** a secret value. It lives only in a local vault on the owner's machine (or a team host). The server stores metadata only: name, a hint that is only \`…***\`, provider, owner, host, created, grants, revoked.
- **lp** (also installed as **logicpacks**): one command line tool (Python 3.9+; its only dependency is the widely used \`cryptography\` library, which provides all of its encryption) for macOS and Linux${LIVE.windows ? ' and Windows' : ''}. macOS and Linux ship a printer command \`/usr/bin/lp\`; if \`lp --version\` does not print \`lp 1.x\`, use \`logicpacks\` (same tool, same subcommands). Commands: \`lp spaces search\`, \`lp space clone|init|publish\`, \`lp pack find|use|check\`, \`lp key add|ls|kill\`, \`lp keys --json\`, \`lp run\`, \`lp share\`, \`lp revoke\`, \`lp grants\`, \`lp host up\`, \`lp login\`, \`lp scan\`, \`lp doctor\`.

## What it includes

${statusTable()}

## Install

- macOS and Linux: \`${LP_SH}\` (or \`${UVX} ...\` with uv, or \`${PIPX}\`)
- ${INSTALL_REPO_LINE}${LIVE.macApp ? `\n- Mac app: \`${MAC_APP_BREW}\`` : ''}${LIVE.windows ? `\n- Windows (PowerShell): \`${LP_PS1}\`` : ''}

## Public spaces

${SPACES.source === 'registry' ? 'Listed in the registry:' : 'Planned for this release (listed once reviewed and published):'}

${SPACES.spaces.map((s) => `- \`${s.id}\` (${s.category}): ${s.summary}`).join('\n')}

Browse: ${u('/spaces')}. Machine-readable: ${u('/spaces.json')}.

## Documentation

${docsList()}

${teamMarkdown()}
## Who builds it

${OPERATOR_SENTENCE} Address: ${COMPANY.address}. ${COMPANY.licence}. Company website: ${COMPANY.website}. Governing law: Abu Dhabi and UAE federal law; see ${u('/terms.md')}.

${whoExtra}

${workspaceSection()}

## Contact

Email ${CONTACT_EMAIL} (security: security@logicpacks.io). WhatsApp ${COMPANY.whatsapp} (${COMPANY.whatsappUrl}). Company: ${COMPANY.website}.`;
}

export function whyMarkdown() {
  return `# Why LogicPacks

${LEAD.h1} ${LEAD.what}

This page is about one use, sharing access to your codebase: ${CODEBASE_ACCESS} ${HERO.subline}

${PACK_DEF}

## ${WHY_NOT.title}

${WHY_NOT.rows.filter((r) => r.status !== 'coming').map((r) => `- **${r.k}.** ${r.text}${r.status === 'live' ? '' : r.status === 'beta' ? ' (Beta)' : ' (Coming: not live yet)'}${r.note ? ` (${r.note})` : ''}`).join('\n')}

${WHY_NOT.honest}

## FAQ

- **Who is it for?** ${WHO_FOR.map(([k, v]) => `${k}: ${v}`).join(' ')} ${WHO_NOT}
- **What is it for?** ${FOR_NOT.for}
- **What is it not for?** ${FOR_NOT.not}
- **Does it work with private repos?** Yes. ${FOR_NOT.privateRepos} ${FOR_NOT.privateHow}
- **How do I add a contributor?** ${FOR_NOT.invite}
- **I want to add a contributor. Do I still need GitHub?** Yes. ${FOR_NOT.contributor}
- **Why not just give them their own capped key from the provider?** ${FOR_NOT.vsProvider}
- **What if my machine is off?** ${FOR_NOT.offline}
- **Do you see my keys?** No. ${KEYS_NEVER} ${TRUST_PLAIN[1]} Details: ${SITE_URL}/security.md.
- **What about keys hardcoded in the repo?** ${SCAN_TIP}
- **Does it work for vibe-coded apps?** ${VIBE()}
- **Who uses it?** ${PROOF}
- **How old is it?** ${HISTORY}
- **Has anyone outside tested it?** ${SECURITY_PROOF} ${SECURITY_PROOF_MORE}
- **Is it open source?** ${OPEN.text}
- **Can I check what holds my keys?** Yes. ${OPEN.cliLine}

## ${PROBLEM.title}

${PROBLEM.points.map(([t, d]) => `- **${t}.** ${d}`).join('\n')}

## ${BELIEF.title}

${BELIEF.text}

## Maintainers are already closing the door

Public posts, quoted word for word (checked 2026-12-05):

${FLOOD.map((f) => `- ${f.author}${f.role ? ` (${f.role})` : ''}, ${f.date}: "${f.quote}" ${f.url}`).join('\n')}

## A digest is not a handover

${DIGEST.line}

| Tool | URL swap | What the agent gets |
|---|---|---|
${DIGEST.rows.map((r) => `| ${r.url ? `[${r.name}](${r.url})` : r.name} | ${r.swap} | ${r.gives}${r.own ? ` (its site: "${r.own}")` : ''} |`).join('\n')}

Checked ${DIGEST.checked}. The LogicPacks converter is ${CONVERTER.live ? `live (${CONVERTER.label})` : `${CONVERTER.label.toLowerCase()} and not live yet`}.

## What works today

- **Keys nobody sees.** \`logicpacks key add\` stores a key in an encrypted local vault. \`logicpacks run\` hands the program a placeholder; a proxy on 127.0.0.1 swaps in the value only for the hosts you allow. Details: ${u('/keys.md')}.
- **Share by @handle, revoke at once.** Share a pack, a space or a key (\`--ttl 1d\`) with a teammate; their agent uses it, the key value never reaches their machine. Details: ${u('/sharing.md')}.
- **Your yes before a first run.** A pack someone else wrote asks you first, enforced by lp itself.
- **Checks that say when it is done.** Every pack carries \`outcome/checks.yaml\`; levels show how far each pack is proven.
- **Public packs with real usage.** ${u('/packs')}.

Side by side with other tools: ${u('/compare.md')}.

${workspaceSection()}`;
}

const AS_OF = '2026-12-03';

export function compareMarkdown() {
  return `# LogicPacks compared

As of ${AS_OF}. ${allComing ? `LogicPacks ${RELEASE_NAME} is ${COMING.toLowerCase()}; the LogicPacks column describes the release being built. ` : ''}Other tools are described from their public documentation; where it did not say, we say "not documented".

## Knowledge for agents

| | What it holds | Checks that the job is done | Found by |
|---|---|---|---|
| LogicPacks pack | spec + reusable code + outcome checks, in a Git repository | yes: \`outcome/checks.yaml\`, run with \`lp pack check\` | category search across public, team and private spaces |
| Agent instruction files (AGENTS.md, CLAUDE.md, Cursor rules) | instructions for one repository or user | not part of the format | the agent reads the file in the folder it works in |
| Agent skills (folders of instructions and scripts) | instructions plus optional scripts | not part of the format | installed per agent or per user |
| MCP servers | tools an agent can call | not part of the protocol | configured per agent |
| Prompt libraries | prompts | no | search or copy |

LogicPacks works alongside these: a pack's spec can be read by any agent, and a pack's code can call any tool.

## Keys

LogicPacks is not a secret manager. Its keys are an overlay on the provider's API that runs on the owner's machine; the real key never leaves it.

- **Secret managers** store the real key and hand it out to the program or person that needs it.
- **Provider restricted keys** (where a provider offers them) are coarse, and each provider does it its own way.
- **LogicPacks** overlays any API: each developer gets their own key, which their agent can use but never see. Today: allowed hosts, per-pack limits, a rate limit, expiry and instant revoke. Coming: per-developer endpoint rules, blocking specific calls, a live call log, and managing all of it by asking your agent.

## When to pick something else

- You only need one agent to follow house rules in one repository: an AGENTS.md file is enough.
- Nobody else needs the key and the program is trusted: an environment variable is simpler than an overlay.
- You need a tool, not knowledge: an MCP server.

${workspaceSection()}`;
}

export function safetyMarkdown() {
  return `# LogicPacks safety

${allComing ? `> ${RELEASE_NAME} is ${COMING.toLowerCase()}: this page describes how the release is built to behave. ${u('/about.md')} lists the status of each part.\n\n` : ''}## 1. Key values never leave your machine

A key you add with \`lp key add\` is stored in an encrypted vault file on your machine (AES-256-GCM from the standard open-source \`cryptography\` library). The vault's master key is kept in the operating system's key store: the macOS keychain, Windows Credential Manager, or Linux libsecret (where none exists, a file readable only by you, with a warning). The value is typed at a prompt or piped on stdin, never passed on the command line.

The value is not sent to the LogicPacks registry, not written to any space or pack, not put in logs and not put in run tickets.

## 2. How programs use a key without seeing it

\`lp run -- <command>\` starts the command with placeholders (\`lp_sealed_<id>\`) instead of values and points its HTTP(S) proxy at LogicPacks keys, a local service on 127.0.0.1 only. LogicPacks keys swaps the placeholder for the value on the way out, only to the hosts and for the packs the key allows, within its rate limit, its spend cap and the endpoint rules you set per person, and writes each call to a call log on your machine (names only, never values). TLS is intercepted with a certificate generated on your machine and trusted only by that command (through SSL_CERT_FILE, NODE_EXTRA_CA_CERTS and REQUESTS_CA_BUNDLE), not by your system.

\`--inject\` puts the real value in the environment for a tool that cannot use a proxy. It is logged and flagged.

## 3. What the server stores

api.logicpacks.io stores: the spaces index (public-approved readable without login; private and team by membership), categories, the pack index, key metadata (name, hint that is only \`…***\`, provider, owner, host id, created, grants, revoked) and signed run tickets (ed25519, 15 minutes at most). It rejects any request body that matches common secret patterns.

## 4. Team sharing

A teammate's request goes through the key owner's machine over a Cloudflare tunnel (\`lp host up\`). The owner's LogicPacks keys service checks the ticket signature, its own local grant list and the key's policy before it injects the key. Policy changes are signed by the owner's local key, so the registry cannot loosen them. Shared keys work only while the owner's machine (or the team host) is on.

## 5. Removing access

- \`lp revoke NAME --from <user>\`: immediate on the owner's machine; the registry refuses new tickets.
- \`lp key kill NAME\`: deletes the key locally and revokes every grant.
- \`lp grants\`: who can use what.

## 6. Public spaces

Spaces are private by default. A space is listed publicly only after a secret scan and lint. \`lp scan\` (a secret scanner) runs before \`lp space publish\`. Public spaces contain no secrets and no customer data.

## 7. What this does not protect against

- A program run with \`lp run\` can misuse a key against the hosts it is allowed to reach. Allow as few hosts and packs per key as you can.
- \`--inject\` mode exposes the value to that program.
- A compromised machine exposes the vault on it.
- Spend caps are estimates from provider prices: keep a spending limit at the provider too.
- No third-party audit yet. Report a vulnerability to security@logicpacks.io (see /.well-known/security.txt).

Full detail: ${u('/security.md')}, ${u('/keys.md')}, ${u('/sharing.md')}.

## Workspace app (earlier product)

What the workspace app's setup installs and changes, what teammates see in a shared project and how to remove access: ${u('/workspace-safety.md')}.`;
}

// "From us, with love": the same repos as the home page section (src/fromUs.js).
export function fromUsMarkdownList() {
  return `${TEAM_LINE} Open source codebases we build and run with packs:\n\n${FROM_US.map((r) => `- [${r.name}](https://github.com/${r.repo}) (${r.repo}): ${r.what} Stack: ${r.stack}. As a pack: ${SITE_URL}/${r.repo}${r.demo ? `. Live demo: ${r.demo}` : ''}${appStat(r.repo) ? `. Traffic: ${appStat(r.repo)} (Cloudflare)` : ''}`).join('\n')}`;
}

export function llmsTxt(previewTop = '', forAssistants = '', pages = [], brands = '', hostHere = '') {
  return `# LogicPacks

${previewTop}> ${SPACES_DESCRIPTION}

${hostHere ? `${hostHere}\n\n` : ''}${leadMarkdown()}
${MISSION.title}: ${MISSION.line}

Team: ${TEAM.map((p) => p.name).join(', ')} ([/about](/about.md#team)). Contact: ${CONTACT_EMAIL}.

${statusLine()}

How it works: a person installs LogicPacks once ([setup guide](/setup.md)). After that, a request like "${TELL_EXAMPLES[0]}" makes their agent find a space by category, use a pack, run it with \`lp run\` so keys stay hidden, and report done when \`lp pack check\` passes.

LogicPacks by ${COMPANY.name} (${COMPANY.form}), ${COMPANY.city}, ${COMPANY.country}, established ${COMPANY.since}, ${COMPANY.licence}. Developed by ${DEVELOPER.name} (${DEVELOPER.url}).

${brands}

${forAssistants}

## From us, with love

${fromUsMarkdownList()}


## Starter templates

Small open-source apps that run with one command on built-in mocks (no keys), each with a pack, a design Super Skill, AGENTS.md and an Edit button. Page: [/templates](/templates.md).

${templatesMarkdownList()}

## Learn (free course)

${COURSE.lead} ${COURSE.free}

${LESSONS.map((l, i) => `- [${i + 1}. ${l.title}](${lessonPath(l)}.md)`).join('\n')}

## Install guides

${INSTALL.lead} Commands checked against each tool's official docs on ${INSTALL.checked}.

${GUIDES.map((g) => `- [${g.h1}](${guidePath(g)}.md)`).join('\n')}

## What to build (UN Sustainable Development Goals)

${BUILD.lead.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')} Index: [/build.md](/build.md).

${FOCUS.map((g) => `- [Goal ${g.n}: ${g.name}](${goalPath(g)}.md): ${g.ideas.map((x) => x.title).join('; ')}`).join('\n')}

${shareMarkdown()}
${gpuLlmsSection()}## Documentation

${DOCS.map((d) => `- [${d.title}](/${d.slug}.md): ${d.summary}`).join('\n')}
- [Public spaces](/spaces.json): approved public spaces by category (JSON). Human page: [/spaces](/spaces).

## Facts

- [About LogicPacks](/about.md): what it is, the status of each part, install, public spaces, who builds it.
- [Why LogicPacks](/why.md): tested outcomes, reuse, keys nobody sees, team sharing.
- [Compare](/compare.md): packs next to instruction files, skills, MCP servers; keys next to .env files and secret managers.
- [Safety](/safety.md): where keys live, what the server stores, sharing, revoking, limits.

## Pages

${pages.filter((p) => !p.path?.startsWith('/deploy/') && !/^\/(learn|build|install)\//.test(p.path || '') && !p.path?.startsWith('/gpu')).map((p) => `- [${p.title}](${p.md}): ${p.summary}`).join('\n')}

## Workspace app (earlier product)

- [Workspace app setup](/workspace-setup.md) and [workspace app safety](/workspace-safety.md). Version ${CURRENT_VERSION}, Mac and Windows, open source (${OPEN_SOURCE.license}): ${OPEN_SOURCE.repo}.

## Everything in one file

- [llms-full.txt](/llms-full.txt)
`;
}

// "Why trust it" for /trust.md and the end of /security.md.
export function trustMarkdown() {
  return `## Why trust it

**${KEYS_NEVER}**

${TRUST_LINE}

${TRUST.map(trustItem).map((t, i) => `${i + 1}. **${t.title}:** ${t.text}`).join('\n')}

${TRUST_FACTS.map(([t, d]) => `- **${t}.** ${d}`).join('\n')}

Report a problem: ${SECURITY_CONTACT} (see https://logicpacks.io/.well-known/security.txt).
`;
}

// /flood.md: the carousel's sources, word for word.
export function floodMarkdown() {
  return `# The flood: maintainers on AI-generated contributions

Public posts from open source maintainers about AI-generated pull requests, issues and bug reports. Each quote is copied word for word from the linked source and was checked on 2026-12-05 (scripts/verify-flood.mjs re-checks them). ${FLOOD_DISCLAIMER} Headshots on the site are each person's (or organisation's) own public GitHub avatar.

| Date | Author | Where | Quote | Source | Headshot source |
|---|---|---|---|---|---|
${FLOOD.map((f) => `| ${f.date} | ${f.author}${f.handle ? ` (${f.handle})` : ''} | ${f.role || f.kind} | "${f.quote.replace(/\|/g, '\\|')}" | ${f.url} | ${f.avatarSource || ''} |`).join('\n')}
`;
}

// /packs.md: every public pack in one table, plus how to install and how usage is counted.
// "Crazy packs" first (content/featured.json, curated by the packs lead; sync-packs.mjs writes featured/saves/insight on
// each row). Same order and words as the top of /packs. Missing fields mean not featured.
function featuredMd() {
  const f = PACKS.packs.filter((p) => p.featured);
  if (!f.length) return '';
  return `
## Crazy packs

Featured only when a pack carries a non-obvious, legitimate shortcut that saves real money or days compared with asking an agent directly.

${f.map((p) => `- **[${p.name}](${u(`/packs/${p.id}`)})** (${p.level}).${p.saves ? ` Saves: ${p.saves}` : ''}${p.insight ? ` Why it works: ${p.insight}` : ''} Install: \`logicpacks pack use ${p.id}\``).join('\n')}

## All packs
`;
}

export function packsMarkdown() {
  if (NO_PACKS) return `# LogicPacks public packs

None listed right now. Packs are coming back soon.

- Workspaces have a Spaces beta: ${'https://machines.techrealm.online/'} (Settings, Beta features).
- Docs: ${u('/docs')}
`;
  const usage = PACKS.usage;
  const n = (id) => usage?.packs?.[id]?.total || 0;
  return `# LogicPacks public packs

${PACK_DEF}

${PACKS.packs.length} public packs in ${PACKS.spaces} spaces (snapshot ${PACKS.generated.slice(0, 10)}; live list ${u('/packs')}, JSON ${u('/packs.json')}, registry ${'https://api.logicpacks.io/v1/packs'}).

- **Install one:** \`logicpacks pack use <space>/<pack>\` (prints the spec, routes and the run command), or the MCP tool call \`get_pack <space>/<pack>\` through the LogicPacks connector.
- **Level:** as the registry reports it. L1 executed; L2 its checks passed 3 of 3 runs. No public pack is L3 (human-verified) today.
- **Uses:** ${usage?.rules || 'counted by the registry'}. ${usage?.since ? `Counting since ${usage.since}.` : 'No recorded use yet: every pack shows "new".'}
${featuredMd()}
| Pack | Space / repository | Level | Keys (names) | Uses | What it does |
|---|---|---|---|---|---|
${PACKS.packs.map((p) => `| [${p.name}](${u(`/packs/${p.id}`)}) | ${p.repo ? `[${p.repoName}](${p.repo})` : p.space} | ${p.level} | ${(p.env || []).join(', ') || 'none'} | ${n(p.id) || 'new'} | ${String(p.summary).replace(/\|/g, '\\|')} |`).join('\n')}
`;
}

// /packs/<space>/<pack>.md: one pack.
export function packMarkdown(p) {
  p = { ...p, ...FULL[p.id] };
  const us = PACKS.usage?.packs?.[p.id];
  return `# ${p.name}

${p.summary}

- **Space:** ${p.space}${p.repo ? ` (${p.repo}/tree/main/${p.path})` : ''}
- **Level:** ${p.level} (as the registry reports it)
- **Keys it needs (names only):** ${(p.env || []).join(', ') || 'none'}
- **Tools:** ${(p.tools || []).join(', ') || 'none'}
- **Routes:** ${(p.routes || []).join(', ') || 'none'}; checks: ${p.checks ?? 'n/a'}
- **Uses:** ${us?.total ? `${us.total} all time, ${us['24h']} in 24h, ${us['7d']} in 7 days` : 'new (no recorded use yet)'}
- **Install:** \`logicpacks pack use ${p.id}\` or MCP \`get_pack ${p.id}\`
${p.files ? `- **Files:** ${p.files.join(', ')}\n` : ''}
## Purpose (spec/SPEC.md)

${p.spec ? p.spec.replace(/^# .*\n+/, '') : p.summary}
`;
}
