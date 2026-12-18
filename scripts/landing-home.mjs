// Last build step: the new landing (landing/, copied in by scripts/sync-landing.sh) becomes the home page.
// - landing/* is copied to the site root as it is (its files use relative paths: style.css, assets/..., value/).
//   A file that would replace one of the site's own files stops the build, except index.html.
// - The home page the site had before stays at /home-classic for rollback.
// - LANDING_HOME=0, or no landing/index.html, leaves the old home page in place.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const SRC = 'landing';
const DIST = 'dist';
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const on = process.env.LANDING_HOME !== '0' && existsSync(join(SRC, 'index.html'));
const files = on ? walk(SRC).map((p) => relative(SRC, p)) : [];

// _routes.json: which requests run Functions (functions/_middleware.js). Everything dynamic or content-negotiated does;
// plain static files do not, so they cost no Workers requests and keep serving when the daily quota is used up.
// No pattern here may match a path a Function answers: /<owner>/<repo> (repo names end in .js, .sh, .css ...), /badge/*.svg,
// /api/*, /@handle, /u, /j, /install, /start, *.md|txt|json twins, and pages (markdown for agents on the same URL).
function routes() {
  // "/x/*" also matches the page /x, so a folder that shares its name with a page (grants, numbers, download, hosting, labs) is not listed:
  // its pictures and videos are covered by the media patterns, its scripts by the three patterns below.
  const STATIC_DIRS = ['assets', 'bg', 'brands', 'flood', 'fonts', 'helper', 'og', 'outcomes', 'shots', 'space', 'spaces-dir', 'windows'];
  const MEDIA = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'ico', 'mp4', 'webm', 'mp3', 'woff2', 'glb'];
  const ROOT_EXT = /\.(sh|ps1|sha256|svg|webmanifest|xml)$/;   // root files listed by exact name (never as a pattern)
  const ex = new Set();
  if (on) ex.add('/');                                          // the home page is a static file; agents use /index.md and /llms.txt
  for (const d of STATIC_DIRS) if (existsSync(join(DIST, d))) ex.add(`/${d}/*`);
  for (const e of MEDIA) ex.add(`/*.${e}`);
  for (const x of ['/learn/*.svg', '/labs/*.sh', '/download/*.sh', '/download/*.ps1', '/hosting/*.csv']) ex.add(x);
  for (const n of readdirSync(DIST)) if (statSync(join(DIST, n)).isFile() && ROOT_EXT.test(n)) ex.add(`/${n}`);
  for (const f of files) {
    const top = f.split('/')[0];
    if (f === 'index.html') continue;
    if (f.includes('/')) { ex.add(`/${top}/*`); if (f === `${top}/index.html`) ex.add(`/${top}`); }   // a landing folder page (/grants, /research): "/x/*" does not cover "/x" in practice
    else if (!MEDIA.some((e) => f.endsWith(`.${e}`))) ex.add(`/${f}`);
  }
  const exclude = [...ex].sort();
  if (exclude.length > 99) { console.error(`landing-home: ${exclude.length} exclude rules, the limit is 100 with the include`); process.exit(1); }
  writeFileSync(join(DIST, '_routes.json'), `${JSON.stringify({ version: 1, include: ['/*'], exclude }, null, 1)}\n`);
  return exclude.length;
}

if (!on) {
  console.log(`landing-home: old home page kept; _routes.json with ${routes()} static rules`);
  process.exit(0);
}
const clash = files.filter((f) => f !== 'index.html' && existsSync(join(DIST, f)));
if (clash.length) { console.error(`landing-home: these landing files would replace site files: ${clash.join(', ')}`); process.exit(1); }
const big = files.filter((f) => statSync(join(SRC, f)).size > 24 * 1024 * 1024);
if (big.length) { console.error(`landing-home: over the 25 MB file limit: ${big.join(', ')}`); process.exit(1); }

writeFileSync(join(DIST, 'home-classic.html'), readFileSync(join(DIST, 'index.html'), 'utf8').replace('<head>', '<head><meta name="robots" content="noindex">'));
for (const f of files) if (f !== 'index.html') cpSync(join(SRC, f), join(DIST, f), { recursive: true });
// A landing folder page (landing/grants/index.html) replaces the old React page at the same address: drop its prerendered
// /<x>.html, which Pages would otherwise serve for /<x> before the folder's index.html. The /<x>.md agent twin stays.
for (const f of files) { const m = f.match(/^([^/]+)\/index\.html$/); if (m && existsSync(join(DIST, `${m[1]}.html`))) { rmSync(join(DIST, `${m[1]}.html`)); console.log(`landing-home: /${m[1]} is now the landing folder page`); } }

