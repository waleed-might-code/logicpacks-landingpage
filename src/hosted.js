import { CHANCE, MAIL, NO_MAIL, TALK } from './talk.js';
import { PAID } from './paidPlan.js';
import LIVE_POOL from './planPool.json';
import { poolLine, snapOk } from './planPoolLive.js';
// What the hosted product gives, and how grants work. One source for /pricing, /grants.md and the checks on
// landing/grants/index.html (tests/unit/hosted.test.jsx compares the text). Read from the live code on 2026-12-19:
//   workspaces: deployd machines.py SIZES, maccess.py PLANS (google), mcap.py GUEST_MIN, SIGNED_MIN x factor 0.5 to 2, 24 h window
//   apps: lpdeploy.py TIERS; sign-up credits: registry access_defaults; Free plan: aibudget ai_tiers, freeplan.py, pool.py
//   grants: registry access.py access_request / _decide / _grant, deployd gpu.py (apply, launch, check_caps)
//   example prices: gateway ledger (Nano Banana Lite 4.4, Seedance Mini 7.27 a second at 480p), GPU median prices of that day
// No dollars here (the $1 plan's price lives in paidPlan.js), and no review times: there is no rule for them in the code.
export const CHECKED = '19 December 2026';
export const ACCESS = 'https://logicpacks.io/access';

// Workspace time, one source. The launcher counts active hours per calendar month (deployd/mlimits.py DEFAULT) once its
// LPM_MONTHLY switch is on for everyone; until then the 24 hour window (mcap.py) is what people get. Flip MONTHLY_LIVE with that
// release, never before: the page must say what the product does today.
export const MONTHLY_LIVE = true;
export const MONTHLY_HOURS = { guest: 10, free: 40, paid: 200, grant: 160 };   // active hours a month (an idle, asleep workspace does not count)
const hours = (t) => `${MONTHLY_HOURS[t]} active hours a month`;
export const TIME = MONTHLY_LIVE
  ? { guest: hours('guest'), free: hours('free') + ' on the Free plan, unlocked with an invite code, or pay as you go credits', paid: hours('paid'), grant: hours('grant') + ' of plan time while the grant lasts (it comes back each month), plus workspace credits (these do not refill)' }
  : { guest: '15 minutes in 24 hours', free: 'Workspaces: invite code or add credits.', paid: 'Same as Free', grant: 'Same as Free, plus workspace credits' };
// Free = compute only, the $1 plan = everything (Waleed 2026-12-23): no AI tokens or credits on Free or for guests.
export const PLANS = ['Guest', 'Free', PAID.name + ' · invite only (founder code)', 'Grant'];   // invite-only during launch (Waleed 2026-12-24)
// The $1 month is one balance, moved with Rebalance (Waleed 2026-12-24). Each "or" is the whole month on that one thing, rounded down, at
// the defaults (Default model, Creative Studio's preselected image and video, an RTX 4090, a small workspace). No money, no suppliers.
// The numbers come from the registry's live plan at build time (scripts/sync-plan-pool.mjs -> planPool.json) and /pricing
// refreshes them on load; these are only the fallback (coordinator 2026-12-24: every public number follows the price). GPU minutes
// are exact, as the registry computes them (Waleed 29 Dec). The fallback is Waleed's 86: at or under what the registry gives at the
// live RTX 4090 price (93 at $0.483 an hour on 30 Dec), so a failed fetch never shows more GPU minutes than we give.
export const POOL_FALLBACK = { tokens: '940 million', images: 67, video_seconds: 55, gpu_minutes: 86, compute_hours: 150 };
export const POOL_EQ = snapOk(LIVE_POOL) ? { tokens: LIVE_POOL.tokens, images: LIVE_POOL.images, video_seconds: LIVE_POOL.video_seconds, gpu_minutes: LIVE_POOL.gpu_minutes, compute_hours: LIVE_POOL.compute_hours } : POOL_FALLBACK;
export const POOL_LINE = poolLine(POOL_EQ);
export const PLAN_ROWS = [
  ['How you get it', 'Open a workspace. No sign-in.', 'Sign in with Google or an email code, then use an invite code or add credits.', 'With a founder invite code, during launch. ' + PAID.how, 'Apply on your access page. A person decides.'],
  ['What it is', 'A quick try', 'Compute only: workspaces, terminal, editor and deploys. Or use your own AI key', 'Everything: coding AI, Creative Studio and more time', 'What a person gives for a project: GPU, workspace hours, AI, images and video, or months of the paid plan'],
  ['Workspace time', TIME.guest, TIME.free, TIME.paid, TIME.grant],
  ['Workspaces', '1', '1', '1', '1'],
  ['Sizes', 'Small', 'Small or medium', 'Small or medium', 'Small or medium'],
  ['AI, images and video', 'None', 'Your own key, or pay as you go', POOL_LINE, 'What the grant gives'],
  ['GPU credits', 'None', 'With a grant, or pay as you go', 'From the month\'s balance, a grant, or pay as you go', '60 by default'],
  // deploy rule (a0604, 6bd2e7a): apps sleep when idle and wake on visit; the paid plan has one always-on app included
  ['Deployed apps', 'None', '3, wake on visit (always-on by spending hours)', '3 apps, 1 always-on (included)', '3'],
];
// deployd/machines.py SIZES (Waleed 29 Dec): 1:2:4 in CPU, memory and disk, like the credits an hour.
export const PLAN_NOTE = 'Small: 1 vCPU, 1 GB RAM, 10 GB disk, 1 workspace credit an hour. Medium: 2 vCPU, 2 GB RAM, 20 GB disk, 2 credits an hour. Large (students, when capacity allows): 4 vCPU, 4 GB RAM, 40 GB disk, 4 credits an hour. No card for guests, invite codes or grants.';

