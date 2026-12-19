// Honest notice for our free compute (Waleed 2026-12-05). Shown on /deploy, /machines and /gpu, and by the CLI on first
// deploy / machine up. The paid tier is a waitlist only: no checkout and no global servers yet.
export const FREE_TIER_NOTICE = 'Runs on production-grade servers with redundancy: cloud servers take over if our main server goes down. Your data is snapshotted and apps fall back to a cached copy.';
export const PAID_TIER_WAITLIST = 'Paid tier on global servers with priority and higher uptime: join the waitlist.';
export const PAID_TIER_NOTE = 'Waitlist only: no payment is taken, we store your email only and send nothing until it exists. From the CLI: logicpacks deploy waitlist --paid --email you@example.com';
export const STATUS_URL = 'https://status.logicpacks.io';
// Never say home-hosted / homelab / "in a home" (Waleed 2026-12-06): it is "our own hardware" or "our cluster".
// The (i) next to the Pakistan line (Waleed 2026-12-06) links to the hosting page: src/components/HostInfo.jsx.
export const HOSTING_URL = '/how-we-host';
export const HOSTING_QUESTION = 'What? Pakistan? How did you do that?';
