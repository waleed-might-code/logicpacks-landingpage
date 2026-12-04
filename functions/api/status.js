// Live status for /status: checks each public service from Cloudflare's edge, in parallel, with short timeouts.
const CHECKS = [
  ['Registry (api.logicpacks.io)', 'https://api.logicpacks.io/v1/stats', (r, b) => r.ok && b.includes('"scope"')],
  ['Remote MCP connector (mcp.logicpacks.io)', 'https://mcp.logicpacks.io/.well-known/oauth-protected-resource', (r, b) => r.ok && b.includes('authorization_servers')],
  ['Release downloads (lp.sh manifest)', 'https://downloads.logicpacks.io/lp/latest.json', (r, b) => r.ok && b.includes('"sha256"')],
  ['PyPI package (logicpacks)', 'https://pypi.org/pypi/logicpacks/json', (r, b) => r.ok && b.includes('"version"')],
];

async function check([name, url, ok]) {
  const t = Date.now();
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { 'User-Agent': 'logicpacks-status' } });
    const b = await r.text();
    let detail = '';
    if (url.includes('latest.json') || url.includes('pypi.org')) {
      try { const j = JSON.parse(b); detail = j.version ?? j.info?.version ?? ''; } catch {}
    }
    return { name, ok: !!ok(r, b), ms: Date.now() - t, detail };
  } catch (e) {
    return { name, ok: false, ms: Date.now() - t, detail: 'unreachable' };
  }
}

export async function onRequest() {
  const services = await Promise.all(CHECKS.map(check));
  return new Response(JSON.stringify({ checked: new Date().toISOString(), ok: services.every((s) => s.ok), services }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'Access-Control-Allow-Origin': '*' },
  });
}
