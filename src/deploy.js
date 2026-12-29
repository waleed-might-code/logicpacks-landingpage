// /deploy: LogicPacks Deploy (Waleed 2026-12-05). Early access, Pakistan first.
// 2026-12-17 (Waleed: zero-friction managed deploys): `lp login` + `lp deploy`. Frontends are hosted by LogicPacks behind
// Cloudflare's cache at the same URL as the backend; the user's own Cloudflare Pages is an option (--cloudflare).
// Backends run on compute credits (Waleed 2026-12-05): free monthly allowance, grants, no buying (payments are a separate
// project). Numbers mirror TIERS / SIZES in deployd/lpdeploy.py; early-access numbers.

export const DEPLOY_API = 'https://deploy.logicpacks.io';

export const PLANS = [
  { id: 'frontend', name: 'Frontends', price: 'Free', per: 'always', points: ['Hosted by LogicPacks behind Cloudflare\'s cache, no Cloudflare account needed', 'One URL with your backend, a preview URL for every branch', 'Instant rollback to any of the last 5 releases', 'Up to 25 MB per site and 2 GB of traffic a day (free plan)'] },
  { id: 'everyone', name: 'Backends', price: 'Credits', per: 'invite code or add credits', points: ['1 credit = 1 hour of a small backend while it is awake', 'Sleeping is free: an app that sleeps when idle often uses a few credits a day', 'Up to 3 backends + 4 branch previews'] },
  { id: 'students', name: 'Students', price: 'Invite code', per: '', points: ['Students: ask for a student invite code.'] },
  { id: 'sizes', name: 'Sizes', price: 'S · M · L', per: 'pick one per app', points: ['Small: 0.25 vCPU · 256 MB RAM · 512 MB /data', 'Medium: 0.5 vCPU · 512 MB · 1 GB', 'Large: 1 vCPU · 1 GB · 2 GB', 'Asleep uses nothing'] },
  // always-on is live (deployd/lpdeploy.py: the $1 plan includes 1, Free spends hours; e2e r2-site-always-on-deploy-contradiction)
  { id: 'full-day', name: 'Always-on apps', price: '$1 plan: 1 included', per: 'Free: by spending hours', points: ['An always-on app never sleeps: logicpacks deploy settings --always-on', 'Other apps sleep when idle and wake when someone opens their link'] },
];

export const PRICING_NOTE = 'Early-access numbers; they can change. At zero your apps sleep until you add credits or get a grant, and nothing is deleted. Need more? Apply for a grant: logicpacks deploy credits --apply 500 --reason "what you are building".';

export const STEPS = [
  ['Sign in', 'lp login', 'Opens logicpacks.io in your browser; sign in with Google or email and press Allow. This computer gets its own LogicPacks key, kept in your local vault. Inside a LogicPacks machine you skip this step.'],
  ['Deploy', 'lp deploy', 'Finds the frontend (Vite, static, Next static export) and the backend (FastAPI, Flask, Express), builds and deploys both, and prints one URL. The frontend gets that URL as VITE_API_URL.'],
  ['Push to deploy (optional)', 'lp deploy ci --set-secrets', 'Writes a GitHub Action with ONE secret, LOGICPACKS_API_KEY: main goes to production, every other branch gets its own preview URL, a deleted branch removes its preview.'],
];

export const MORE = [
  ['logicpacks deploy env set KEY=value', 'runtime env for the backend (your app secrets live on its box)'],
  ['lp deploy domain add www.example.com', 'your own domain, in your own Cloudflare account (lp cloudflare login: a link and a code, no token)'],
  ['lp deploy --cloudflare', 'the frontend on your own Cloudflare Pages instead'],
  ['logicpacks deploy credits', 'balance and when it runs out; --apply N for a grant'],
  ['logicpacks deploy settings --size medium', 'bigger backend (uses credits faster)'],
  ['lp deploy status | logs | rollback', 'see, debug and undo (a frontend rollback is instant)'],
  ['logicpacks deploy stop | delete', 'stop a backend or remove a preview / the whole app'],
];

export const AGENT_PROMPT = `Deploy this repo with LogicPacks (https://logicpacks.io/docs/deploys). Install the CLI with \`pip install -U logicpacks\` if needed. Inside a LogicPacks machine skip the sign-in. Otherwise run \`logicpacks login --start\`, show me verify_url and user_code, wait until I say I pressed Allow, then run \`logicpacks login --finish\`. Then run \`logicpacks deploy\` and give me the URL. Finally set up push-to-deploy with \`logicpacks deploy ci --set-secrets\` and commit the workflow.`;

export const HOW_IT_RUNS = [
  "Frontends are built on your computer (or in your GitHub Action) and the build output is uploaded to LogicPacks. Every upload is a release; the last 5 are kept, so a rollback is instant. Hashed files (assets/app-1a2b3c.js) are cached by Cloudflare, pages are checked on every view so a new release shows at once.",
  'Every upload is checked: pages that copy another company\'s sign-in or payment form, wallet recovery-phrase forms, coin miners and programs (.exe, .apk, ...) are refused.',
  'Your LogicPacks key is the only credential. Our Cloudflare tokens stay on our servers; you never need a Cloudflare account (unless you pick --cloudflare).',
  'Backends are hosted by LogicPacks, each app in its own container with CPU, memory and process limits, a read-only system, no access to our network or other apps, and outbound internet only (no outbound email port 25).',
  'Your app lives at <app>-<you>.techrealm.online (previews at <branch>--<app>-<you>.techrealm.online). Files of the frontend are answered from the site; every other path goes to your backend, so /api/... needs no CORS.',
  'With --cloudflare, a custom domain on a backend creates a tunnel in YOUR Cloudflare account from your machine; only that one tunnel\'s run token goes to your app\'s box.',
  'Env values you set with `logicpacks deploy env set` are your app\'s runtime secrets: they are stored on the server that runs your app and passed to it as environment variables.',
];

export const LIMITS = [
  'Backends may pause briefly during maintenance; they shut down cleanly and start again by themselves.',
  'No uptime number is promised in early access. Do not host anything that must never go down, or payments.',
  '/data survives deploys and is snapshotted daily on the same server (7 days kept); that is not an off-site backup, so keep anything important in a real database too.',
  'Backends sleep after 10 minutes without requests; the next request wakes them (about 3 s) and nothing is lost on disk, but anything kept only in memory is gone, and websockets are not supported.',
  'Python (FastAPI, Flask, anything with a Procfile) and Node (Express and friends) only. No Docker images, no websockets yet, request bodies up to 25 MB.',
  'Rate limits per app and per visitor; deploys are limited to 30 per hour.',
];

export { TERMS } from './deployTerms';