export const BUYS = [
  ['AI tokens', 'Multiplayer Coding, OpenCode, your managed key and your apps.', 'On the paid plan, part of the month\'s one balance: up to 940 million on Default. No daily limit.'],
  // r5-billing-video-estimate-36-vs-31, r2-billing-gpu-credit-rate-three-ways: the registry's plan rates (pool about: video 31, RTX 4090 46-53 an hour, 28-29 Dec); no single GPU figure, it moves daily
  ['Creative credits', 'Images and video.', 'An image uses about 5 credits. A 5 second video uses about 31. Other models can use more.'],
  ['GPU credits', 'A rented GPU, used per started minute, rounded up to a whole credit at the end (at least 1 credit a run).', 'An RTX 4090 uses about 45 to 55 credits an hour, as GPU prices move from day to day; the GPU tab and Billing show today\'s rate before you start.'],
  ['Workspace credits', 'Time for workspaces and apps, after any time your plan includes.', '1 credit is 1 hour of a small workspace. Medium uses 2 an hour.'],
];
export const REBALANCE = 'On the paid plan, AI, images and video use the month\'s one balance as you go. Rebalance moves what you have not used to GPU or extra workspace hours, up to 10 times a day. What is left ends with the month. Credits from grants stay in the type they were given for.';

export const ZERO = [
  ['Workspaces', 'They stop. Your files are kept. Start again when your plan\'s time comes back, or add credits.'],
  ['Apps', 'They sleep. Nothing is deleted. They can wake when you have time or credits again.'],
  ['Coding, images and video', 'New requests are refused until you have credits.'],
  ['GPUs', 'The GPU server is deleted, with the files on it. Copy your results off first.'],
];
export const ZERO_NEXT = 'What to do next: wait for your plan\'s time to come back, add pay as you go credits, get the paid plan for AI, enter a code, or ask for a grant.';

