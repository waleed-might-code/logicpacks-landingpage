// /leaderboard.json and /leaderboard.md (and /leaderboard with Accept: text/markdown): live from the registry.
// The static /leaderboard.md from the build (rules only, no rows) is the fallback when the registry is unreachable.
import { boardMarkdown } from '../src/leaderboard.js';

const API = 'https://api.logicpacks.io/v1/leaderboard';
const PICK = { period: ['week', 'month', 'all'], by: ['person', 'project'], view: ['default', 'reported'] };

async function board(q) {
  const r = await fetch(`${API}?period=${q.period}&by=${q.by}&view=${q.view}`, { headers: { Accept: 'application/json' }, cf: { cacheTtl: 60 }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function params(url) {
  const q = {};
  for (const [k, vals] of Object.entries(PICK)) {
    const v = url.searchParams.get(k);
    q[k] = vals.includes(v) ? v : vals[0];
  }
  return q;
}

export async function leaderboardRoute(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const accept = request.headers.get('Accept') || '';
  const wantMd = path === '/leaderboard.md' || (path === '/leaderboard' && accept.includes('text/markdown') && !accept.startsWith('text/html'));
  if (request.method !== 'GET' || !(path === '/leaderboard.json' || wantMd)) return null;
  const headers = { 'Cache-Control': 'public, max-age=60', 'Access-Control-Allow-Origin': '*', Vary: 'Accept' };
  try {
    if (path === '/leaderboard.json') {
      const d = await board(params(url));
      return new Response(JSON.stringify(d), { headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } });
    }
    const views = [
      { period: 'week', by: 'person', view: 'default' },
      { period: 'week', by: 'person', view: 'reported' },
      { period: 'month', by: 'project', view: 'reported' },
      { period: 'all', by: 'person', view: 'reported' },
    ];
    const boards = await Promise.all(views.map(board));
    return new Response(boardMarkdown(boards), { headers: { ...headers, 'Content-Type': 'text/markdown; charset=utf-8', Link: '<https://logicpacks.io/leaderboard>; rel="canonical"' } });
  } catch {
    if (path === '/leaderboard.json') return new Response(JSON.stringify({ error: 'registry unavailable' }), { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
    const md = await env.ASSETS.fetch(new URL('/leaderboard.md', url));
    return new Response(md.body, { status: md.status, headers: { ...headers, 'Content-Type': 'text/markdown; charset=utf-8' } });
  }
}
