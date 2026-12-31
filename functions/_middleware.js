// Content negotiation for agents: a request for any page with
// `Accept: text/markdown` (and not text/html first) gets that page's markdown
// twin. Everything else passes straight through to the static site.
const TWINS = {
  '/': '/index.md',
  '/learn': '/learn.md',
  '/how-it-works': '/how-it-works.md',
  '/about': '/about.md',
  '/build': '/build.md',
  '/install': '/install.md',
  '/templates': '/templates.md',
  '/protocol': '/protocol.md',
  '/thesis': '/thesis.md',
  '/spaces': '/spaces-list.md',
  '/spaces/all': '/spaces-list.md',
  '/docs': '/docs.md',
  '/deploy/terms': '/deploy/terms.md',
  '/gpu': '/gpu.md',
  '/gpu/terms': '/gpu/terms.md',
  '/machines': '/machines-page.md',
  '/machines/terms': '/machines/terms.md',
  '/how-we-host': '/how-we-host.md',
  '/docs/setup': '/setup.md',
  '/docs/spaces': '/spaces.md',
  '/docs/packs': '/pack-format.md',
  '/packs': '/packs.md',
  '/flood': '/flood.md',
  '/docs/keys': '/keys.md',
  '/docs/sharing': '/sharing.md',
  '/docs/mcp': '/mcp.md',
  '/docs/machines': '/machines.md',
  '/docs/deploys': '/deploys.md',
  '/docs/media': '/media.md',
  '/docs/ledgers': '/ledgers.md',
  '/docs/repo': '/repo.md',
  '/docs/security': '/security.md',
  '/pricing': '/pricing.md',
  '/trust': '/trust.md',
  '/reviewers': '/reviewers.md',
  '/changelog': '/changelog.md',
  '/status': '/status.md',
  '/start': '/start.md',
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

// The home brief's "Public catalogue: N verified packs" is written at build time; this keeps N live (5 minute cache).
const COUNT_RE = /Public catalogue: [\d,+]+ verified packs/;
async function liveCount() {
  try {
    const r = await fetch('https://api.logicpacks.io/v1/stats', { cf: { cacheTtl: 300, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
    const n = Number((await r.json())?.headline?.verified_outcomes_L2plus);
    return Number.isFinite(n) ? (n >= 1000 ? '1,000+' : n.toLocaleString('en-US')) : null;
  } catch {
    return null;
  }
}
async function withLiveCount(res) {
  const type = res.headers.get('Content-Type') || '';
  if (res.status !== 200 || !/markdown|text\/plain/.test(type)) return res;
  const body = await res.text();
  if (!COUNT_RE.test(body)) return new Response(body, res);
  const n = await liveCount();
  return new Response(n == null ? body : body.replace(new RegExp(COUNT_RE.source, 'g'), `Public catalogue: ${n} verified packs`), res);
}

import { converterRoute } from './_converter.js';
import { identityRoute } from './_identity.js';
import { spaceRoute } from './_space.js';
import { accessRoute } from './_access.js';
import { dirRoute } from './_directory.js';
import { leaderboardRoute } from './_leaderboard.js';
import { BOARD_PUBLIC } from '../src/leaderboard.js';
import { withLiveGpu } from './_gpuMd.js';
import { oldRedirect } from '../src/oldRedirects.js';
import { gpuPricesResponse } from './api/gpu-prices.js';

// One-line installers: `curl -fsSL logicpacks.io/install | sh` gets the lpc installer (= /install.sh), /start the lp start flow
// (= /lp.sh); a browser asking for HTML gets the page (/start: what it does, the checksum, how to undo; /install: the install guides).
async function installerRoute(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  if (!['/install', '/start'].includes(path) || !['GET', 'HEAD'].includes(request.method)) return null;
  const accept = request.headers.get('Accept') || '';
  // browsers and agents asking for markdown get the pages (/install = install guides, /start = this installer's page)
  if (accept.includes('text/html') || accept.includes('text/markdown')) return null;
  const res = await env.ASSETS.fetch(new URL(path === '/start' ? '/lp.sh' : '/install.sh', url));
  return new Response(res.body, { status: res.status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', Vary: 'Accept', 'X-Content-Type-Options': 'nosniff' } });
}

// Every answer that went through this code carries X-LP-Fn: 1. Static files left out by _routes.json (scripts/landing-home.mjs)
// do not, which is how the route check tells the two apart on a live deployment.
export async function onRequest(ctx) {
  const res = await route(ctx);
  try {
    const out = new Response(res.body, res);
    out.headers.set('X-LP-Fn', '1');
    return out;
  } catch {
    return res;
  }
}

// /computer: the launcher's "Connect this computer" page. Nothing after the ? goes along, so nobody can send a link with a code in it; not cached, the target may change.
const COMPUTER = 'https://machines.techrealm.online/computer';

async function route(ctx) {
  const { request, next, env } = ctx;
  if (/^\/computer\/?$/.test(new URL(request.url).pathname)) return new Response(null, { status: 302, headers: { Location: COMPUTER, 'Cache-Control': 'no-store' } });
  // Old URLs (src/oldRedirects.js): Cloudflare does not reach them in dist/_redirects, so they 301 here.
  const moved = ['GET', 'HEAD'].includes(request.method) ? oldRedirect(new URL(request.url).pathname) : null;
  if (moved) return new Response(null, { status: 301, headers: { Location: `${moved}${moved.includes('#') ? '' : new URL(request.url).search}`, 'Cache-Control': 'public, max-age=3600' } });
  const inst = await installerRoute(request, env);
  if (inst) return inst;
  const ac = await accessRoute(request, env); // /a/<supportID>: access-list share card (+ .png preview)
  if (ac) return ac;
  const sp = await spaceRoute(request, env); // /@handle, /u/<handle>, /u/<alias>, /u: the space page (public data only; see _space.js)
  if (sp) return sp;
  const dr = await dirRoute(request, env); // /spaces (the creators directory), /spaces/start, /api/spaces/directory
  if (dr) return dr;
  const id = await identityRoute(request, env); // /@handle profiles and /j/<LP-code> share links (before the converter: /j is ours)
  if (id) return id;
  const lb = BOARD_PUBLIC ? await leaderboardRoute(request, env) : null; // live /leaderboard.json and .md (off: no public ranking)
  if (lb) return lb;
  const cv = await converterRoute(request); // logicpacks.io/<owner>/<repo>: repo -> pack converter
  if (cv) return cv;
  const accept = request.headers.get('Accept') || '';
  const home = new URL(request.url);
  // A/B test retired: / is the research-lab page for everyone (abHome kept for reference).
  if (false && request.method === 'GET' && home.pathname === '/' && !accept.includes('text/markdown')) return abHome(request, next, env, home);
  // A missing agent file (*.md, *.txt, *.json, *.yaml) is a 404, never the SPA home page: agents read a 200 as "this exists".
  if (/\.(md|txt|json|ya?ml)$/i.test(home.pathname)) {
    if (/^\/(index\.md|llms-full\.txt)$/.test(home.pathname)) return withLiveCount(await next());
    if (home.pathname === '/gpu.md') return withLiveGpu(await next(), ctx, gpuPricesResponse);
    const res = await next();
    // Pack twins (/packs/<space>/<pack>.md) are not listed one by one in _headers: label them here.
    if (res.status === 200 && home.pathname.startsWith('/packs/') && home.pathname.endsWith('.md') && !(res.headers.get('Content-Type') || '').includes('text/html')) {
      const h = new Headers(res.headers);
      h.set('Content-Type', 'text/markdown; charset=utf-8');
      h.set('Access-Control-Allow-Origin', '*');
      return new Response(res.body, { status: 200, headers: h });
    }
    if (res.status === 200 && (res.headers.get('Content-Type') || '').includes('text/html'))
      return new Response(`Not found: ${home.pathname}\nIndex of agent docs: https://logicpacks.io/llms.txt\n`, { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
    return res;
  }
  // /packs/<space>/<pack>: prerendered per pack; one published after the last build gets the client-side shell.
  const pk = home.pathname.replace(/\/+$/, '').match(/^\/packs\/([a-z0-9][a-z0-9._-]*)\/([a-z0-9][a-z0-9._-]*)$/i);
  if (pk && request.method === 'GET') {
    if (accept.includes('text/markdown')) {
      const md = await env.ASSETS.fetch(new URL(`${pk[0]}.md`, home));
      if (md.ok && !(md.headers.get('Content-Type') || '').includes('text/html'))
        return new Response(md.body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=300', Vary: 'Accept' } });
    }
    const res = await next();
    if (res.status !== 404) return res;
    // Not in this build: a pack the registry lists now gets the client-side shell; any other (the packs archived on 24 Dec)
    // goes to /packs, which says it is no longer listed. If the registry doesn't answer, the shell as before.
    try {
      const r = await fetch(`https://api.logicpacks.io/v1/packs?space=${encodeURIComponent(pk[1])}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(3000) });
      if (r.ok) {
        const d = await r.json();
        if (!(d.packs || []).some((x) => x.name === pk[2] && x.visibility === 'public-approved'))
          return new Response(null, { status: 302, headers: { Location: `/packs?gone=${encodeURIComponent(`${pk[1]}/${pk[2]}`)}`, 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' } });
      }
    } catch { /* registry slow or down: fall through to the shell */ }
    const shell = await env.ASSETS.fetch(new URL('/packs/_pack', home));
    return new Response(shell.body, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Robots-Tag': 'noindex' } });
  }
  if (request.method !== 'GET' || !accept.includes('text/markdown')) return next();
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  // Course lessons (/learn/<slug>) have their twin next to them (/learn/<slug>.md).
  const twin = TWINS[path] ?? (/^\/(learn|build|install)\/[a-z0-9-]+$/.test(path) || /^\/learn\/[a-z0-9-]+\/[a-z0-9-]+$/.test(path) ? `${path}.md` : undefined);
  if (!twin) return next();
  let md = await env.ASSETS.fetch(new URL(twin, url));
  if (!md.ok) return next();
  if (twin === '/index.md') md = await withLiveCount(md);
  if (twin === '/gpu.md') md = await withLiveGpu(md, ctx, gpuPricesResponse);
  return new Response(md.body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      Vary: 'Accept',
      Link: '<https://logicpacks.io/llms.txt>; rel="describedby"',
    },
  });
}
