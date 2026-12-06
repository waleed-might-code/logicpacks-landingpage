// Starter templates (Waleed 2026-12-05: "have some starter templates for full stack apps, for apps, landing pages,
// portfolio pages etc"). Each is a public, MIT repo under Tech-Realm: a real minimal app that runs with one command on
// built-in mocks (no keys), with a .logicpacks/ repo pack (Pack Protocol 1.1 section 12), a "make-it-look-great" Super
// Skill, AGENTS.md and an Edit button. Each converts on logicpacks.io/<repo>. Visuals are real captures taken on our
// server, stored under public/shots/templates/<slug>.webp (under /shots: other first segments route to the converter).
// Start = the remix page on logicpacks.io/<repo>/edit (fork to your GitHub, pack + local mocks, your own keys).
// Each: { repo, slug, name, kind, what, stack, keys: [[NAME, how it runs with no key]], run, alt, demo?, demoNote? }
// demo = a live copy on our own hosting (static: Cloudflare; apps: frontend on Cloudflare + backend on LogicPacks Deploy). Only set once it is live and tested.
export const TEMPLATES_TITLE = 'Start from a template';
export const TEMPLATES_LEAD = 'Apps that already work. Click Live demo to try one in your browser, or run it with one command: none needs a key to start. Each ships a pack, a design Super Skill and an Edit button, so your agent can change it safely.';

export const TEMPLATES = [
  {
    repo: 'Tech-Realm/starter-saas', slug: 'starter-saas', name: 'SaaS app', kind: 'SaaS · complete product',
    what: 'A complete SaaS you can sign up to: a virtual sizing app. Enter your measurements, pick a garment and a brand, and get a recommended size with fit notes for each body area and a drawing. Accounts, password reset, saved history, Free and Pro plans with a test checkout, settings, delete account and an admin view. The sizing runs on its own backend: no third-party API.',
    stack: 'React, Vite, FastAPI, SQLite', keys: [], run: './dev.sh',
    demo: 'https://sizing.demo.logicpacks.io/', demoNote: 'Create an account and use it. Brands and size charts are made up. Demo data resets every 24 hours.',
    alt: 'A sizing result in a light tailoring style: your size M with high confidence, a figure with fit bands for shoulders, chest, waist and length, and fit notes for each area.',
  },
  {
    repo: 'Tech-Realm/starter-fullstack', slug: 'starter-fullstack', name: 'Full-stack app', kind: 'Full stack',
    what: 'The minimal one: React and Vite in front, FastAPI and SQLite behind, with real accounts (sign up, log in, password reset, delete account) and a task board per user. The README walks one request from the button to the database row.',
    stack: 'React, Vite, FastAPI, SQLite', keys: [], run: './dev.sh',
    demo: 'https://fullstack.demo.logicpacks.io/', demoNote: 'Create an account and use it. Demo data resets every 24 hours.',
    alt: 'A light task board, signed in: three tasks with filters for all, open and done, under a banner saying demo data resets every 24 hours.',
  },
  {
    repo: 'Tech-Realm/starter-ai-chat', slug: 'starter-ai-chat', name: 'AI chat app', kind: 'AI app',
    what: 'A complete chat app: accounts, a conversation list with search, streaming replies with stop and regenerate, markdown and code, system prompts, text file attachments, share links, a daily usage limit and export. Three engines: a scripted demo assistant, a small model that runs in your browser, or your own key for any OpenAI-compatible endpoint when you run it yourself.',
    stack: 'React, Vite, FastAPI, SQLite', keys: [['OPENAI_API_KEY']], run: './dev.sh',
    demo: 'https://chat.demo.logicpacks.io/', demoNote: 'The demo answers from a script (labelled as one) or from a model that runs on your device after a download of about 300 MB. Own keys and public share links are off in the demo. Demo data resets every 24 hours.',
    alt: 'A calm chat app: a conversation list on the left and an answer with a heading, a list and a highlighted code block on the right.',
  },
  {
    repo: 'Tech-Realm/starter-landing', slug: 'starter-landing', name: 'Landing page', kind: 'Landing page',
    what: 'A striking static landing page for a fictional zine press: staged hero, marquee, hover list with preview, expanding strip, process rail, split-flap numbers, a torn-paper scroll transition, pricing and FAQ. All copy lives in one file. No framework and no build step.',
    stack: 'HTML, CSS, vanilla JS', keys: [], run: './dev.sh',
    demo: 'https://landing.demo.logicpacks.io/', demoNote: 'Static page. The sign-up form shows what it would send and sends nothing.',
    alt: 'A light print-shop landing page: the huge black headline Notes go in. A zine lands on your doormat, next to a fan of zine pages with a blue halftone cover.',
  },
  {
    repo: 'Tech-Realm/starter-saas-landing', slug: 'starter-saas-landing', name: 'SaaS landing page', kind: 'Landing page',
    what: 'A product landing page for a fictional kitchen tool: hero with a product mock built in HTML, feature cards, how it works, integrations, pricing with a monthly and yearly toggle, FAQ, changelog and a waitlist form. Light and dark themes.',
    stack: 'HTML, CSS, vanilla JS', keys: [], run: './dev.sh',
    demo: 'https://saas-landing.demo.logicpacks.io/', demoNote: 'Static page. The waitlist form shows what it would send and sends nothing.',
    alt: 'A light SaaS landing page: the headline Know what to prep before the doors open, above a product mock with a prep list and a supplier order draft.',
  },
  {
    repo: 'Tech-Realm/starter-portfolio', slug: 'starter-portfolio', name: 'Portfolio', kind: 'Portfolio site',
    what: 'A portfolio for a fictional designer: staged hero, a work list with a preview that follows the cursor, a filterable project grid, case-study pages with result numbers, about, light and dark themes and a contact form. One data file drives every page.',
    stack: 'HTML, CSS, vanilla JS', keys: [], run: './dev.sh',
    demo: 'https://portfolio.demo.logicpacks.io/', demoNote: 'Static site. The contact form shows what it would send and sends nothing.',
    alt: 'A light portfolio: the huge headline Calm interfaces for difficult, dense work, with a fan of three drawn project covers in blue, yellow and black.',
  },
  {
    repo: 'Tech-Realm/starter-pwa', slug: 'starter-pwa', name: 'Mobile app (PWA)', kind: 'Installable app',
    what: 'An installable daily planner (habits, tasks and a one-line journal) that works offline. Service worker with an update prompt, IndexedDB, an offline outbox that syncs when you are back online, reminders you opt in to, install prompt and backup export. No backend.',
    stack: 'Vanilla JS, service worker, IndexedDB, web manifest', keys: [], run: './dev.sh',
    demo: 'https://pwa.demo.logicpacks.io/', demoNote: 'Install it from the browser. Your data stays on your device; sync is a local stub.',
    alt: 'A green and marigold daily planner: Sunday, 1 of 7 done, a habits card with tally-mark streaks and a bar for each day of the week.',
  },
  {
    repo: 'Tech-Realm/starter-book', slug: 'starter-book', name: 'Book launch site', kind: 'Author site',
    what: 'A site for a fictional novel: hero with the cover and a launch countdown, about the book, a sample-chapter reader with themes and saved position, author bio, a test checkout, newsletter form and a press kit. One data file drives every page. Reviews start empty.',
    stack: 'HTML, CSS, vanilla JS', keys: [], run: './dev.sh',
    demo: 'https://book.demo.logicpacks.io/', demoNote: 'Static site. The checkout is a test: no payment, nothing is sent.',
    alt: 'A deep teal book site: the title The Salt Ledger, a pre-order button and a countdown, next to a tilted book cover with wave lines and one gold dot.',
  },
];

