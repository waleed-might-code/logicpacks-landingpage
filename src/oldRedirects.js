import { BOARD_PUBLIC } from './leaderboard';

export const LAB_PAGES = {
  'cyber-01': 'linux-and-your-machine', 'cyber-02': 'networking-and-nmap', 'cyber-03': 'web-basics-and-proxy', 'cyber-04': 'sql-injection-dvwa',
  'cyber-05': 'xss-and-auth-juice-shop', 'cyber-06': 'password-hashes', 'cyber-07': 'metasploit-basics', 'cyber-08': 'writing-a-report',
  'cyber-09': 'defending-patch-it', 'cyber-10': 'ai-agent-in-security-work',
};

// Old URLs from earlier eras (marketplace, store, workspace app pages) that 301 to the closest current page
// (written to dist/_redirects by the prerender, ahead of the SPA fallback). No old URL returns 404.
// Cloudflare stopped reading dist/_redirects before these lines (e2e 28 Dec: /new, /story, /overview 404 live),
// so functions/_middleware.js answers them too; oldRedirect() is that lookup.
export const OLD_REDIRECTS = [
  ['/v2', '/'], ['/v2.md', '/index.md'],
  ['/overview', '/how-it-works'], ['/overview.md', '/how-it-works.md'],
  ['/story', '/thesis'], ['/story.md', '/thesis.md'],
  ['/new', '/how-it-works'], ['/new.md', '/how-it-works.md'], ['/whats-new', '/how-it-works'], ['/releases', '/how-it-works'],
  ['/cli', '/docs/setup'], ['/stack', '/how-it-works'],
  ['/pack/*', '/spaces'], ['/product/*', '/'], ['/shop', '/'], ['/store', '/'], ['/payments', '/pricing'],
  ['/ambassadors', '/'], ['/ambassador-apply', '/'], ['/beta', '/'], ['/founders', '/thesis'], ['/investors', '/thesis'],
  ['/ventures', '/'], ['/courses', '/learn'], ['/legal', '/terms'], ['/security', '/docs/security'], ['/review', '/reviewers'], ['/review.md', '/reviewers.md'], ['/roadmap', '/docs/roadmap'], ['/everyone', '/for-everyone'],
  ...(BOARD_PUBLIC ? [] : [['/leaderboard', '/build#share'], ['/leaderboard.md', '/build.md'], ['/leaderboard.json', '/build.md']]),
  // lp lab fetches <base>/<lesson>/setup.sh and check.sh from https://logicpacks.io/labs (lp/lab.py); the base and a lesson's folder
  // are what people open from its help, so they lead to the course (r2-cli-lab-setup-accepts-any-lesson, site half). Exact paths
  // only: /labs/<lesson>/*.sh stay the scripts. LAB_PAGES follows src/tracks.js (tests/unit/low3-site2.test.js checks it).
  ['/labs', '/learn/cyber'], ...Object.entries(LAB_PAGES).map(([id, slug]) => [`/labs/${id}`, `/learn/cyber/${slug}`]),
  ['/hosting', '/how-we-host'], ['/hosting.md', '/how-we-host.md'], ['/infrastructure', '/how-we-host'], ['/infrastructure.md', '/how-we-host.md'],
];

export function oldRedirect(path) {
  for (const [from, to] of OLD_REDIRECTS) {
    if (from.endsWith('/*') ? path.startsWith(from.slice(0, -1)) : path === from || path === `${from}/`) return to;
  }
  return null;
}
