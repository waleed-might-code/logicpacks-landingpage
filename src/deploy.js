// /deploy: LogicPacks Deploy (Waleed 2026-12-05). Early access, Pakistan first.
// Frontends go to the user's OWN Cloudflare Pages; backends run on LogicPacks Deploy servers in Lahore.
// Prices are display-only (no checkout): plans are switched on by hand.

export const DEPLOY_API = 'https://deploy.logicpacks.io';

export const PLANS = [
  { id: 'frontend', name: 'Frontends', price: 'Free', per: 'always', points: ['On your own Cloudflare account (Pages)', 'Preview URL for every branch', 'Your own domain, DNS set for you', "Cloudflare's free-plan limits apply"] },
  { id: 'hobby', name: 'Hobby backend', price: 'Free', per: 'early access', points: ['1 backend + 2 branch previews', '0.25 vCPU · 256 MB RAM · 256 MB /data', 'Sleeps after 30 min idle, wakes on the next request'] },
  { id: 'student', name: 'Student', price: 'Free', per: 'with a university email', points: ['3 backends + 6 previews', '0.5 vCPU · 512 MB RAM · 1 GB /data', 'Sleeps when idle', 'Sign up with your .edu.pk email (or show your GitHub Student Pack); confirmed by hand'] },
  { id: 'starter', name: 'Starter', price: 'PKR 300', per: 'per month', points: ['3 always-on backends + 6 previews', '0.5 vCPU · 512 MB RAM · 1 GB /data each', 'Custom domains on backends'] },
  { id: 'pro', name: 'Pro', price: 'PKR 900', per: 'per month', points: ['10 always-on backends + 20 previews', '1 vCPU · 1 GB RAM · 5 GB /data each'] },
];

export const PRICING_NOTE = 'Early access pricing. No card and no checkout: paid plans are switched on by hand after you ask (logicpacks deploy plan starter).';

export const STEPS = [
  ['Connect your Cloudflare', 'logicpacks deploy login cloudflare', 'Opens a Cloudflare page with the permissions filled in (Pages, DNS, Tunnel). You create the token and paste it; it stays in your local vault and never reaches us.'],
  ['Get a backend account', 'logicpacks deploy login logicpacks --email you@uni.edu.pk', 'Only needed for backends. Pakistan first; elsewhere you can join the waitlist.'],
  ['Deploy', 'logicpacks deploy', 'Finds the frontend (Vite, static, Next static export) and the backend (FastAPI, Flask, Express), deploys both and prints the URLs. The frontend gets the backend URL as VITE_API_URL.'],
  ['Push to deploy', 'logicpacks deploy ci --set-secrets', 'Writes a GitHub Action: main goes to production, every other branch gets its own preview URL, a deleted branch removes its preview.'],
];

export const MORE = [
  ['logicpacks deploy env set KEY=value', 'runtime env for the backend (your app secrets live on its box)'],
  ['logicpacks deploy domain add example.com', 'your domain on the frontend; add --backend for the API (DNS through your own token)'],
  ['logicpacks deploy status | logs | rollback', 'see, debug and undo'],
  ['logicpacks deploy stop | delete', 'stop a backend or remove a preview / the whole app'],
];

export const AGENT_PROMPT = `Deploy this repo with LogicPacks Deploy (https://logicpacks.io/deploy.md). Install the CLI with \`pip install -U logicpacks\` if needed. Run \`logicpacks deploy login cloudflare --link-only\`, show me the link and wait until I say I copied the token, then run \`logicpacks deploy login cloudflare --from-clipboard\` (never print the token). If there is a backend, ask for my email, show me https://logicpacks.io/deploy#terms, and after I agree run \`logicpacks deploy login logicpacks --email <mine> --accept-terms\`. Then run \`logicpacks deploy\` and give me the URLs. Finally set up push-to-deploy with \`logicpacks deploy ci --set-secrets\` and commit the workflow.`;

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
  '/data survives deploys but is not backed up. Keep anything important in a real database.',
  'Hobby and Student backends sleep after 30 minutes without requests; the next request wakes them in a few seconds.',
  'Python (FastAPI, Flask, anything with a Procfile) and Node (Express and friends) only. No Docker images, no websockets yet, request bodies up to 25 MB.',
  'Rate limits per app and per visitor; deploys are limited to 30 per hour.',
];

export const TERMS = [
  'No crypto mining, spam or bulk email, phishing, malware, open proxies or VPNs, scanning or attacking other systems, or anything illegal in Pakistan.',
  'Acceptable use: outbound traffic is capped per app (about 10 Mbit/s and a limit on new connections), mail, IRC and mining-pool ports are blocked, and an app that sends more than its plan\'s daily volume (Hobby 2 GB, Student 5 GB, Starter 20 GB, Pro 50 GB) is suspended automatically.',
  'We can stop or suspend any app at any time to protect the service or others (every deployment has an operator kill switch), and tell you why when we can.',
  'You are responsible for your app and its data. /data is not backed up.',
  'We store your email, handle, plan, deploy logs and the env values you set for your app. We never receive your Cloudflare token.',
  'Waitlist: we store your email only and send nothing until deploy opens in your country.',
  'Early access: features, limits and prices can change; paid plans are only switched on after you ask.',
];
