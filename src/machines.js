// /machines: LogicPacks Machines (persistent dev machines over plain ssh). Single source for the page, its markdown twin
// and the terms (/machines/terms). Numbers match deployd/machines.py on hand/machines (logicpacks-spaces).
import { FREE_TIER_NOTICE, PAID_TIER_WAITLIST, PAID_TIER_NOTE } from './computeNotice';
import { MONTHLY_HOURS } from './hosted.js';

// The ssh front door. Change the port here only (2200 today; plain 22 once the second IPv4 lands).
export const MACHINE_HOST = 'm.logicpacks.io';
export const MACHINE_PORT_ARGS = '-p 2200';
export const FRONT = `ssh ${MACHINE_PORT_ARGS} ${MACHINE_HOST}`;
// Three ways in, shown the same everywhere we tell people how to connect (2026-12-10): the one line (makes a key if you
// have none, keeps a small helper in ~/.logicpacks, connects through the closest edge), plain ssh, the browser.
export const ONE_LINE = 'curl -fsSL https://ssh.logicpacks.io | sh';
export const ONE_LINE_WINDOWS = 'irm https://ssh.logicpacks.io/ps | iex';
export const BROWSER_URL = 'https://logicpacks.io/m';
export const CONNECT_WAYS = [
  { label: 'One line', cmd: ONE_LINE, note: 'Mac and Linux' },
  { label: 'One line', cmd: ONE_LINE_WINDOWS, note: 'Windows PowerShell' },
  { label: 'ssh', cmd: FRONT, note: 'any computer with ssh' },
  { label: 'Browser', href: BROWSER_URL, note: 'nothing to install' },
];
// -t lets a first-time key answer the handle and terms prompt (Machines agent, 2026-12-05).
const FRONT_T = `ssh -t ${MACHINE_PORT_ARGS} ${MACHINE_HOST}`;

// Launch cards on the home page (Waleed 2026-12-05: "can u have machines provisioned here, so commands to provision and
// a link"). Live-only: each command was tested over ssh by the Machines agent on 2026-12-05.
// Browser button: per-tool flag. Flip `browserLive` to true only when the Machines agent confirms that `browserUrl` gets a
// SIGNED-OUT visitor into that tool end to end. Confirmed 2026-12-05 (fresh browser, guest Start in the tab): terminal,
// cyber, claude, codex, jupyter, python; opencode (2026-12-06, the terminal app in 12 s).
// Held: T3 Code (no card). OpenCode: starts over ssh; a chat with its free model is not yet confirmed, so no model claim.
const BROWSER_VIA_SSH = `In the browser: ${FRONT} web prints a one-time sign-in link.`;
// What "free" means for a visitor who clicks a card (live 2026-12-25: deployd/mlimits.py, LPM_MONTHLY=1: guest = 1 small
// workspace, active hours per UTC calendar month from hosted.js MONTHLY_HOURS). Keep in step with setup.md.
export const GUEST_FREE = { hours: MONTHLY_HOURS.guest, size: 'small' };
export const FREE_LINE = `Free: a ${GUEST_FREE.size} Linux workspace, ${GUEST_FREE.hours} active hours a month, no card, no sign-up form.`;
// Pop-up terminal (Waleed 2026-12-05: "when u click it opens terminal in browser right there as a pop up"). It uses the
// Machines agent's embed (<lp-machine run=… source="home"> from EMBED_SCRIPT; the embed draws the terms, the outage note
// and the Start button itself). Flip `popupLive` per tool only when the Machines agent confirms that tool works for a
// SIGNED-OUT visitor through the embed; until then that card keeps the command panel. Confirmed 2026-12-05 (fresh guest,
// Start, connected, returning reload): terminal, cyber, python (IPython), opencode (terminal app; a chat turn answered
// with no login), claude and codex (their sign-in screens), jupyter (2026-12-06: connected in 51 s, retry fix).
export const EMBED_SCRIPT = 'https://machines.techrealm.online/embed.js';
export const fullTabUrl = (run) => `https://logicpacks.io/m?run=${run}`;
export const LAUNCH_TOOLS = [
  { id: 'opencode', name: 'OpenCode', sub: 'open-source AI agent, sign in', sprite: 'bot', cmd: `${FRONT_T} opencode`, next: BROWSER_VIA_SSH, browserUrl: fullTabUrl('opencode'), browserLive: true, run: 'opencode', popupLive: false, startNote: 'OpenCode is starting (the first time takes about 30 s)…' },
  { id: 'terminal', name: 'Terminal', sub: 'a fresh Linux box', sprite: 'terminal', cmd: FRONT_T, next: 'Or Open in browser: press Start there, no ssh needed.', browserUrl: fullTabUrl('terminal'), browserLive: true, run: 'terminal', popupLive: true },
  { id: 'python', name: 'Python', sub: 'Python 3.12, uv, pandas', sprite: 'snake', cmd: `${FRONT_T} new python`, next: BROWSER_VIA_SSH, browserUrl: fullTabUrl('python'), browserLive: true, run: 'python', popupLive: true },
  { id: 'jupyter', name: 'Jupyter', sub: 'JupyterLab in a tab', sprite: 'notebook', cmd: `${FRONT_T} jupyter`, next: 'Prints a one-time link that opens JupyterLab in your browser.', browserUrl: fullTabUrl('jupyter'), browserLive: true, run: 'jupyter', popupLive: true },
  { id: 'cyber', name: 'Cyber lab', sub: 'DVWA, Juice Shop, nmap', sprite: 'shield', cmd: `${FRONT_T} new cyber`, next: 'Then run lab start for practice targets. Learning and authorised testing only.', browserUrl: fullTabUrl('cyber'), browserLive: true, run: 'cyber', popupLive: true },
  { id: 'gpu', name: 'GPU', sub: 'grant or bring your own', sprite: 'gpu', rare: true, href: '/gpu' },
];

