// Repo -> pack converter routing (additive; the page itself is served by convert.logicpacks.io).
//   logicpacks.io/<owner>/<repo>             primary form: the literal swap of github.com for logicpacks.io
//   logicpacks.io/github.com/<owner>/<repo>  also accepted: 301 to the primary form, except when <owner> is a
//                                            reserved site path, where it is served in place
// Site paths always win: a reserved first segment, anything with a dot in the first segment (files), /@handle.
const CONVERTER = 'https://convert.logicpacks.io';
export const RESERVED = new Set([
  // site routes (SPA + markdown twins)
  'about', 'access', 'a', 'changelog', 'compare', 'demo', 'docs', 'download', 'flood', 'for-everyone', 'how-it-works', 'learn', 'llms', 'new', 'overview',
  'packs', 'pricing', 'privacy', 'protocol', 'releases', 'research', 'safety', 'spaces', 'status', 'story', 'terms', 'thesis',
  'deploy', 'gpu', 'start', 'templates', 'trust', 'build', 'install', 'leaderboard', 'whats-new', 'why', 'why-logicpacks', 'v2', 'setup', 'keys', 'sharing', 'mcp', 'machines', 'ledgers', 'security', 'how-we-host', 'hosting', 'infrastructure', 'grants', 'reviewers', 'review', 'funding', 'numbers',
  // static folders and functions
  'api', 'assets', 'space', 'spaces-dir', 'vendor', 'value', 'home-classic', 'labs', 'badge', 'bg', 'brands', 'fonts', 'helper', 'og', 'outcomes', 'shots', 'windows', 'content',
  // legacy URLs that 301 to site pages (src/agent.js OLD_REDIRECTS)
  'pack', 'product',
  // lpc docs for agents: public/lpc/llms.txt, public/lpc/AGENTS.md (served in place, never a GitHub owner)
  'lpc',
  // /m/... redirects to the machines launcher (public/_redirects: /m/embed, /m/embed.js, /m/verify, /m/abuse)
  'm',
  // /ssh and /ssh.ps1 redirect to the one-line connect scripts (ssh.logicpacks.io)
  'ssh',
  // kept free for later
  'login', 'signup', 'account', 'settings', 'admin', 'dashboard', 'search', 'explore', 'p', 'u', 'h', 'mock', 'convert',
  'github', 'github.com', 'gitlab.com', 'blog', 'help', 'support', 'contact', 'team', 'jobs', 'press', 'legal', 'static',
]);
const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;

function proxy(request, owner, repo, rest, search) {
  const target = `${CONVERTER}/github.com/${owner}/${repo}${rest}${search}`;
  const h = new Headers();
  for (const k of ['Accept', 'User-Agent', 'Accept-Language']) if (request.headers.get(k)) h.set(k, request.headers.get(k));
  h.set('X-Forwarded-Host', 'logicpacks.io');
  return fetch(target, { method: 'GET', headers: h, redirect: 'manual' }).then((r) => {
    const out = new Headers(r.headers);
    out.append('Vary', 'Accept, User-Agent');
    return new Response(r.body, { status: r.status, headers: out });
  });
}

export async function converterRoute(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  const seg = url.pathname.split('/').filter(Boolean);
  if (seg[0] === 'github.com' && seg.length >= 3) {
    const [, owner, repoRaw, ...more] = seg;
    const repo = repoRaw.replace(/\.git$/, '');
    if (!OWNER.test(owner) || !REPO.test(repo)) return null;
    const rest = more.length ? '/' + more.join('/') : '';
    if (RESERVED.has(owner.toLowerCase())) return proxy(request, owner, repo, rest, url.search);
    return Response.redirect(`${url.origin}/${owner}/${repo}${rest}${url.search}`, 301);
  }
  if (seg.length < 2 || seg[0].startsWith('@') || seg[0].includes('.') || RESERVED.has(seg[0].toLowerCase())) return null;
  const [owner, repoRaw, ...more] = seg;
  const md = repoRaw.endsWith('.md');
  const repo = repoRaw.replace(/\.(git|md)$/, '');
  if (!OWNER.test(owner) || !REPO.test(repo)) return null;
  // only /<o>/<r>, /<o>/<r>.md, GitHub's /tree/<branch> form, the contributor invite page (/invite, /invite.md), the
  // "Edit this app" remix page (/edit, /edit.md) and access links (/access/lpx_<token>[.md|.json]); deeper paths stay with the site
  if (more.length && md) return null;
  if (more.length && more[0] !== 'tree') {
    const invitePage = more.length === 1 && ['invite', 'invite.md', 'edit', 'edit.md'].includes(more[0]);
    const accessLink = more.length === 2 && more[0] === 'access' && /^lpx_[A-Za-z0-9_-]{32,64}(\.(md|json))?$/.test(more[1]);
    if (!invitePage && !accessLink) return null;
  }
  return proxy(request, owner, repo + (md ? '.md' : ''), more.length ? '/' + more.join('/') : '', url.search);
}