// Cache stamp: one value from the content of every landing file (code, data, pictures, clips), so any sync changes it and nobody
// has to bump ?v= by hand. It goes on the page's own script and style links and on the modules they import (not vendor/).
const TEXT = /\.(html|js|css|json)$/;
const stampOf = createHash('sha256');
for (const f of [...files].sort()) if (!f.startsWith('vendor/')) stampOf.update(f).update(readFileSync(join(SRC, f)));   // every file: a replaced picture or clip changes it too
const V = stampOf.digest('hex').slice(0, 10);
// ...and on the demo clip's addresses (data-mp4, data-webm, data-poster), so a replaced recording is never served from a browser's old copy
const stampMedia = (t) => t.replace(/\b(data-(?:mp4|webm|poster)=")([^"?#]+)(?:\?v=[^"#]*)?(")/g, `$1$2?v=${V}$3`);
const stampHtml = (t) => stampMedia(t).replace(/\b((?:src|href)=")(?!https?:|\/\/|#|mailto:|data:)([^"?#]+\.(?:js|css))(?:\?v=[^"#]*)?(")/g, `$1$2?v=${V}$3`);
const stampJs = (t) => t.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.\/(?!vendor\/)[^'"?]+\.js)(?:\?v=[^'"]*)?\2/g, `$1$2$3?v=${V}$2`);
for (const f of files) {
  if (f.endsWith('.js') && !f.startsWith('vendor/')) writeFileSync(join(DIST, f), stampJs(readFileSync(join(SRC, f), 'utf8')));
  else if (f.endsWith('.html') && f !== 'index.html') writeFileSync(join(DIST, f), stampHtml(readFileSync(join(SRC, f), 'utf8')));
}

// The page itself: what the site adds for search engines and agents (the landing folder does not know its address).
let html = stampHtml(readFileSync(join(SRC, 'index.html'), 'utf8'));
const head = [
  '<link rel="canonical" href="https://logicpacks.io/">',
  '<meta property="og:url" content="https://logicpacks.io/">',
  /og:image/.test(html) ? '' : '<meta property="og:image" content="https://logicpacks.io/og/home.png">',
  /rel="icon"/.test(html) ? '' : '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  '<link rel="alternate" type="text/markdown" href="https://logicpacks.io/index.md" title="LogicPacks for agents">',
  '<link rel="describedby" href="https://logicpacks.io/llms.txt">',
].filter(Boolean).join('\n');
// The landing reads its own data files (pricing.json, catalog.json, apps.live.json) with a 4 second give-up. On a real
// connection, while the page starts WebGL and pulls its pictures, those answers arrive later than that and the page
// then shows no prices and no catalogue (seen on the preview, 2026-12-10). So the three files ride inside the page and
// the page's fetch for exactly those names is answered at once. The files themselves stay at their addresses.
const DATA = ['pricing.json', 'catalog.json', 'apps.live.json'].filter((f) => existsSync(join(SRC, f)));
const inline = Object.fromEntries(DATA.map((f) => [f, JSON.parse(readFileSync(join(SRC, f), 'utf8'))]));
const dataTag = `<script type="application/json" id="lp-landing-data">${JSON.stringify(inline).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '')}</script>
<script>(function(){try{var d=JSON.parse(document.getElementById('lp-landing-data').textContent),f=window.fetch;window.fetch=function(u){var k=typeof u==='string'?u.split('?')[0]:'';return Object.prototype.hasOwnProperty.call(d,k)?Promise.resolve(new Response(JSON.stringify(d[k]),{status:200,headers:{'Content-Type':'application/json'}})):f.apply(this,arguments)}}catch(e){}})()</script>`;
if (!html.includes('</head>')) { console.error('landing-home: landing/index.html has no </head>'); process.exit(1); }
html = html.replace('</head>', `${head}\n${dataTag}\n</head>`);
writeFileSync(join(DIST, 'index.html'), html);
console.log(`landing-home: ${files.length} landing files at the site root; old home at /home-classic; cache stamp ${V}; _routes.json with ${routes()} static rules`);
