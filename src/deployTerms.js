// /deploy/terms only (coordinator 2026-12-05): backend hosting is live on our server and `logicpacks deploy login` links here.
// Kept in step with TERMS on branch deploy-page src/deploy.js. The full /deploy page ships with the 1.0.22 list.
export const TERMS = [
  'No crypto mining, spam or bulk email, phishing, malware, open proxies or VPNs, scanning or attacking other systems, or anything illegal in Pakistan.',
  'Outbound limits per app: about 10 Mbit/s each way and a cap on new connections per second; mail (25, 465, 587, 2525), IRC and known mining-pool ports are blocked. An app that sends more than the daily volume (2 GB a day, 5 GB for students) is suspended automatically until we look at it.',
  'Free tier runs on community hardware in Pakistan: free compute comes with free risks, so expect outages. When our servers are down, pages of your app fall back to a cached copy at the edge where one exists (status: status.logicpacks.io). No uptime promise. Backends are home-hosted in Lahore, not in a data center, and run on solar and battery; a long power cut can pause them, and they start again by themselves. Do not host anything that must never go down, or payments.',
  'We can stop or suspend any app at any time to protect the service or others (every deployment has an operator kill switch), and tell you why when we can.',
  'You are responsible for your app and its data. /data is snapshotted daily on the same server (the last 7 days are kept); that is not an off-site backup, so keep anything important in a real database too.',
  'We store your email, handle, credit balance and use, deploy logs and the env values you set for your app. We never receive your Cloudflare token.',
  'Waitlist: we store your email only and send nothing until deploy opens in your country.',
  'Early access is open in Pakistan first; everyone else can join the waitlist.',
  'Backends run on compute credits: a free monthly allowance (no rollover) and grants you can apply for. Credits cannot be bought and have no cash value. At zero credits your apps sleep until the monthly reset or a grant; nothing is deleted.',
  'Early access: features, limits, credit amounts and burn rates can change.',
  'Contact: hello@logicpacks.io or WhatsApp +1 713 632 2262.',
];
