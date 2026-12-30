// Honest notice for our free compute (Waleed 2026-12-05). Shown on /deploy, /machines and /gpu, and by the CLI on first
// deploy / machine up. The paid tier is a waitlist only: no checkout and no global servers yet.
export const FREE_TIER_NOTICE = 'If something goes wrong, your work is kept and you can come back. Snapshot often.';
// r2-site-llms-txt-waitlist-vs-paid-offers: credits and the $1 plan are on sale (/pricing); only the global servers are a waitlist
export const PAID_TIER_WAITLIST = 'Global servers with priority and higher uptime are not open yet: join the waitlist.';
export const PAID_TIER_NOTE = 'This waitlist is only for the global servers; credits and the $1 plan are on /pricing. No payment is taken here, we store your email only and send nothing until they exist. From the CLI: logicpacks deploy waitlist --paid --email you@example.com';
export const STATUS_URL = 'https://status.logicpacks.io';
// Never say home-hosted / homelab / "in a home" (Waleed 2026-12-06): it is "our own hardware" or "our cluster".
// The (i) next to the servers line links to the hosting page: src/components/HostInfo.jsx. Host-neutral (2026-12-24): no place.
export const HOSTING_URL = '/how-we-host';
export const HOSTING_QUESTION = 'How we host';
