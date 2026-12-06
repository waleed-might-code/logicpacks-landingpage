// Snapshot of every public pack for /packs, /packs.md and /packs.json.
//   node scripts/sync-packs.mjs          registry list + usage; SPEC.md for new or changed packs (raw.githubusercontent, no API)
//   node scripts/sync-packs.mjs --full   also the file list of every pack (GitHub API via `gh`; run on a dev machine)
// Runs before every build. If the registry is unreachable the committed content/packs.json stays as it is.
// Never invents numbers: usage is null until the registry's /v1/usage answers.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const API = 'https://api.logicpacks.io';
const OUT = 'content/packs-full.json'; // everything (spec, files): prerender + /packs.json
const LITE = 'content/packs.json'; // what the browser bundle imports: no spec, no file list
const FULL = process.argv.includes('--full');
const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { packs: [] };
const oldBy = Object.fromEntries((old.packs || []).map((p) => [p.id, p]));
// Featured ("crazy") packs: the registry's own `featured` flag when it sends one, else the curated list in content/featured.json.
// /packs shows featured packs on top and everything else behind View more. Each featured row carries `saves` and `insight`.
const FEATURED = existsSync('content/featured.json') ? JSON.parse(readFileSync('content/featured.json', 'utf8')).packs || {} : {};

const get = async (path) => {
  const r = await fetch(`${API}${path}`, { headers: { Accept: 'application/json', 'User-Agent': 'logicpacks-site-build' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};

// https://github.com/Tech-Realm/space-x-public.git -> { web, owner, repo }
function gh(url) {
  const m = String(url || '').match(/github\.com[/:]([^/]+)\/([^/.]+?)(?:\.git)?\/?$/);
  return m ? { web: `https://github.com/${m[1]}/${m[2]}`, owner: m[1], repo: m[2] } : null;
}

// SPEC.md trimmed to its purpose: title, summary, Goal and the first sections (no more than ~5 KB).
const trimSpec = (md) => (md.length > 5000 ? `${md.slice(0, md.lastIndexOf('\n## ', 5000) > 0 ? md.lastIndexOf('\n## ', 5000) : 5000).trim()}\n` : md);

async function raw(g, branch, path) {
  try {
    const r = await fetch(`https://raw.githubusercontent.com/${g.owner}/${g.repo}/${branch}/${path}`, { signal: AbortSignal.timeout(10000) });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}

function tree(g) {
  try {
    const out = execFileSync('gh', ['api', `repos/${g.owner}/${g.repo}/git/trees/HEAD?recursive=1`, '--jq', '.tree[] | select(.type=="blob") | .path'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return out.split('\n').filter(Boolean);
  } catch {
    return null;
  }
}

async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

try {
  const [{ packs }, { spaces }] = await Promise.all([get('/v1/packs'), get('/v1/spaces?visibility=public')]);
  let usage = null;
  try {
    usage = await get('/v1/usage');
  } catch (e) {
    console.log(`sync-packs: no usage yet (${e.message})`);
  }
  const spaceBy = Object.fromEntries(spaces.map((s) => [s.id, s]));
  const pub = packs.filter((p) => p.visibility === 'public-approved');
  const trees = {};
  if (FULL) for (const s of spaces) { const g = gh(s.repo); if (g) trees[s.id] = tree(g); }
  const rows = await pool(pub, 12, async (p) => {
    const s = spaceBy[p.space] || {};
    const id = `${p.space}/${p.name}`;
    const g = gh(s.repo);
    const prev = oldBy[id];
    const dir = p.path || p.name;
    let spec = prev && prev.version === p.version ? prev.spec : null;
    if (spec == null && g) spec = await raw(g, 'main', `${dir}/spec/SPEC.md`);
    let files = trees[p.space] ? trees[p.space].filter((f) => f.startsWith(`${dir}/`)).map((f) => f.slice(dir.length + 1)) : prev?.files ?? null;
    return {
      id,
      space: p.space,
      name: p.name,
      version: p.version,
      category: p.category || s.category,
      summary: p.summary || '',
      level: p.verification || 'L0',
      env: p.env || [],
      tools: p.tools || [],
      checks: p.checks ?? null,
      routes: p.routes || [],
      reliability: p.reliability || null,
      featured: Boolean(p.featured ?? FEATURED[id]),
      saves: p.saves || FEATURED[id]?.saves || null,
      insight: p.insight || FEATURED[id]?.insight || null,
      repo: g ? g.web : null,
      repoName: g ? `${g.owner}/${g.repo}` : p.space,
      path: dir,
      spec: spec ? trimSpec(spec) : null,
      files,
    };
  });
  rows.sort((a, b) => a.id.localeCompare(b.id));
  const data = { generated: new Date().toISOString(), source: `${API}/v1/packs`, spaces: new Set(rows.map((r) => r.space)).size, packs: rows, usage };
  writeFileSync(OUT, `${JSON.stringify(data, null, 1)}\n`);
  writeFileSync(LITE, `${JSON.stringify({ ...data, packs: rows.map(({ spec, files, ...r }) => r) })}\n`);
  console.log(`sync-packs: ${rows.length} public packs in ${data.spaces} spaces; specs ${rows.filter((r) => r.spec).length}; files ${rows.filter((r) => r.files).length}; usage ${usage ? 'yes' : 'none'}`);
} catch (e) {
  console.log(`sync-packs: registry unreachable (${e.message}); keeping ${OUT}`);
}
