// "From us, with love" (Waleed 2026-12-05): our own public repos that use packs. Waleed approves each repo before it is
// listed here. Rules: public repos only, our own products only (no client work or client names), nothing bringit, S10,
// phonegw or payments, and only repos that really use packs (.logicpacks/ repo pack, Super Skill and AGENTS.md block,
// Pack Protocol 1.1 section 12, checked with conformance/run.py files).
// Showcase round 2026-12-05 (Waleed: "make it public the AI seo thing and others ... impressive ones like tesla FSD"):
// each repo passed gitleaks + trufflehog on full history plus a grep for hosts, emails, phones and client names, has an
// MIT/Apache LICENSE, converts on logicpacks.io/<owner>/<name>, and the apps with paid APIs ran with no keys on lp mocks.
// Visuals are real captures from each repo (README GIFs/screenshots, the live converter page), re-encoded into
// public/shots/from-us/<slug>.{webp,mp4,webm} (under /shots: the converter routing reserves it, /from-us/* 404s as a
// repo): webp poster 640x400, muted loop under 600 KB. No client names or real people.
// TEAM_LINE is Waleed's own figure (private contributors across the pack ecosystem), not a GitHub count.
// Each: { repo, name, what, stack, slug, video (has mp4/webm), demo (optional live URL), alt }
export const TEAM_LINE = 'Built by a team of 15+ developers using packs.';

export const FROM_US = [
  {
    repo: 'Tech-Realm/open-revisualizer',
    name: 'Open Revisualizer',
    what: 'An open visualizer in the spirit of Tesla FSD Reality View: a real drive from open data, re-rendered as 3D Gaussian splats you drive through in the browser. Not affiliated with Tesla. MIT.',
    stack: 'JavaScript, three.js, Spark; Python for GPU training',
    slug: 'open-revisualizer',
    video: true,
    demo: 'https://waleedsworld.github.io/open-revisualizer/',
    alt: 'A city street rebuilt as 3D Gaussian splats at night, with a car, a blue route ribbon and turn chevrons, under a driving HUD.',
  },
  {
    repo: 'waleedsworld/ai-seo-tool',
    name: 'AI SEO Tool',
    what: 'An agentic SEO content studio: 18 AI agents research, write, score and interlink posts, with an admin dashboard and built-in blog hosting. Runs on local mocks with no keys. MIT.',
    stack: 'Python, Flask',
    slug: 'ai-seo-tool',
    video: false,
    alt: 'The AI SEO Tool dashboard: recent posts with SEO scores and status, and a Create AI-Powered Blog button.',
  },
  {
    repo: 'waleedsworld/ai-email-marketing',
    name: 'AI Email Marketing',
    what: 'Leads, AI enrichment, personalised drafts, approvals and campaigns in one studio. Nothing sends without an approved draft. Runs on local mocks with no keys. MIT.',
    stack: 'Python, Flask, htmx',
    slug: 'ai-email-marketing',
    video: true,
    alt: 'The AI email marketing studio: dashboard, campaigns, email templates and the AI chat.',
  },
  {
    repo: 'waleedsworld/lazyware',
    name: 'Lazyware',
    what: 'A bio-signal approval checkpoint for AI agents: hold through one heartbeat before a risky command runs. A three.js site with AI-generated 3D suits, plus a gate CLI. MIT.',
    stack: 'HTML, three.js, Python',
    slug: 'lazyware',
    video: true,
    demo: 'https://lazyware.me/',
    alt: 'A white 3D exosuit vest with a heart-rate sensor, labelled bio-signal checkpoint, on a black pixel-styled page.',
  },
  {
    repo: 'Tech-Realm/pack-protocol',
    name: 'Pack Protocol',
    what: 'The open format behind packs: spec, JSON Schemas, registry API and a conformance suite. Apache-2.0.',
    stack: 'Python',
    slug: 'pack-protocol',
    video: false,
    alt: 'The LogicPacks converter page for Tech-Realm/pack-protocol, ready to run locally with your agent.',
  },
  {
    repo: 'Majboor/cherry-note-taker',
    name: 'Cherry',
    what: 'LogicPacks for Mac: a menu-bar app for your spaces, packs, invites and keys, plus notes and a clipboard history. MIT.',
    stack: 'Swift',
    slug: 'cherry-note-taker',
    video: false,
    alt: 'A pack in the Mac app: hero-section, tested, 2 of 2 checks passed.',
  },
];
