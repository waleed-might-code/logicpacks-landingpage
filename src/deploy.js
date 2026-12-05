// /deploy: LogicPacks Deploy (Waleed 2026-12-05). Early access, Pakistan first.
// Frontends go to the user's OWN Cloudflare Pages; backends run on LogicPacks Deploy servers in Lahore.
// Backends run on compute credits (Waleed 2026-12-05): free monthly allowance, grants, no buying (payments are a separate
// project). Numbers mirror TIERS / SIZES in deployd/lpdeploy.py; early-access numbers.

export const DEPLOY_API = 'https://deploy.logicpacks.io';

export const PLANS = [
  { id: 'frontend', name: 'Frontends', price: 'Free', per: 'always', points: ['On your own Cloudflare account (Pages)', 'Preview URL for every branch', 'Your own domain, DNS set for you', "Cloudflare's free-plan limits apply"] },
  { id: 'everyone', name: 'Everyone', price: '200', per: 'compute credits a month, free', points: ['1 credit = 1 hour of a small backend while it is awake', 'Sleeping is free: an app that sleeps when idle often uses a few credits a day', 'Up to 3 backends + 4 branch previews'] },
  { id: 'students', name: 'Students', price: '500', per: 'compute credits a month, free', points: ['Sign up with your .edu.pk email (or show your GitHub Student Pack); confirmed by hand', 'Enough for one small backend that never sleeps', 'Up to 5 backends + 10 branch previews'] },
  { id: 'sizes', name: 'Burn rates', price: '1 · 2 · 4', per: 'credits per hour awake', points: ['Small: 0.25 vCPU · 256 MB RAM · 512 MB /data = 1 an hour', 'Medium: 0.5 vCPU · 512 MB · 1 GB = 2 an hour', 'Large: 1 vCPU · 1 GB · 2 GB = 4 an hour', 'Metered per minute; asleep = 0'] },
  { id: 'always-on', name: 'Always-on', price: 'Never sleeps', per: 'burns credits all the time', points: ['Small always-on is about 720 credits a month', 'Custom domains on a backend make it always-on', 'logicpacks deploy settings --always-on'] },
];

export const PRICING_NOTE = 'Early-access numbers; they can change. Credits reset on the 1st of every month (no rollover); granted credits carry over. At zero your apps sleep until the reset or a grant, and nothing is deleted. Need more? Apply for a grant: logicpacks deploy credits --apply 500 --reason "what you are building". Credits cannot be bought yet.';

export const STEPS = [
  ['Connect your Cloudflare', 'logicpacks deploy login cloudflare', 'Opens a Cloudflare page with the permissions filled in (Pages, DNS, Tunnel). You create the token and paste it; it stays in your local vault and never reaches us.'],
  ['Get a backend account', 'logicpacks deploy login logicpacks --email you@uni.edu.pk', 'Only needed for backends. Pakistan first; elsewhere you can join the waitlist.'],
  ['Deploy', 'logicpacks deploy', 'Finds the frontend (Vite, static, Next static export) and the backend (FastAPI, Flask, Express), deploys both and prints the URLs. The frontend gets the backend URL as VITE_API_URL.'],
  ['Push to deploy', 'logicpacks deploy ci --set-secrets', 'Writes a GitHub Action: main goes to production, every other branch gets its own preview URL, a deleted branch removes its preview.'],
];

export const MORE = [
  ['logicpacks deploy env set KEY=value', 'runtime env for the backend (your app secrets live on its box)'],
  ['logicpacks deploy domain add example.com', 'your domain on the frontend; add --backend for the API (DNS through your own token)'],
  ['logicpacks deploy credits', 'balance, burn per hour and when it runs out; --apply N for a grant'],
  ['logicpacks deploy settings --size medium', 'bigger backend (2 credits an hour awake); --always-on to never sleep'],
  ['logicpacks deploy status | logs | rollback', 'see, debug and undo'],
  ['logicpacks deploy stop | delete', 'stop a backend or remove a preview / the whole app'],
];

export const AGENT_PROMPT = `Deploy this repo with LogicPacks Deploy (https://logicpacks.io/deploy.md). Install the CLI with \`pip install -U logicpacks\` if needed. Run \`logicpacks deploy login cloudflare --link-only\`, show me the link and wait until I say I copied the token, then run \`logicpacks deploy login cloudflare --from-clipboard\` (never print the token). If there is a backend, ask for my email, show me https://logicpacks.io/deploy/terms, and after I agree run \`logicpacks deploy login logicpacks --email <mine> --accept-terms\`. Then run \`logicpacks deploy\` and give me the URLs. Finally set up push-to-deploy with \`logicpacks deploy ci --set-secrets\` and commit the workflow.`;

export const HOW_IT_RUNS = [
  "Frontends are built on your machine (or in your GitHub Action) and uploaded to Cloudflare Pages in your own account with wrangler. We never see your Cloudflare token.",
  'Backends run on our own servers in Lahore, each app in its own container with CPU, memory and process limits, a read-only system, no access to our network or other apps, and outbound internet only (no outbound email port 25).',
  'Traffic reaches your backend through a Cloudflare tunnel: <app>-<you>.<our app domain> by default, previews at <branch>--<app>-<you>.',
  'A custom domain on a backend creates a tunnel in YOUR Cloudflare account from your machine. Only that one tunnel\'s run token goes to your app\'s box.',
  'Env values you set with `logicpacks deploy env set` are your app\'s runtime secrets: they are stored on the server that runs your app and passed to it as environment variables.',
];

export const LIMITS = [
  'Home-hosted, not a data center. The servers run on solar and battery. A long load-shedding cut can pause backends; they shut down cleanly and start again by themselves when power returns.',
  'No uptime number is promised in early access. Do not host anything that must never go down, or payments.',
  '/data survives deploys and is snapshotted daily on the same server (7 days kept); that is not an off-site backup, so keep anything important in a real database too.',
  'Backends sleep after 10 minutes without requests unless they are always-on; the next request wakes them (about 3 s) and nothing is lost on disk, but anything kept only in memory is gone, and websockets are not supported.',
  'Python (FastAPI, Flask, anything with a Procfile) and Node (Express and friends) only. No Docker images, no websockets yet, request bodies up to 25 MB.',
  'Rate limits per app and per visitor; deploys are limited to 30 per hour.',
];

export { TERMS } from './deployTerms';
