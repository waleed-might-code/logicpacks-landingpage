// /deploy/terms only (coordinator 2026-12-05): backend hosting is live on our server and `logicpacks deploy login` links here.
// Kept in step with TERMS on branch deploy-page src/deploy.js. The full /deploy page ships with the 1.0.22 list.
export const TERMS = [
  'No crypto mining, spam or bulk email, phishing, malware, open proxies or VPNs, scanning or attacking other systems, or anything illegal.',
  'Outbound limits per app: about 10 Mbit/s each way and a cap on new connections per second; mail (25, 465, 587, 2525), IRC and known mining-pool ports are blocked. An app that sends more than the daily volume (2 GB a day, 5 GB for students) is suspended automatically until we look at it.',
  'No uptime promise. Apps are hosted by LogicPacks. When we are down, your app\'s pages fall back to a cached copy at the edge where one exists. Do not host anything that must never go down, or payments.',
  'We can stop or suspend any app at any time to protect the service or others (every deployment has an operator kill switch), and tell you why when we can.',
  'You are responsible for your app and its data. /data is snapshotted daily on the same server (the last 7 days are kept); that is not an off-site backup, so keep anything important in a real database too.',
  'We store your email, handle, credit balance and use, deploy logs and the env values you set for your app. We never receive your Cloudflare token.',
  'Waitlist (the global servers, and deploy updates): we store your email only and send nothing until there is news.',   // the country wording was from the country-limited launch (r3-site-deploy-waitlist-country-text)
  'Early access is open globally.',
  'Backends run on compute credits: your plan\'s hours, an invite code, a grant, or pay as you go credits bought in Billing. Credits have no cash value. At zero credits your apps sleep until you have time or credits again; nothing is deleted.',
  'Early access: features, limits, credit amounts and burn rates can change.',
  'Contact: hello@logicpacks.io or WhatsApp +1 713 632 2262.',
];