export const MACHINES = {
  title: 'A Linux workspace of your own, over plain ssh',
  lead: 'One command, nothing to install: every Mac, Linux and Windows 10+ computer has ssh. Your ssh key is your login. Files, installs and history stay between visits; snapshot, restore and archive whenever you like.',
  notice: FREE_TIER_NOTICE,
  notice2: 'If the main server goes down, cloud servers take over. Snapshot often.',
  paid: PAID_TIER_WAITLIST,
  paidNote: PAID_TIER_NOTE,
  connect: CONNECT_WAYS,
  start: [
    [FRONT, 'First time: pick a handle, type yes, and you are in a fresh workspace (about 5 seconds). Sometimes it first asks for a quick check: open the link it shows in a browser and the ssh window carries on by itself. Next time: the same workspace.'],
    [ONE_LINE, 'The fastest way in: straight to a shell in your workspace. It makes an ssh key if you have none and connects through the edge closest to you. Windows PowerShell: ' + ONE_LINE_WINDOWS],
    [`${FRONT} python3 --version`, 'Any command runs in your workspace (same on Mac, Linux and Windows). A command with quotes: wrap it in single quotes on Mac/Linux, e.g. \'python3 -c "print(42)"\'. Add -t for tools that need a terminal: ssh -t -p 2200 m.logicpacks.io htop'],
    [`ssh -p 2200 -L 8000:localhost:8000 m.logicpacks.io`, 'Reach a port of your workspace from your computer (ssh -R works the other way).'],
    ['ssh-keygen -t ed25519', 'No ssh key yet? Run this once (press Enter 3 times), then connect again.'],
  ],
  commands: [
    ['new [image|snapshot] [--size small|medium|large] [--name N]', 'a new workspace'],
    ['new github.com/owner/repo', 'a new workspace with the repo cloned (logicpacks add --clone)'],
    ['ls · credits · images · whoami · help', 'your workspaces, credits and images'],
    ['snapshot [name] · snapshots · restore <snapshot> · snapshots rm <name>', 'instant snapshots (copy-on-write); the last 3 automatic ones on session end are kept too. new --from <snapshot> starts another machine from one. In the browser: the Snapshots tab of each machine'],
    ['archive [workspace] · restore <workspace>', 'compress a workspace to archive storage and bring it back'],
    ['stop · start · rm <workspace> · size <size>', 'stopped workspaces use no compute credits; deleting keeps your named snapshots'],
    ['ports · ports add 22', 'the direct ssh port for VS Code / Cursor Remote-SSH (ssh -p 4xxxx dev@m.logicpacks.io)'],
    ['web · jupyter', 'a one-time sign-in link to your workspaces in the browser (machines.techrealm.online, or logicpacks.io/m): terminal, Jupyter, Multiplayer Coding, snapshots and files. VS Code in the browser is coming soon; VS Code or Cursor on your computer connect over Remote-SSH (ports add 22)'],
    ['keys · keys add', 'add another computer\'s ssh key to your account'],
    ['ssh -p 2200 <workspace>@m.logicpacks.io', 'straight into a named workspace'],
  ],
  images: [
    ['base', 'Ubuntu 24.04, git, curl, build-essential, tmux, vim, python3, uv, the LogicPacks CLI (signed in as you), OpenCode with its free model'],
    ['python', 'base + a Python 3.12 venv on PATH: pip, uv, Jupyter Lab, IPython, numpy, pandas, requests, FastAPI'],
    ['node', 'base + Node 22 LTS, npm, pnpm, bun and a Vite + React starter'],
    ['fullstack', 'python + Node 22, SQLite, a Postgres client and a local Redis'],
    ['data', 'python + DuckDB, Polars, PyArrow and a local Postgres server'],
    ['ai', 'python + PyTorch (CPU), transformers, Ollama with qwen2.5:0.5b, Claude Code and Codex (bring your own login), OpenCode'],
    ['cyber', 'for learning and authorised testing: nmap, sqlmap, nikto, gobuster, ffuf, hydra, John the Ripper (jumbo), tshark, radare2, mitmproxy, pwntools, Metasploit (msfconsole), SecLists. Practice targets on the machine itself after `lab start`: http://dvwa.lab (DVWA, editable in ~/lab/dvwa), http://juice.lab:3000 (Juice Shop), target.lab; practice hashes and a report template in ~/lab. Web, DNS and ping only outbound.'],
  ],
  sizes: [
    ['small', '1 vCPU, 1 GB RAM, 10 GB disk', 'least credits'],   // the server's SIZES (deployd/machines.py) since 12-06 (e2e r2-site-machines-sizes-mismatch); medium/large 1:2:4 since 12-29
    ['medium', '2 vCPU, 2 GB RAM, 20 GB disk', 'uses credits 2x as fast'],
    ['large', '4 vCPU, 4 GB RAM, 40 GB disk (students, when capacity allows)', 'uses credits 4x as fast'],
  ],
  credits: [
    'Same credits as LogicPacks Deploy. A workspace uses compute credits only while it runs; a stopped workspace uses none (only what it stores counts toward storage, below).',   // r2-site-machines-storage-cost-contradiction
    'A workspace stops by itself after 30 minutes with no ssh session and no work (busy CPU counts as work); any ssh brings it back in about a second.',
    `A new key starts as a guest: 1 small workspace, ${MONTHLY_HOURS.guest} active hours a month (UTC calendar month; asleep time does not count), no public ports. Signing in (Google or an email code on logicpacks.io/access) gives more workspaces and public ports. Workspaces: invite code or add credits.`,
    'Storage counts what you store (your files in workspaces, snapshots and archives), not the size of the disk or the system image, so a fresh 10 GB workspace counts almost nothing. It is free up to 5 GB (3 GB for guests), then 1 credit per GB a day. Stopped workspaces are archived automatically after 14 days (7 for guests) and come back with restore.',
    'At zero credits workspaces stop and are never deleted.',
  ],
  agentsSoon: 'With lp 1.0.22 (next release): logicpacks machine up for agents and scripts, and the same as MCP tools. Until then everything works over ssh.',
  agents: [
    ['uvx logicpacks@latest machine up', 'agents and scripts: a machine, its ssh command and a VS Code config (--from python, --repo github.com/o/r, --json)'],
    ['machine_up · machine_ssh_info · machine_snapshot · machine_restore · machine_list', 'the same as MCP tools in logicpacks mcp'],
  ],
};

