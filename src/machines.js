// /machines: LogicPacks Machines (persistent dev machines over plain ssh). Single source for the page, its markdown twin
// and the terms (/machines/terms). Numbers match deployd/machines.py on hand/machines (logicpacks-spaces).
import { FREE_TIER_NOTICE, PAID_TIER_WAITLIST, PAID_TIER_NOTE } from './computeNotice';

export const FRONT = 'ssh -p 2200 m.logicpacks.io';

export const MACHINES = {
  title: 'A Linux machine of your own, over plain ssh',
  lead: 'One command, nothing to install: every Mac, Linux and Windows 10+ computer has ssh. Your ssh key is your login. Files, installs and history stay between visits; snapshot, restore and archive whenever you like.',
  notice: FREE_TIER_NOTICE,
  notice2: 'Free machines run on community hardware in Pakistan. Expect outages; snapshot often.',
  paid: PAID_TIER_WAITLIST,
  paidNote: PAID_TIER_NOTE,
  start: [
    [FRONT, 'First time: pick a handle, type yes, and you are in a fresh machine (about 5 seconds). Next time: the same machine.'],
    [`${FRONT} python3 -c "print(42)"`, 'Any command runs in your machine. Add -t for tools that need a terminal: ssh -t -p 2200 m.logicpacks.io htop'],
    [`ssh -p 2200 -L 8000:localhost:8000 m.logicpacks.io`, 'Reach a port of your machine from your computer (ssh -R works the other way).'],
    ['ssh-keygen -t ed25519', 'No ssh key yet? Run this once (press Enter 3 times), then connect again.'],
  ],
  commands: [
    ['new [image|snapshot] [--size small|medium|large] [--name N]', 'a new machine'],
    ['new github.com/owner/repo', 'a new machine with the repo cloned (logicpacks add --clone)'],
    ['ls · credits · images · whoami · help', 'your machines, credits and images'],
    ['snapshot [name] · snapshots · restore <snapshot>', 'instant snapshots (copy-on-write); the last 3 automatic ones on session end are kept too'],
    ['archive [machine] · restore <machine>', 'compress a machine to archive storage and bring it back'],
    ['stop · start · rm <machine> · size <size>', 'stopped machines cost nothing; deleting keeps your named snapshots'],
    ['ports · ports add 22', 'the direct ssh port for VS Code / Cursor Remote-SSH (ssh -p 4xxxx dev@m.logicpacks.io)'],
    ['web · jupyter · code', 'a one-time sign-in link to your machines in the browser (machines.techrealm.online, or logicpacks.io/m): terminal, VS Code, Jupyter, OpenCode (Claude Code and Codex on the ai image), snapshots and files'],
    ['keys · keys add', 'add another computer\'s ssh key to your account'],
    ['ssh -p 2200 <machine>@m.logicpacks.io', 'straight into a named machine'],
  ],
  images: [
    ['base', 'Ubuntu 24.04, git, curl, build-essential, tmux, vim, python3, uv, the LogicPacks CLI (signed in as you), OpenCode with its free model'],
    ['python', 'base + a Python 3.12 venv on PATH: pip, uv, Jupyter Lab, IPython, numpy, pandas, requests, FastAPI'],
    ['node', 'base + Node 22 LTS, npm, pnpm, bun and a Vite + React starter'],
    ['fullstack', 'python + Node 22, SQLite, a Postgres client and a local Redis'],
    ['data', 'python + DuckDB, Polars, PyArrow and a local Postgres server'],
    ['ai', 'python + PyTorch (CPU), transformers, Ollama with qwen2.5:0.5b, Claude Code and Codex (bring your own login), OpenCode'],
    ['cyber', 'for learning and authorised testing: nmap, sqlmap, nikto, gobuster, ffuf, hydra, John the Ripper (jumbo), tshark, radare2, mitmproxy, pwntools, Metasploit (msfconsole), SecLists. Practice targets on the machine itself after `lab start`: http://dvwa.lab (DVWA, editable in ~/lab/dvwa), http://juice.lab:3000 (Juice Shop), target.lab; practice hashes and a report template in ~/lab. Web and DNS only outbound.'],
  ],
  sizes: [
    ['small', '0.5 vCPU, 512 MB RAM, 10 GB disk', '1 credit an hour'],
    ['medium', '1 vCPU, 1 GB RAM, 15 GB disk', '2 credits an hour'],
    ['large', '2 vCPU, 2 GB RAM, 25 GB disk (students, when capacity allows)', '4 credits an hour'],
  ],
  credits: [
    'Same credits as LogicPacks Deploy. A machine uses credits only while it runs; a stopped machine costs nothing.',
    'A machine stops by itself after 30 minutes with no ssh session and no work (busy CPU counts as work); any ssh brings it back in about a second.',
    'A new key starts as a guest: 1 small machine, 20 hours a month, no public ports. Linking it to a LogicPacks Deploy account (with lp 1.0.22) gives the free tier: 200 hours a month, 3 machines, public ports.',
    'Storage (disks, snapshots, archives) is free up to 5 GB (3 GB for guests), then 1 credit per GB a day. Machines unused for 14 days are archived automatically and come back with restore.',
    'At zero credits machines stop and are never deleted.',
  ],
  agentsSoon: 'With lp 1.0.22 (next release): logicpacks machine up for agents and scripts, and the same as MCP tools. Until then everything works over ssh.',
  agents: [
    ['uvx logicpacks@latest machine up', 'agents and scripts: a machine, its ssh command and a VS Code config (--from python, --repo github.com/o/r, --json)'],
    ['machine_up · machine_ssh_info · machine_snapshot · machine_restore · machine_list', 'the same as MCP tools in logicpacks mcp'],
  ],
};

export const MACHINE_TERMS = [
  'No crypto mining, spam or bulk email, phishing, malware, open proxies or VPNs, scanning or attacking systems you do not own or have written permission to test, or anything illegal in Pakistan.',
  'Outbound limits per machine: about 10 Mbit/s each way and a cap on new connections per second; mail ports (25, 465, 587, 2525), IRC and known mining-pool ports are blocked; machines from the cyber image reach only the web and DNS. Abuse ends your account.',
  `${FREE_TIER_NOTICE} No uptime promise: the machines are home-hosted in Pakistan on solar and battery. Snapshot often and keep anything important somewhere else too.`,
  'Each machine is an isolated sandbox (gVisor) on its own network; it cannot reach our network, other machines or the server itself. We can stop or suspend any machine at any time to protect the service or others.',
  'We store your handle, your ssh public keys, your machines, snapshots and archives, credit use and the IP address of new sign-ups (to limit abuse). Your LogicPacks token inside your machine is yours and is revoked when the machine is deleted.',
  'Credits cannot be bought and have no cash value. Early access: limits, sizes and credit amounts can change.',
  'Contact: hello@logicpacks.io or WhatsApp +1 713 632 2262.',
];
