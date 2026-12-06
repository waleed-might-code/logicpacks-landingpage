// /leaderboard: "tokens spent building with AI". One source for the page, its live markdown twin
// (functions/_leaderboard.js), /leaderboard.json and llms.txt.
// Rules: the board shows only what the registry returns (no seeded or invented rows). The one seeded entry is our own
// team's totals, labelled "Official LogicPacks team" and self-reported. The anti-cheat copy says plainly that
// self-reported numbers cannot be made cheat-proof. No em dashes.

export const API = 'https://api.logicpacks.io';

// Live-only: `logicpacks stats` / the push_stats MCP tool ship in the next CLI release (branch hand/leaderboard).
// Flip to true once that release is on PyPI (uvx logicpacks@latest stats --help works); until then no page tells
// anyone to run them. The board and the registry checks are live either way.
export const PUSH_LIVE = true; // lp 1.0.22 on PyPI (verified by the release agent, 2026-12-06)
// Waleed 2026-12-06 (after an outside review): no public ranking for now. /leaderboard 301s to /build#share, its nav and
// footer links and the home counter are gone, and /leaderboard.md|.json are not served. PUSH_LIVE stays: people can still
// contribute their usage. Flip BOARD_PUBLIC to bring the page back.
export const BOARD_PUBLIC = false;
export const SHARE = {
  title: 'Share your AI-for-good',
  post: 'Built something with AI that helps people around you? Post it on social with #LogicPacks so others can find it and learn from it.',
  push: 'Using AI for good? Add your token usage to the shared count. `stats push` shows exactly what it sends and asks first. No public ranking.',
  cmds: ['uvx logicpacks@latest login --handle <your-name>', 'uvx logicpacks@latest stats push'],
};
// "Shipped" (trust plan M2): public repos named with `stats project add --sdg` that a person on our team checked runs.
// Real entries only; empty until the first one is checked. {name, repo, sdg, checked: 'YYYY-MM-DD'}
export const SHIPPED = [];
export const SHIPPED_EMPTY = 'Nothing here yet. A project shows up once its public repo is named with `logicpacks stats project add "<name>" --repo <url> --sdg <1-17>` and a person on our team has checked that it runs.';
export function shareMarkdown() {
  const push = PUSH_LIVE ? ['', SHARE.push, '', '```sh', ...SHARE.cmds, '```'] : [];
  return [`## ${SHARE.title}`, '', SHARE.post, ...push, ''].join('\n');
}
export const PUSH_NOT_YET = 'Pushing your own totals needs the `logicpacks stats` command, which is not in a public release yet. Until it is, the board holds only our own team\'s entry.';

export const BOARD = {
  title: 'Leaderboard: tokens spent building with AI',
  lead: 'How many tokens people spend with AI coding agents to build things that fix problems around them. Pushed from local agent logs by the people themselves, opt-in, with a preview of exactly what is sent.',
  rankLine: 'Ranked by tokens without cache reads (input + output + cache writes). Cache reads are shown second: on our own logs they were about 30 times everything else, and they are easy to farm.',
  defaultLine: 'Default view: Linked repo and Verified tokens only. Self-reported tokens have their own tab.',
};

export const JOIN = {
  intro: 'Push your own totals (free; needs uv, see [Install](/install/python-uv)):',
  cmds: [
    'uvx logicpacks@latest login --handle <your-name>',
    'uvx logicpacks@latest stats push',
  ],
  after: 'The first command makes a free LogicPacks account on this machine. `stats push` shows exactly what would be sent and asks before sending. Agents can do the same with the `push_stats` MCP tool, which returns the preview first.',
  link: [
    'uvx logicpacks@latest stats project add "<project name>" --repo https://github.com/<you>/<repo> --sdg <1-17>',
    'uvx logicpacks@latest stats github',
  ],
  linkAfter: 'Name the project in the folder you work in, add its public repo and, if it fits, its [UN SDG](/build). `stats github` proves your GitHub login with a public gist signed by your LogicPacks key, using your own `gh`; no GitHub token is sent or stored.',
};

export const SENT = [
  'Per project, UTC day and tool (Claude Code, Codex): input, output, cache-write and cache-read token counts, and the number of turns.',
  'Each turn\'s message id as a salted hash (20 hex characters), only so the same turn is never counted twice.',
  'For projects you name: the name, a public GitHub repo URL and an SDG number.',
  'Never sent: prompts, code, replies, file or folder paths, model names or raw message ids. Your logs stay on your machine.',
];

export const TIERS = [
  ['Verified', 'Tokens measured by LogicPacks infrastructure (key host, relay or deploy), not reported by you. No LogicPacks service reports token counts yet, so this tier is empty today.'],
  ['Linked repo', 'You proved your GitHub login, and a public repo you named has your commits on the same UTC day. Commit dates are set by whoever commits, so this is evidence of real work, not proof of the token count.'],
  ['Reported', 'Self-reported from your local logs and signed by your LogicPacks key. Shown on its own tab.'],
];