// Durability, not uptime (trust plan H1, Waleed-approved 2026-12-06). Each line checked against the Machines notes:
// janitor stops at zero credits and never deletes; auto snapshot on session end (last 3 kept); planned-stop warns every
// terminal 6 min ahead with 5/2/1 min reminders (less in a power emergency), then snapshot + stop; auto-archive after
// 7 days stopped for guests, 14 for accounts; archives are never purged today. If guest archive/purge rules change
// (abuse work: 3 days + purge after 30), update the guest line here in the same change.
export const MACHINE_DURABILITY = [
  'Your files are never deleted because you ran out of credits: at zero credits a workspace stops and waits for you.',
  'Every session end takes an automatic snapshot (the last 3 are kept), on top of the snapshots you make yourself.',
  'Before a planned stop, every open terminal gets a warning about 6 minutes ahead, with reminders at 5, 2 and 1 minute; then each workspace is snapshotted and stopped. In a power emergency the warning can be shorter.',
  'Stopped workspaces are archived, not deleted: after 7 days for guests and 14 days with an account. The restore command brings one back, and archives stay restorable for at least 30 days.',
  'If our main server goes down, cloud servers take over for signed-in people. Workspaces made there are temporary; your own workspaces come back with the main server.',
];

export const MACHINE_TERMS = [
  'No crypto mining, spam or bulk email, phishing, malware, open proxies or VPNs, scanning or attacking systems you do not own or have written permission to test, or anything illegal.',
  'Outbound limits per workspace: about 10 Mbit/s each way and a cap on new connections per second; mail ports (25, 465, 587, 2525), IRC and known mining-pool ports are blocked; workspaces from the cyber image reach only the web, DNS and ping. Abuse ends your account.',
  `${FREE_TIER_NOTICE} No uptime promise. Snapshot often and keep anything important somewhere else too.`,
  'Each workspace is an isolated sandbox (gVisor) on its own network. We can stop or suspend any workspace at any time to protect the service or others.',
  'We store your handle, your ssh public keys, your workspaces, snapshots and archives, credit use and the IP address of new sign-ups (to limit abuse). Your LogicPacks token inside your workspace is yours and is revoked when the workspace is deleted.',
  'Credits have no cash value. Pay as you go credits are bought in Billing and never expire; a refunded or disputed payment takes its credits back. Early access: limits, sizes and credit amounts can change.',
  'Contact: hello@logicpacks.io or WhatsApp +1 713 632 2262.',
];
