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
    repo: 'Tech-Realm/starter-fullstack', slug: 'starter-fullstack', name: 'Full-stack app', kind: 'Full stack',
    what: 'The minimal one: React and Vite in front, FastAPI and SQLite behind, with real accounts (sign up, log in, password reset, delete account) and a task board per user. The README walks one request from the button to the database row.',
    stack: 'React, Vite, FastAPI, SQLite', keys: [], run: './dev.sh',
    demo: 'https://fullstack.demo.logicpacks.io/', demoNote: 'Create an account and use it. Demo data resets every 24 hours.',
    alt: 'A light task board, signed in: three tasks with filters for all, open and done, under a banner saying demo data resets every 24 hours.',
  },
  {
    repo: 'Tech-Realm/starter-saas', slug: 'starter-saas', name: 'SaaS app', kind: 'SaaS · keys story',
    what: 'Sign up, an AI tagline writer with a free limit, and an upgrade to Pro through checkout. Stripe, Supabase and OpenAI each run on a built-in mock until you add a key.',
    stack: 'React, Vite, Node (Express)', keys: [['STRIPE_SECRET_KEY'], ['SUPABASE_URL'], ['SUPABASE_ANON_KEY'], ['OPENAI_API_KEY']], run: './dev.sh',
    alt: 'A dark SaaS dashboard: an AI tagline writer, a Free plan card with Upgrade to Pro, and Stripe, Supabase and OpenAI marked as mock.',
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
    repo: 'Tech-Realm/starter-portfolio', slug: 'starter-portfolio', name: 'Portfolio', kind: 'Portfolio page',
    what: 'A personal portfolio for a fictional designer: dot-field hero, project grid, about and contact. Swap in your own work.',
    stack: 'HTML, CSS, vanilla JS', keys: [], run: './dev.sh',
    alt: 'A dark portfolio: Six projects, 2019 to 2026, with filter chips and a grid of project cards.',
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
  {
    repo: 'Tech-Realm/starter-ai-chat', slug: 'starter-ai-chat', name: 'AI chat app', kind: 'AI app',
    what: 'A streaming chat app with saved conversations and zero dependencies. OpenAI is mocked until you add a key, and any OpenAI-compatible endpoint works.',
    stack: 'Node 18+, no dependencies', keys: [['OPENAI_API_KEY']], run: 'npm run dev',
    alt: 'A dark chat app with a chat list, a code answer and a mock mode badge.',
  },
];

export const startPrompt = (t) =>
  `Start a new project from github.com/${t.repo}. Read https://logicpacks.io/${t.repo}/edit.md and follow it: fork it to my GitHub with my own gh login, set it up on local mocks, and run it. Use only my own keys. Then help me make it mine.`;

export const templatesMarkdownList = () =>
  TEMPLATES.map((t) => `- **${t.name}** ([github.com/${t.repo}](https://github.com/${t.repo})): ${t.what} Stack: ${t.stack}. Run: \`${t.run}\`. Keys: ${t.keys.length ? t.keys.map(([k]) => `\`${k}\``).join(', ') + ' (mocked until you add your own)' : 'none'}.${t.demo ? ` Live demo: ${t.demo} (${t.demoNote})` : ''} Start from it: https://logicpacks.io/${t.repo}/edit`).join('\n');
