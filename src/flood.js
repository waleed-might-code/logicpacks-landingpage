// "The flood": public posts from maintainers about AI-generated pull requests, issues and reports.
// Rules (2026-12-05): every entry was opened and checked on 2026-12-05; `quote` is copied exactly from the source
// (a contiguous excerpt, never paraphrased). How each was checked:
//   x        cdn.syndication.twimg.com/tweet-result (the data the official X embed renders)
//   mastodon <instance>/api/v1/statuses/<id>
//   bluesky  public.api.bsky.app app.bsky.feed.getPostThread
//   blog     the page itself (curl, text extracted)
// X posts render with the official embed (blockquote.twitter-tweet + widgets.js, loaded only when the carousel
// is near the viewport); the others are static quote cards that link to the source.
export const FLOOD_CHECKED = '2026-12-05';

export const FLOOD = [
  {
    id: 'tldraw-x',
    kind: 'x',
    url: 'https://x.com/tldraw/status/2011911073834672138',
    author: 'tldraw',
    handle: '@tldraw',
    date: '2026-01-15',
    quote: "This week we're going to begin automatically closing pull requests from external contributors. I hate this, sorry.",
  },
  {
    id: 'ruiz-trash',
    kind: 'blog',
    url: 'https://tldraw.dev/blog/stay-away-from-my-trash',
    author: 'Steve Ruiz',
    role: 'tldraw',
    title: 'Stay away from my trash!',
    date: '2026-01-17',
    quote:
      'Without broader knowledge of the codebase or the purpose of the project, the AI agents were taking the issue at face value and producing a diff.',
  },
  {
    id: 'hashimoto-ghostty',
    kind: 'mastodon',
    url: 'https://hachyderm.io/@mitchellh/115940600863860342',
    author: 'Mitchell Hashimoto',
    handle: '@mitchellh@hachyderm.io',
    role: 'Ghostty',
    date: '2026-01-22',
    quote:
      'Ghostty is getting an updated AI policy. AI assisted PRs are now only allowed for accepted issues. Drive-by AI-written PRs will be closed without question.',
  },
  {
    id: 'stenberg-bounty',
    kind: 'blog',
    url: 'https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/',
    author: 'Daniel Stenberg',
    role: 'curl',
    title: 'The end of the curl bug-bounty',
    date: '2026-01-26',
    quote: 'The never-ending slop submissions take a serious mental toll to manage and sometimes also a long time to debunk.',
  },
  {
    id: 'stenberg-mastodon',
    kind: 'mastodon',
    url: 'https://mastodon.social/@bagder/115824995234436918',
    author: 'Daniel Stenberg',
    handle: '@bagder@mastodon.social',
    role: 'curl',
    date: '2026-01-02',
    quote:
      'almost *everyone* writes their reports with AI so they still get overly long and complicated to plow through.',
  },
  {
    id: 'hashimoto-vouch',
    kind: 'mastodon',
    url: 'https://hachyderm.io/@mitchellh/116031529238351318',
    author: 'Mitchell Hashimoto',
    handle: '@mitchellh@hachyderm.io',
    role: 'Vouch',
    date: '2026-02-07',
    quote: 'AI eliminated the natural barrier to entry that let OSS projects trust by default.',
  },
  {
    id: 'shambaugh',
    kind: 'blog',
    url: 'https://theshamblog.com/an-ai-agent-published-a-hit-piece-on-me/',
    author: 'Scott Shambaugh',
    role: 'matplotlib',
    title: 'An AI Agent Published a Hit Piece on Me',
    date: '2026-02-12',
    quote: 'We, like many other open source projects, are dealing with a surge in low quality contributions enabled by coding agents.',
  },
  {
    id: 'github-eternal-september',
    kind: 'blog',
    url: 'https://github.blog/open-source/maintainers/welcome-to-the-eternal-september-of-open-source-heres-what-we-plan-to-do-for-maintainers/',
    author: 'Ashley Wolf',
    role: 'GitHub',
    title: 'Welcome to the Eternal September of open source',
    date: '2026-02-12',
    quote: 'When volume accelerates faster than review capacity, even well-intentioned submissions can overwhelm maintainers.',
  },
  {
    id: 'github-pr-settings',
    kind: 'blog',
    url: 'https://github.blog/changelog/2026-02-13-new-repository-settings-for-configuring-pull-request-access/',
    author: 'GitHub Changelog',
    role: 'GitHub',
    title: 'New repository settings for configuring pull request access',
    date: '2026-02-13',
    quote: 'You can now restrict pull request creation to collaborators only if you still want to use the pull request flow with a managed group of contributors.',
  },
  {
    id: 'verschelde-godot',
    kind: 'bluesky',
    url: 'https://bsky.app/profile/akien.bsky.social/post/3meyerixvhs2p',
    author: 'Rémi Verschelde',
    handle: '@akien.bsky.social',
    role: 'Godot',
    date: '2026-02-16',
    quote: 'Honestly, AI slop PRs are becoming increasingly draining and demoralizing for #Godot maintainers.',
  },
  {
    id: 'hashimoto-x',
    kind: 'x',
    url: 'https://x.com/mitchellh/status/2064361174196682789',
    author: 'Mitchell Hashimoto',
    handle: '@mitchellh',
    date: '2026-06-09',
    quote: 'Practically though I think the future is that large open source projects will close contributions completely.',
    // The embed shows the whole post; `quote` is the part shown in the no-JS fallback.
  },
  {
    id: 'godot-policy',
    kind: 'blog',
    url: 'https://godotengine.org/article/contribution-policy-2026/',
    author: 'Godot Foundation',
    role: 'Godot',
    title: 'Changes to our Contribution Policies',
    date: '2026-06-30',
    quote: 'AI cannot take responsibility, and we can’t trust heavy users of AI to understand their code enough to fix it.',
  },
];