// "Run in LogicPacks" (Waleed 2026-12-06): opens a browser machine with the repo cloned and the visitor's agent prompted to
// deploy it, then make changes, commits and PRs. The launcher is built by the Machines agent; the button stays hidden until
// it is confirmed end to end. Flip RUN_IN_LP_LIVE to true then (nothing else changes).
export const RUN_IN_LP_LIVE = false;
export const RUN_AGENTS = [['opencode', 'OpenCode (free, no login)'], ['claude', 'Claude Code'], ['codex', 'Codex'], ['gemini', 'Gemini CLI']];
export const runInLpUrl = (t, agent = 'opencode', task = 'deploy') =>
  `https://logicpacks.io/m?run=agent&repo=github.com/${t.repo}&agent=${agent}&task=${task}`;

export const startPrompt = (t) =>
  `Start a new project from github.com/${t.repo}. Read https://logicpacks.io/${t.repo}/edit.md and follow it: fork it to my GitHub with my own gh login, set it up on local mocks, and run it. Use only my own keys. If I have no dev setup, do it all on a free LogicPacks machine (ssh -p 2200 m.logicpacks.io new github.com/<my fork>). Deploy it with logicpacks deploy and give me the public link to share. Then help me make it mine.`;

export const templatesMarkdownList = () =>
  TEMPLATES.map((t) => `- **${t.name}** ([github.com/${t.repo}](https://github.com/${t.repo})): ${t.what} Stack: ${t.stack}. Run: \`${t.run}\`. Keys: ${t.keys.length ? t.keys.map(([k]) => `\`${k}\``).join(', ') + ' (mocked until you add your own)' : 'none'}.${t.demo ? ` Live demo: ${t.demo} (${t.demoNote})` : ''} Start from it: https://logicpacks.io/${t.repo}/edit`).join('\n');
