import { MAIL, TALK } from './talk.js';
// /gpu: live GPU prices, the three honest ways to get a GPU, the grant form and the GPU terms.
// Waleed 2026-12-05: community-served GPUs, provider prices shown hourly; grants (up to about 1 hour) for selected people,
// reviewed in under 24 hours as a target; pay your provider directly with your own account; or no GPU (Deploy).
// Truth rules: no "free GPUs for everyone", no markup claims, no paid "we bill you" option (payments are a separate project).
import snapshot from '../public/gpu-prices.json';
import { GPU_GRANTS_LIVE } from './release';
import { PAID_TIER_NOTE, PAID_TIER_WAITLIST, STATUS_URL } from './computeNotice';

export { PAID_TIER_NOTE, PAID_TIER_WAITLIST, STATUS_URL };

export const PRICES_SNAPSHOT = snapshot;
export const PRICES_URL = '/api/gpu-prices';
export const GPU_API = 'https://deploy.logicpacks.io/v1/gpu';

// What is verified live. Flip each only after it works end to end from production URLs.
//   prices: the edge price feed (no account, no key)
//   grants: the web form + status page against deploy.logicpacks.io (deployd gpu.py on the node)
//   cli:    `logicpacks gpu ...` is in the released logicpacks on PyPI
//   deploy: /deploy is live (link it then)
export const GPU_LIVE = { prices: true, grants: GPU_GRANTS_LIVE, cli: true, deploy: true }; // cli: lp 1.0.22 on PyPI; deploy: /deploy live (2026-12-06)

export const CREDIT_UNIT = 'GPU credits are GPU time: a bigger card uses them faster';
export const DEFAULT_CREDITS = 60;
// One wording for the grant everywhere (e2e 28 Dec: pages said 1 hour vs 2 hours a run, 'fast' vs 'mid-range' GPU).
// The server: one grant GPU at a time, one launch never longer than 120 minutes (deployd LPD_GPU_MAX_MINUTES).
export const GRANT_RUN_LIMIT = 'One GPU at a time, up to 2 hours a run';
export const GRANT_TIME = 'over an hour on an RTX 4090 at today\'s prices, longer on a smaller card';
export const GRANT_GPUS = ['RTX 3060', 'RTX A4000', 'RTX 4060 Ti', 'RTX 3090', 'RTX 4090', 'RTX A6000', 'L40S'];
// Not for everyone: these can be asked for, and we assign them per account (ask_gpus in the launcher's GET /v1/gpu/config).
export const ASK_GPUS = ['RTX 3080', 'RTX 4080', 'RTX 5060 Ti', 'RTX 5070 Ti', 'RTX 5080', 'RTX 5090', 'RTX A5000', 'A100 PCIE', 'A100 SXM4', 'H100 PCIE', 'H100 SXM', 'H100 NVL', 'H200', 'H200 NVL', 'B200'];
// /gpu?gpu=RTX%205090#apply opens the form with that card; anything that is not on the lists stays "any".
export const askedGpu = (search) => { const g = new URLSearchParams(search).get('gpu'); return GRANT_GPUS.includes(g) || ASK_GPUS.includes(g) ? g : 'any'; };
// lp is what a launch gets without --image (r2-gpu-default-image-lp-undocumented): the standard setup, PyTorch 2.11 on CUDA 12.8
export const DEFAULT_IMAGE = ['lp', 'the standard setup: PyTorch 2.11, CUDA 12.8; used when you leave out --image'];
export const IMAGES = [
  DEFAULT_IMAGE,
  ['pytorch', 'PyTorch 2.5.1, CUDA 12.4, cuDNN 9'],
  ['cuda', 'CUDA 12.4 + cuDNN runtime, Ubuntu 22.04'],
  ['comfyui', 'ComfyUI on PyTorch (UI over an SSH tunnel)'],
  ['ollama', 'Ollama on CUDA (API over an SSH tunnel)'],
];

// The honest free-tier notice (shared wording in src/computeNotice.js is for Deploy; GPUs are not on our hardware, so the
// cached-copy part does not apply). The CLI prints the same text on the first grant launch (lp/gpu.py GPU_NOTICE).
export const GPU_FREE_NOTICE = 'Grant GPUs run on independent GPU cloud hosts. Free compute comes with free risks: a host can fail to start or drop mid-run, and a box keeps nothing after it stops, so copy your results off as you go.';

export const COMPUTE_LINE = 'Free to start: apply for a GPU grant (60 GPU credits by default) or bring your own provider account.';

export const GPU_PAGE = {
  title: 'GPUs for builders',
  lead: 'Rent a community GPU by the hour from your own provider account, or apply for a GPU grant for your idea. Grants go to selected people.',
  sourceLine: 'Prices from independent GPU cloud providers',
  payLine: 'Pay your provider directly (bring your own account), apply for a grant, or add pay as you go credits.',
};

