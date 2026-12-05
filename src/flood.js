// "The flood": public posts from maintainers about AI-generated pull requests, issues and reports.
// Rules (2026-12-05): every entry was opened and checked on 2026-12-05; `quote` is copied exactly from the source
// (a contiguous excerpt, never paraphrased). How each was checked:
//   x        cdn.syndication.twimg.com/tweet-result (the data the official X embed renders)
//   mastodon <instance>/api/v1/statuses/<id>
//   bluesky  public.api.bsky.app app.bsky.feed.getPostThread
//   blog     the page itself (curl, text extracted)
// X posts render with the official embed (blockquote.twitter-tweet + widgets.js, loaded only when the carousel
// is near the viewport); the others are static quote cards that link to the source.
// Headshots (Waleed 2026-12-05): each person's own GitHub avatar (orgs: the org's own GitHub avatar), downloaded
// 2026-12-05, cropped square, 96px webp in public/flood/. Accounts confirmed by name + blog/company on the GitHub profile:
// steveruizok (tldraw CEO), mitchellh (mitchellh.com), bagder (daniel.haxx.se), scottshambaugh (theshamblog.com),
// ashleywolf (@github), akien-mga (@godotengine maintainer), orgs github, godotengine, tldraw. Never generated images.
export const FLOOD_DISCLAIMER = 'Public posts, quoted as published. These people are not affiliated with LogicPacks.';
export const FLOOD_CHECKED = '2026-12-05';

export const FLOOD = [
  {
    id: 'tldraw-x', avatar: '/flood/tldraw.webp', avatarSource: 'https://github.com/tldraw.png',
    kind: 'x',
    url: 'https://x.com/tldraw/status/2011911073834672138',
    author: 'tldraw',
    handle: '@tldraw',
    date: '2026-01-15',
    quote: "This week we're going to begin automatically closing pull requests from external contributors. I hate this, sorry.",
  },
  {
    id: 'ruiz-trash', avatar: '/flood/steveruizok.webp', avatarSource: 'https://github.com/steveruizok.png',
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
    id: 'hashimoto-ghostty', avatar: '/flood/mitchellh.webp', avatarSource: 'https://github.com/mitchellh.png',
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
    id: 'stenberg-bounty', avatar: '/flood/bagder.webp', avatarSource: 'https://github.com/bagder.png',
    kind: 'blog',
    url: 'https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/',
    author: 'Daniel Stenberg',
    role: 'curl',
    title: 'The end of the curl bug-bounty',
    date: '2026-01-26',
    quote: 'The never-ending slop submissions take a serious mental toll to manage and sometimes also a long time to debunk.',
  },
  {
    id: 'stenberg-mastodon', avatar: '/flood/bagder.webp', avatarSource: 'https://github.com/bagder.png',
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
    id: 'hashimoto-vouch', avatar: '/flood/mitchellh.webp', avatarSource: 'https://github.com/mitchellh.png',
    kind: 'mastodon',
    url: 'https://hachyderm.io/@mitchellh/116031529238351318',
    author: 'Mitchell Hashimoto',
    handle: '@mitchellh@hachyderm.io',
    role: 'Vouch',
    date: '2026-02-07',
    quote: 'AI eliminated the natural barrier to entry that let OSS projects trust by default.',
  },
  {
    id: 'shambaugh', avatar: '/flood/scottshambaugh.webp', avatarSource: 'https://github.com/scottshambaugh.png',
    kind: 'blog',
    url: 'https://theshamblog.com/an-ai-agent-published-a-hit-piece-on-me/',
    author: 'Scott Shambaugh',
    role: 'matplotlib',
    title: 'An AI Agent Published a Hit Piece on Me',
    date: '2026-02-12',
    quote: 'We, like many other open source projects, are dealing with a surge in low quality contributions enabled by coding agents.',
  },
  {
    id: 'github-eternal-september', avatar: '/flood/ashleywolf.webp', avatarSource: 'https://github.com/ashleywolf.png',
    kind: 'blog',
    url: 'https://github.blog/open-source/maintainers/welcome-to-the-eternal-september-of-open-source-heres-what-we-plan-to-do-for-maintainers/',
    author: 'Ashley Wolf',
    role: 'GitHub',
    title: 'Welcome to the Eternal September of open source',
    date: '2026-02-12',
    quote: 'When volume accelerates faster than review capacity, even well-intentioned submissions can overwhelm maintainers.',
  },
  {
    id: 'github-pr-settings', avatar: '/flood/github.webp', avatarSource: 'https://github.com/github.png',
    kind: 'blog',
    url: 'https://github.blog/changelog/2026-02-13-new-repository-settings-for-configuring-pull-request-access/',
    author: 'GitHub Changelog',
    role: 'GitHub',
    title: 'New repository settings for configuring pull request access',
    date: '2026-02-13',
    quote: 'You can now restrict pull request creation to collaborators only if you still want to use the pull request flow with a managed group of contributors.',
  },
  {
    id: 'verschelde-godot', avatar: '/flood/akien-mga.webp', avatarSource: 'https://github.com/akien-mga.png',
    kind: 'bluesky',
    url: 'https://bsky.app/profile/akien.bsky.social/post/3meyerixvhs2p',
    author: 'Rémi Verschelde',
    handle: '@akien.bsky.social',
    role: 'Godot',
    date: '2026-02-16',
    quote: 'Honestly, AI slop PRs are becoming increasingly draining and demoralizing for #Godot maintainers.',
  },
  {
    id: 'hashimoto-x', avatar: '/flood/mitchellh.webp', avatarSource: 'https://github.com/mitchellh.png',
    kind: 'x',
    url: 'https://x.com/mitchellh/status/2064361174196682789',
    author: 'Mitchell Hashimoto',
    handle: '@mitchellh',
    date: '2026-06-09',
    quote: 'Practically though I think the future is that large open source projects will close contributions completely.',
    // The embed shows the whole post; `quote` is the part shown in the no-JS fallback.
  },
  {
    id: 'godot-policy', avatar: '/flood/godotengine.webp', avatarSource: 'https://github.com/godotengine.png',
    kind: 'blog',
    url: 'https://godotengine.org/article/contribution-policy-2026/',
    author: 'Godot Foundation',
    role: 'Godot',
    title: 'Changes to our Contribution Policies',
    date: '2026-06-30',
    quote: 'AI cannot take responsibility, and we can’t trust heavy users of AI to understand their code enough to fix it.',
  },
];