export const HONEST = {
  title: 'How we keep it honest, and what we cannot promise',
  lead: 'Self-reported numbers cannot be made fully cheat-proof: anyone who controls their own computer can write a fake log file. So we layer checks, show where every token came from, and rank by default only tokens with outside evidence.',
  checks: [
    '**Signed.** Every push is signed with your device key (Ed25519, the same LogicPacks identity used for everything else), carries a one-time nonce and is valid for five minutes. Totals edited after signing, or a replayed submission, are refused.',
    '**Counted once.** Each turn is identified by a salted hash of its message id. A turn already counted, from another of your machines or by anyone else, is dropped.',
    '**Plausible.** Days in the future or before 2025, and turn counts that do not match the hashes, are refused, as are buckets over per-turn ceilings. Days over 200 million tokens without cache reads, over 20,000 turns, or with more output than input are held for review and not ranked.',
    '**Add-only.** A day can only grow; nothing is rewritten or lowered. A late addition to an older day from a machine that already pushed is held for review. Pushes are rate limited.',
    '**One account per GitHub login.** Proven with a public gist signed by your key. We never ask for or store a GitHub token.',
    '**Moderated in public.** Anyone can report an entry. Moderators can hide it or release held days, and every action is in the [public audit log](https://api.logicpacks.io/v1/leaderboard/audit).',
  ],
};

export const TEAM_NOTE = 'The one entry we added ourselves is our own team\'s totals, labelled "Official LogicPacks team": self-reported from our own machines\' agent logs, de-duplicated, and not ranked on the default view.';

export const PERIODS = [['week', 'This week'], ['month', 'Last 30 days'], ['all', 'All time']];
export const VIEWS = [['default', 'Linked + Verified'], ['reported', 'Reported']];
export const BYS = [['person', 'People'], ['project', 'Projects']];

export function fmtTokens(n) {
  if (!Number.isFinite(n)) return '0';
  if (n >= 1e9) return `${(Math.floor(n / 1e7) / 100).toFixed(2)}B`;
  if (n >= 1e6) return `${(Math.floor(n / 1e4) / 100).toFixed(2)}M`;
  if (n >= 1e3) return `${(Math.floor(n / 10) / 100).toFixed(2)}k`;
  return String(n);
}

const strip = (s) => s.replace(/\*\*/g, '');

// The live markdown twin (/leaderboard.md, and /leaderboard with Accept: text/markdown).
export function boardMarkdown(boards, base = 'https://logicpacks.io') {
  const out = [`# ${BOARD.title}`, '', BOARD.lead, '', BOARD.rankLine, BOARD.defaultLine, ''];
  for (const b of boards) {
    const label = `${PERIODS.find((p) => p[0] === b.period)?.[1] ?? b.period}, ${b.by === 'project' ? 'projects' : 'people'}, ${VIEWS.find((v) => v[0] === b.view)?.[1] ?? b.view}`;
    out.push(`## ${label}`, '', `Days ${b.since} to ${b.to} (UTC).`, '');
    if (b.view === 'default') for (const r of b.reference || []) out.push(`Reference, not ranked here (self-reported): ${r.label}. ${fmtTokens(r.tokens)} tokens without cache reads (${fmtTokens(r.tokens_with_cache)} with).`, '');
    if (!b.rows?.length) {
      out.push('No entries in this view yet.', '');
      continue;
    }
    out.push('| # | Who | Tokens (no cache reads) | With cache reads | Tier | Days |', '|---|---|---|---|---|---|');
    for (const r of b.rows.slice(0, 50)) {
      const who = b.by === 'project' ? `${r.project?.name || r.project?.slug} (@${r.handle}${r.project?.sdg ? `, SDG ${r.project.sdg}` : ''})` : r.official ? `${r.display || r.handle} (official team, self-reported)` : `@${r.handle}${r.github ? ` (github: ${r.github})` : ''}`;
      out.push(`| ${r.rank} | ${who} | ${fmtTokens(r.tokens)} | ${fmtTokens(r.tokens_with_cache)} | ${r.badge} | ${r.days} |`);
    }
    out.push('');
  }
  out.push(`## Trust tiers`, '', ...TIERS.map(([t, d]) => `- **${t}:** ${d}`), '');
  out.push(`## ${HONEST.title}`, '', HONEST.lead, '', ...HONEST.checks.map((c) => `- ${c}`), '', TEAM_NOTE, '');
  out.push('## What a push sends', '', ...SENT.map((s) => `- ${s}`), '');
  if (!PUSH_LIVE) out.push('## Join', '', PUSH_NOT_YET, '');
  else out.push('## Join', '', strip(JOIN.intro).replace('[Install](/install/python-uv)', `[Install](${base}/install/python-uv)`), '', '```sh', ...JOIN.cmds, '```', '', JOIN.after, '', '```sh', ...JOIN.link, '```', '');
  out.push(`JSON: ${base}/leaderboard.json?period=week|month|all&by=person|project&view=default|reported. Audit log: ${API}/v1/leaderboard/audit.`, '');
  return out.join('\n').replace(/\]\(\//g, `](${base}/`);
}
