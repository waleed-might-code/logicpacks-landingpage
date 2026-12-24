# Testing

```bash
npm test          # Vitest + Testing Library (jsdom), tests/unit
npm run test:e2e  # Playwright, tests/e2e, builds and serves on port 7110
```

- `tests/unit/Landing.test.jsx`: the short page shape (name, one-line h1, Download for Mac and Connect your agent, then exactly three rows: Work together, Delegate with guardrails (Beta), Works with your agent, and the closing line), nav order, the 20-tool strip (CC0 mark or wordmark), the connect prompt copies and setup.md is not linked before it ships, no Request assistance / every-app / expert cards on the main page, no em dashes or "enterprise" on any page, unknown routes go home; `/new` lists Request assistance (eight sample experts once `EXPERT_PORTRAITS_READY`) then every-app, `/releases` redirects there.
- `tests/unit/Download.test.jsx`: no dead DMG link before the release is filled in, DMG link and SHA-256 once it is, Windows and iOS shown as coming soon (the only "Coming soon" on the site).
- `tests/e2e/payg.spec.js` (pay as you go, registry faked in the browser): the Add credits box on /access is hidden when the switch is off, presets show their totals with the card fee, a typed amount shows credits + card fee = total from `payg_quote`, checkout opens the card page the server gives, the 429 / 503 / 404 answers, a negative balance, `?credits=1` kept through sign-in, `?credits=done` then the balance updating, the /pricing line, and no supplier names or our costs in the built /access, /pricing, /gpu, /grants and home pages. `PAYG_PICTURES=<folder>` also saves desktop and phone pictures.
- `tests/e2e/smoke.spec.js` (`E2E_PORT=7131 npx playwright test` to avoid clashes): hero film plays with Play with sound, the three rows and the Row 1 clip, films/posters/portraits served with the right types, setup.md served when present (skipped until then), Connect your agent fills the clipboard, What's new from the nav with loaded portraits, Download for Mac, direct loads of /download and /new, no horizontal scroll at 375px.

## Agent readability

- `npm run build` prerenders every route to static HTML and writes the markdown twins (`/index.md`, `/story.md`, ...), `/about.md`, `/research.md`, `/llms.txt`, `/llms-full.txt` and `/sitemap.xml` (scripts/prerender.mjs, data from src/agent.js).
- `npm run check:agents -- <base url>` fetches every route and markdown file without JavaScript and checks the content, the operator and the licence. On Cloudflare it also checks `Accept: text/markdown` (functions/_middleware.js).
