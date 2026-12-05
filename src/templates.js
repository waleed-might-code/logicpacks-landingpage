// Starter templates (Waleed 2026-12-05: "have some starter templates for full stack apps, for apps, landing pages,
// portfolio pages etc"). Each is a public, MIT repo under Tech-Realm: a real minimal app that runs with one command on
// built-in mocks (no keys), with a .logicpacks/ repo pack (Pack Protocol 1.1 section 12), a "make-it-look-great" Super
// Skill, AGENTS.md and an Edit button. Each converts on logicpacks.io/<repo>. Visuals are real captures taken on our
// server, stored under public/shots/templates/<slug>.webp (under /shots: other first segments route to the converter).
// Start = the remix page on logicpacks.io/<repo>/edit (fork to your GitHub, pack + local mocks, your own keys).
// Each: { repo, slug, name, kind, what, stack, keys: [[NAME, how it runs with no key]], run, alt }
export const TEMPLATES_TITLE = 'Start from a template';
export const TEMPLATES_LEAD = 'Small apps that already work. Each runs with one command on built-in mocks, so you need no keys to start. Each ships a pack, a design Super Skill and an Edit button, so your agent can change it safely.';

export const TEMPLATES = [
  {
    repo: 'Tech-Realm/starter-fullstack', slug: 'starter-fullstack', name: 'Full-stack app', kind: 'Full stack',
    what: 'React and Vite in front, FastAPI and SQLite behind, with a sign-up and sign-in stub and notes per user. Dockerfile included.',
    stack: 'React, Vite, FastAPI, SQLite', keys: [], run: './dev.sh',
    alt: 'A dark full-stack starter: the headline Ship the app, not the setup, over a dot field, next to a Create an account form.',
  },
  {
    repo: 'Tech-Realm/starter-saas', slug: 'starter-saas', name: 'SaaS app', kind: 'SaaS · keys story',
    what: 'Sign up, an AI tagline writer with a free limit, and an upgrade to Pro through checkout. Stripe, Supabase and OpenAI each run on a built-in mock until you add a key.',
    stack: 'React, Vite, Node (Express)', keys: [['STRIPE_SECRET_KEY'], ['SUPABASE_URL'], ['SUPABASE_ANON_KEY'], ['OPENAI_API_KEY']], run: './dev.sh',
    alt: 'A dark SaaS dashboard: an AI tagline writer, a Free plan card with Upgrade to Pro, and Stripe, Supabase and OpenAI marked as mock.',
  },
  {
    repo: 'Tech-Realm/starter-landing', slug: 'starter-landing', name: 'Landing page', kind: 'Landing page',
    what: 'A fast static landing page with a dot-field hero, a product preview, features and FAQ. No framework and no build step.',
    stack: 'HTML, CSS, vanilla JS', keys: [], run: './dev.sh',
    alt: 'A dark landing page with a dot-matrix background, the headline Ship calmer releases and an amber call to action.',
  },
  {
    repo: 'Tech-Realm/starter-portfolio', slug: 'starter-portfolio', name: 'Portfolio', kind: 'Portfolio page',
    what: 'A personal portfolio for a fictional designer: dot-field hero, project grid, about and contact. Swap in your own work.',
    stack: 'HTML, CSS, vanilla JS', keys: [], run: './dev.sh',
    alt: 'A dark portfolio: Six projects, 2019 to 2026, with filter chips and a grid of project cards.',
  },
  {
    repo: 'Tech-Realm/starter-pwa', slug: 'starter-pwa', name: 'Mobile app (PWA)', kind: 'Installable app',
    what: 'An installable habit tracker that works offline. Data stays on the phone in localStorage. Built for 390px screens first.',
    stack: 'Vanilla JS, service worker, web manifest', keys: [], run: './dev.sh',
    alt: 'A dark habit tracker: Keep the streak, a progress ring and three habits with a dot per day.',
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
  TEMPLATES.map((t) => `- **${t.name}** ([github.com/${t.repo}](https://github.com/${t.repo})): ${t.what} Stack: ${t.stack}. Run: \`${t.run}\`. Keys: ${t.keys.length ? t.keys.map(([k]) => `\`${k}\``).join(', ') + ' (mocked until you add your own)' : 'none'}. Start from it: https://logicpacks.io/${t.repo}/edit`).join('\n');
