// Build-time snapshot of the lpc release for /download: the version the one-line installers pin (public/install.sh),
// the SHA-256 of its PyPI files, and the native binaries manifest from GitHub Releases (Tech-Realm/logicpacks-cli,
// tag bin-latest, manifest.json: release-window/lpc-manifest.md). Writes src/lpcRelease.json. A part that cannot be
// fetched (offline build, release not published yet) keeps its previous value when it is for the same version,
// else null, and the page says the checksums are published with the release. LPC_RELEASE_OFFLINE=1 skips the network.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = 'src/lpcRelease.json';
const REPO = 'Tech-Realm/logicpacks-cli';
const MANIFEST = process.env.LPC_MANIFEST_URL || `https://github.com/${REPO}/releases/download/bin-latest/manifest.json`;
const HEX = /^[0-9a-f]{64}$/;

const sh = readFileSync('public/install.sh', 'utf8');
const ps = readFileSync('public/install.ps1', 'utf8');
const pin = sh.match(/^LPC_VERSION_PIN="([^"]+)"/m)?.[1];
const psPin = ps.match(/^\$LpcVersionPin = '([^']+)'/m)?.[1];
if (!pin || pin !== psPin) throw new Error(`public/install.sh pins ${pin}, public/install.ps1 pins ${psPin}: they must name the same lpc version`);

const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
const offline = process.env.LPC_RELEASE_OFFLINE === '1';

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { 'User-Agent': 'logicpacks-site-build' } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

async function pypi() {
  const d = await getJson(`https://pypi.org/pypi/logicpacks/${pin}/json`);
  const files = d.urls.map((u) => ({ name: u.filename, sha256: u.digests.sha256, url: u.url })).filter((f) => HEX.test(f.sha256));
  if (!files.length) throw new Error('no files');
  return files;
}

async function binaries() {
  const m = await getJson(MANIFEST);
  if (!m || typeof m.version !== 'string' || typeof m.files !== 'object') throw new Error('bad manifest');
  const files = {};
  for (const [k, v] of Object.entries(m.files)) {
    if (!/^(lpws|m70|cloudflared)-(darwin|linux|windows)-(arm64|x64)$/.test(k) || !HEX.test(v?.sha256 ?? '')) continue;
    const url = /^https:\/\//.test(v.url) ? v.url : `https://github.com/${REPO}/releases/download/bin-v${m.version}/${v.url}`;
    files[k] = { sha256: v.sha256, size: Number(v.size) || 0, url };
  }
  return { version: m.version, files };
}

async function part(name, fn, keep) {
  if (offline) return keep;
  try {
    return await fn();
  } catch (e) {
    console.log(`lpc release: ${name} not available (${e.message}); ${keep ? 'keeping the previous snapshot' : 'none yet'}`);
    return keep;
  }
}

const samePin = prev.lpc === pin;
const out = {
  lpc: pin,
  pypi: await part('PyPI files', pypi, samePin ? prev.pypi ?? null : null),
  binaries: await part('binaries manifest', binaries, prev.binaries ?? null),
};
writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
console.log(`lpc release: lpc ${pin}, PyPI ${out.pypi ? `${out.pypi.length} files` : 'not yet'}, binaries ${out.binaries ? `${out.binaries.version} (${Object.keys(out.binaries.files).length} files)` : 'not yet'}`);