export const WAYS = [
  {
    id: 'byo',
    n: '01',
    title: 'Bring your own provider account',
    body: 'Rent on your own GPU cloud account. Add its key once (the machines guide shows how). Your key stays in your local LogicPacks vault and is never sent to us. You set a spend cap and an hour limit, the box stops itself at the limit, and you pay the provider directly.',
    cmds: ['logicpacks machine config allow_rent true', 'logicpacks gpu launch --gpu 4090 --hours 1 --max-credits 100'],
  },
  {
    id: 'grant',
    n: '02',
    title: 'Apply for a GPU grant',
    body: `Tell us your idea and link your GitHub. We aim to review within 24 hours. An approved grant adds GPU credits (${CREDIT_UNIT}; the default ${DEFAULT_CREDITS} credits is ${GRANT_TIME}). ${GRANT_RUN_LIMIT}. The GPU runs through our server, uses credits per started minute, rounded up to a whole credit at the end (at least 1 credit a run), and stops at zero or at your time limit.`,
    cmds: ['logicpacks gpu grant apply --idea "..." --github https://github.com/<you>', 'logicpacks gpu grant status', 'logicpacks gpu launch --grant <id> --gpu 3090 --hours 1'],
  },
  {
    id: 'cpu',
    n: '03',
    title: 'No GPU needed',
    body: 'Most web apps and APIs do not need a GPU. LogicPacks Deploy runs backends without one: invite code or add credits. Students: ask for a student invite code.',
    cmds: [],
  },
];

export const SAFETY = [
  'Every box stops itself: an hour limit on your own account, and on grants a per-minute credit meter plus a hard time limit enforced by our server and by a guard on the box.',
  `Images come from an allowlist (${IMAGES.map(([k]) => k).join(', ')}). No custom images on grant GPUs.`,
  'No crypto mining. A guard on every grant box ends the box within about 20 seconds when a known miner starts, and we can withdraw the grant.',
  'You bring your own SSH key. We never see your private key.',
  'Our provider key never leaves our server. Grant launches go through our server, which holds it as an infrastructure secret; it is never sent to you or to the box.',
  'Grant GPUs log usage: who launched, which GPU, price, start, end and credits used. Nothing inside your box is read.',
  'When no more grant GPUs can start on a day, new launches wait until 00:00 UTC.',
  MAIL ? 'Your status and our messages are on the status page. We mail you only if you confirm an email.' : TALK ? 'Your status and our messages are on the status page.' : 'We do not email or message applicants. Your status is on the status page and in the CLI.',
];

export const GPU_TERMS = [
  'GPU grants are for building: learning, research, open-source and products you are making. They are given to selected people at our discretion.',
  'Not allowed on any GPU we provide: crypto mining or any proof-of-work, password or hash cracking, attacks on other systems, scanning, spam, content that is illegal where you or the provider are, or content that sexualises minors.',
  'A box that breaks these terms can be ended at once, its grant withdrawn and the account suspended. Grant credits have no cash value and cannot be bought, sold or moved.',
  'Boxes are temporary. Anything on a box is deleted when it stops. Copy your results off before your time or credits run out.',
  'Each grant GPU launch includes 100 GB of traffic, or 25 GB on some machines. Downloads and uploads count together. You see the limit of the machine before you confirm the launch, and a warning at 50% and 80%. At the limit billing stops. Where we save your results, the job stops, the results are saved and the box ends. Elsewhere you have 30 minutes to copy your files off; then the box ends and everything on it is deleted. Saving and copying count too: at 150% of the limit the box ends at once, even within those 30 minutes or when not everything is saved yet.',
  'We log usage of grant GPUs (account, GPU, price, start, end, credits). We do not read what is inside your box.',
  'GPUs come from independent GPU cloud providers. Availability and speed vary; we promise no uptime. If a box fails to start, nothing is billed.',
  'With your own provider account, you are the provider\'s customer: their terms and prices apply, and you pay them directly. Your key stays on your machine.',
  // r2-site-grants-terms-contradictions: two programs, two answers; /grants says its own requests have no fixed answer time
  'We aim to review GPU grant applications (this form) within 24 hours. That is a target, not a guarantee. The other grants on /grants are read by a person and have no fixed answer time.',
];

export const FAQ = [
  ['Do I need a card for a grant?', 'No. A grant needs no card, no invoice and no GPU cloud account of your own. When the credits run out, the GPU stops and nothing is charged.'],
  ['Is this free GPUs for everyone?', `No. It is free to start: a grant gives selected people GPU credits (${DEFAULT_CREDITS} by default, ${GRANT_TIME}), and anyone can rent with their own provider account at the provider's price.`],
  ['What is a GPU credit?', `${CREDIT_UNIT}. The meter runs per started minute while the box is running, rounded up to a whole credit at the end (at least 1 credit a run), and the box stops when credits reach zero.`],
  ['Can I pay LogicPacks for GPU time?', 'Yes. Sign in and add pay as you go credits at logicpacks.io/access/?credits=1: $5, $25 or any amount up to $500, with the card fee shown before you pay. They never expire, and a GPU uses them per started minute while it runs, rounded up to a whole credit at the end (at least 1 credit a run). Or pay your provider directly, or apply for a grant.'],
  ['Which GPUs can a grant use?', `${GRANT_GPUS.join(', ')}, from verified hosts with reliability of at least 98%. You can ask for a bigger or newer card in the same form; we assign those per account.`],
];

export const fmtCredits = (x) => (x == null ? '-' : `${Number(x).toFixed(1)}`);
export const minutesFor = (credits, creditsH) => (creditsH ? Math.floor(credits / (creditsH / 60)) : 0);
