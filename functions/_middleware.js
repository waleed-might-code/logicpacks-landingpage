// Content negotiation for agents: a request for any page with
// `Accept: text/markdown` (and not text/html first) gets that page's markdown
// twin. Everything else passes straight through to the static site.
const TWINS = {
  '/': '/index.md',
  '/learn': '/learn.md',
  '/protocol': '/protocol.md',
  '/thesis': '/thesis.md',
  '/spaces': '/spaces-list.md',
  '/docs': '/docs.md',
  '/docs/setup': '/setup.md',
  '/docs/spaces': '/spaces.md',
  '/docs/packs': '/packs.md',
  '/docs/keys': '/keys.md',
  '/docs/sharing': '/sharing.md',
  '/docs/mcp': '/mcp.md',
  '/docs/machines': '/machines.md',
  '/docs/ledgers': '/ledgers.md',
  '/docs/security': '/security.md',
  '/pricing': '/pricing.md',
  '/trust': '/trust.md',
  '/changelog': '/changelog.md',
  '/status': '/status.md',
  '/for-everyone': '/for-everyone.md',
  '/download': '/download.md',
  '/privacy': '/privacy.md',
  '/terms': '/terms.md',
  '/why': '/why.md',
  '/compare': '/compare.md',
  '/safety': '/safety.md',
};

// A/B test on "/" only: A is the current page, B is /v2 served in place (same URL).
// The variant sticks for 30 days in the lp_ab cookie; ?ab=a or ?ab=b forces one.
// Crawlers, AI agents and command-line clients always get A, the canonical page.
const BOTS = /bot|crawl|spider|slurp|claude|anthropic|gpt|openai|perplexity|google-extended|facebookexternalhit|embedly|preview|headless|lighthouse|curl|wget|python|node-fetch|undici|axios|httpx|go-http|java\/|okhttp|libwww/i;
const DAYS_30 = 60 * 60 * 24 * 30;

async function abHome(request, next, env, url) {
  const forced = (url.searchParams.get('ab') || '').toLowerCase();
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)lp_ab=([ab])\b/)?.[1];
  const bot = BOTS.test(request.headers.get('User-Agent') || '');
  let variant;
  if (forced === 'a' || forced === 'b') variant = forced;
  else if (bot) variant = 'a';
  else variant = cookie || (Math.random() < 0.5 ? 'a' : 'b');

  let res = variant === 'b' ? await env.ASSETS.fetch(new URL('/v2', url)) : await next();
  if (variant === 'b' && !res.ok) {
    variant = 'a';
    res = await next();
  }
  const out = new HTMLRewriter().on('html', { element: (el) => el.setAttribute('data-variant', variant) }).transform(res);
  const headers = new Headers(out.headers);
  headers.set('Cache-Control', 'private, no-store');
  headers.append('Vary', 'Cookie');
  headers.set('Link', '<https://logicpacks.io/llms.txt>; rel="describedby"');
  if (!bot || forced) headers.append('Set-Cookie', `lp_ab=${variant}; Path=/; Max-Age=${DAYS_30}; SameSite=Lax; Secure`);
  return new Response(out.body, { status: out.status, headers });
}

export async function onRequest({ request, next, env }) {
  const accept = request.headers.get('Accept') || '';
  const home = new URL(request.url);
  // A/B test retired: / is the research-lab page for everyone (abHome kept for reference).
  if (false && request.method === 'GET' && home.pathname === '/' && !accept.includes('text/markdown')) return abHome(request, next, env, home);
  // A missing agent file (*.md, *.txt, *.json, *.yaml) is a 404, never the SPA home page: agents read a 200 as "this exists".
  if (/\.(md|txt|json|ya?ml)$/i.test(home.pathname)) {
    const res = await next();
    if (res.status === 200 && (res.headers.get('Content-Type') || '').includes('text/html'))
      return new Response(`Not found: ${home.pathname}\nIndex of agent docs: https://logicpacks.io/llms.txt\n`, { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
    return res;
  }
  if (request.method !== 'GET' || !accept.includes('text/markdown')) return next();
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const twin = TWINS[path];
  if (!twin) return next();
  const md = await env.ASSETS.fetch(new URL(twin, url));
  if (!md.ok) return next();
  return new Response(md.body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      Vary: 'Accept',
      Link: '<https://logicpacks.io/llms.txt>; rel="describedby"',
    },
  });
}
