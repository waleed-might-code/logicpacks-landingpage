// What the hosted product gives, and how grants work. One source for /pricing, /grants.md and the checks on
// landing/grants/index.html (tests/unit/hosted.test.jsx compares the text). Read from the live code on 2026-12-19:
//   workspaces: deployd machines.py SIZES, maccess.py PLANS (google), mcap.py GUEST_MIN, SIGNED_MIN x factor 0.5 to 2, 24 h window
//   apps: lpdeploy.py TIERS; sign-up credits: registry access_defaults; Free plan: aibudget ai_tiers, freeplan.py, pool.py
//   grants: registry access.py access_request / _decide / _grant, deployd gpu.py (apply, launch, check_caps)
//   example prices: gateway ledger (Nano Banana Lite 4.4, Seedance Mini 7.27 a second at 480p), GPU median prices of that day
// No dollars here, and no review times: there is no rule for them in the code.
export const CHECKED = '19 December 2026';
export const ACCESS = 'https://logicpacks.io/access';

export const PLANS = ['Guest', 'Signed in', 'Free plan', 'Pro'];
export const PLAN_ROWS = [
  ['How you get it', 'Open a workspace. No sign-in.', 'Sign in with Google or an email code.', 'Invite only. Join the waitlist.', 'Coming soon'],
  ['Workspace time', '15 minutes in 24 hours', '1.5 to 6 hours in 24 hours, depending on how busy we are. Plus 30 workspace credits, once.', 'Same as signed in', 'Not set yet'],
  ['Workspaces', '1', '1', '1', 'Not set yet'],
  ['Sizes', 'Small', 'Small or medium', 'Small or medium', 'Not set yet'],
  ['Coding tokens', 'None', 'With a grant', '150,000, up to 50,000 a day', 'Not set yet'],
  ['Creative credits', 'None', 'With a grant', '280, up to 140 a day', 'Not set yet'],
  ['GPU credits', 'None', 'With a grant', 'With Rebalance or a grant', 'Not set yet'],
  ['Deployed apps', 'None', '3', '3', 'Not set yet'],
];
export const PLAN_NOTE = 'Small: 1 vCPU, 1 GB RAM, 10 GB disk. Medium: 1 vCPU, 1 GB RAM, 15 GB disk. No card for any of these. The Free plan is given once. If many people join at once, new plans can start smaller.';

export const BUYS = [
  ['Coding tokens', 'AI coding with OpenCode, your managed key and your apps.', 'The Free plan\'s 150,000 tokens last three days at the daily limit.'],
  ['Creative credits', 'Images and video.', 'An image uses about 5 credits. A 5 second video uses about 36. Other models can use more.'],
  ['GPU credits', 'A rented GPU, used per started minute.', `An RTX 4090 uses about 47 credits an hour, an RTX 3060 about 8 (${CHECKED}).`],
  ['Workspace credits', 'More time after your free daily time, for workspaces and apps.', '1 credit is 1 hour of a small workspace. Medium uses 2 an hour.'],
];
export const REBALANCE = 'Rebalance moves unused Free plan credits between the four types, as often as you like. 1 creative credit becomes 4,500 coding tokens. 4 creative credits become 1 GPU credit or 2 workspace hours. It does not move credits from grants. Without the Free plan, coding tokens and creative credits from grants share one balance, so coding, images and video all use it.';

export const ZERO = [
  ['Workspaces', 'They stop. Your files are kept. Start again when free time comes back.'],
  ['Apps', 'They sleep. Nothing is deleted. They can wake when you have free time or credits again.'],
  ['Coding, images and video', 'New requests are refused until you have credits.'],
  ['GPUs', 'The GPU server is deleted, with the files on it. Copy your results off first.'],
];
export const ZERO_NEXT = 'What to do next: wait for your free time, use Rebalance on the Free plan, enter a code, or ask for a grant.';

// ---- grants
export const GIVES = [
  ['Coding tokens', '450,000', 'For OpenCode, your managed key and your apps.', 'No personal daily limit. Once per account.'],
  ['Creative credits', 'Up to 2,000', 'An image uses about 5. A 5 second video uses about 36.', 'No personal daily limit. We set the amount for each request.'],
  ['GPU credits', '60 by default', `About 1 hour 15 minutes on an RTX 4090, or 7 hours on an RTX 3060 (prices on ${CHECKED}).`, 'One GPU at a time, up to 2 hours a run.'],
  ['Workspace credits', '1 credit = 1 hour', 'A small workspace or a small app, after your free daily time.', 'No daily limit. We set the amount for each request.'],
];
export const GIVES_NOTE = 'AI and GPUs also have a daily limit shared by everyone. If it is reached, they open again at 00:00 UTC and you keep your credits. Without the Free plan, coding tokens and creative credits from grants share one balance, so coding, images and video all use it.';
export const NEED = [
  'A LogicPacks account with a verified email. Sign in with Google or an email code.',
  'A sentence about what you will use it for.',
  'For the GPU form: your idea in 30 to 2,000 characters, a GitHub link, and how long you need, from 15 to 60 minutes.',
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
  ['Decision', 'It shows on your access page. GPU form requests have their own status link. We do not email you.'],
  ['Credits arrive', 'Tokens and creative credits work at once. Workspace and GPU credits take about a minute, after you have opened a workspace.'],
  ['Use them', 'Workspaces and apps use your free daily time first, then credits.'],
  ['Rebalance', 'This moves unused Free plan credits between types. It does not move grant credits.'],
];
export const EXPIRES = [
  ['Grant credits', 'No expiry date today.'],
  ['Free plan credits', 'After 30 days without use, the unspent part goes back.'],
  ['Free daily time', 'Counted over the last 24 hours. Unused time does not carry over.'],
  ['Signed-in workspace', 'Renew it every 7 days with one click. If you miss it, it stops and your files are kept.'],
];
export const RENEWS = [
  ['Does a grant renew?', 'No. Grants do not renew by themselves, and there is no monthly top-up.'],
  ['What comes back?', 'Workspace time, as the last 24 hours pass. The Free plan\'s daily limits reset at 00:00 UTC, but its total does not refill.'],
  ['When can I ask again?', 'As soon as your last request of that type is answered. The form gives coding tokens once per account. For more, write to hello@logicpacks.io.'],
  ['What do you look at?', 'Your reason and the amount. For the GPU form, your idea and your GitHub.'],
];