// ---- grants
export const GIVES = [
  ['Coding tokens', '450,000', 'For OpenCode, your managed key and your apps.', 'Once per account.'],
  ['Creative credits', 'Up to 2,000', 'An image uses about 5. A 5 second video uses about 31.', 'Up to 500 a day. We set the amount for each request.'],
  ['GPU credits', '60 by default', 'Over an hour on an RTX 4090, longer on a smaller card. The GPU tab shows the price per hour before you start.', 'One GPU at a time, up to 2 hours a run.'],
  ['Workspace credits', '1 credit = 1 hour', 'A small workspace or a small app, after any time your plan includes.', 'No daily limit. We set the amount for each request.'],
  ['The paid plan', '1 to 12 months', 'Everything in the paid plan, its monthly balance included, without paying.', 'We set the months for each request.'],
];
export const GIVES_NOTE = 'With a grant, your coding, images and video share one daily limit: 500 creative credits, or 2,250,000 tokens. If you reach it, it opens again at 00:00 UTC and you keep your credits.';
export const NEED = [
  'A LogicPacks account with a verified email. Sign in with Google or an email code.',
  'A sentence about what you will use it for.',
  'For the GPU form: your idea in 30 to 2,000 characters, a GitHub link, and how long you need, from 15 to 60 minutes.',
];
// A grant costs the person nothing (Waleed 2026-12-20). Shown on the page and in grants.md.
export const NO_COST = [
  ['No card', 'We never ask for a payment method for a grant.'],
  ['No bill', 'No invoice, no auto-recharge and no paid fallback. When credits run out, the work stops.'],
  ['No GPU cloud account', 'Grant GPUs run on our account. You bring only an SSH key.'],
  ['Nothing to publish', 'We do not ask for branding, a post or a case study.'],
];
// Only in grants.md: what AI agents ask us before they apply for someone.
export const FOR_AGENTS = [
  ['Use the form, not email', 'Apply at logicpacks.io/access, or at logicpacks.io/gpu#apply for a GPU. An email does not start a request.'],
  ...(MAIL ? [['Email', 'Optional. Give your person\'s email only with their OK: we mail a confirm link, then when we reply or decide. Without one, keep the status link and look there.']] : []),
  ...(TALK ? [['Email and LinkedIn', `Both optional. ${CHANCE} Add them only with your person's OK: "email" is its own field, the LinkedIn link goes in the text.`]] : []),
  ...(TALK ? [['Questions', 'Read and write on the request\'s status link, or POST {"id": "<id>", "action": "read"} or {"id": "<id>", "action": "write", "body": "..."} to https://api.logicpacks.io/v1/web/access/talk. No sign-in: the id is the key, so keep it private.']] : []),
  ['Who agrees', 'Applying means accepting the terms at logicpacks.io/terms, and the GPU terms for a GPU. Ask the person you work for first.'],
  ['Where', 'Any country. There is no deadline to apply or to claim.'],
  ['Both grants', 'One person can ask for coding tokens and GPU credits at the same time.'],
  ['Which models', 'Coding tokens run on DeepSeek by default, through OpenCode or your managed key. They are not Claude or OpenAI API credit.'],
  ['Claude Code and Codex', 'API credits for these are a separate program, by request and limited. No amount is promised.'],
  ['GPU software', 'PyTorch, CUDA, ComfyUI or Ollama. You can ask for an RTX 3060, RTX A4000, RTX 4060 Ti, RTX 3090, RTX 4090, RTX A6000 or L40S. Bigger or newer cards are assigned per account.'],
  ['Not guaranteed', 'A person decides on every request. One GPU at a time, and files are deleted when it stops.'],
];
export const CAN = [
  'Anyone with a LogicPacks account. You do not need the Free plan or an invite.',
  'One account per mailbox.',
];
export const CANNOT = [
  'Guests, except on the GPU form. You need an account to use the GPU credits.',
  'Throwaway or unverified email addresses.',
  'Paused accounts. Send an unblock request first.',
  'Crypto mining, spam or attacks on other people\'s systems.',
];
export const STEPS = [
  ['Apply', 'Open logicpacks.io/access, pick a credit type and tell us why. You can have one request waiting per type.'],
  ['Review', 'A person reads every request. We do not have a fixed answer time.'],
  ['Decision', 'It shows on your access page. GPU form requests have their own status link. ' + NO_MAIL],
  ['Credits arrive', 'Tokens and creative credits work at once. Workspace and GPU credits take about a minute, after you have opened a workspace.'],
  ['Use them', 'Workspaces and apps use any time your plan includes first, then credits.'],
  ['Rebalance', 'On the paid plan, this moves what you have not used of the month\'s balance to GPU or extra workspace hours. Grant credits stay in their own type.'],
];
export const EXPIRES = [
  ['Grant credits', 'No expiry date today.'],
  ['Pay as you go credits', 'They never expire. Your monthly plan is used first, then these credits.'],
  ['Paid plan balance', 'What is left ends with the month. The Free plan is compute only and has no credit balance.'],
  ['Plan time', 'Workspace time your plan includes. Unused time does not carry over.'],
  ['Signed-in workspace', 'Renew it every 7 days with one click. If you miss it, it stops and your files are kept.'],
];
export const RENEWS = [
  ['Does a grant renew?', 'No. Grants do not renew by themselves, and there is no monthly top-up.'],
  ['What comes back?', 'Only what your plan includes, each month: workspace time, and on the paid plan the month\'s balance. Grants do not refill.'],
  ['When can I ask again?', 'As soon as your last request of that type is answered. The form gives coding tokens once per account. For more, write to hello@logicpacks.io.'],
  ['What do you look at?', 'Your reason and the amount. For the GPU form, your idea and your GitHub.'],
];
