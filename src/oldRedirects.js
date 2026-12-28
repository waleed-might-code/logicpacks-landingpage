import { BOARD_PUBLIC } from './leaderboard';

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
  ['/hosting', '/how-we-host'], ['/hosting.md', '/how-we-host.md'], ['/infrastructure', '/how-we-host'], ['/infrastructure.md', '/how-we-host.md'],
];

export function oldRedirect(path) {
  for (const [from, to] of OLD_REDIRECTS) {
    if (from.endsWith('/*') ? path.startsWith(from.slice(0, -1)) : path === from || path === `${from}/`) return to;
  }
  return null;
}
