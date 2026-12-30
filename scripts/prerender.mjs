// After `vite build`: make the site readable without JavaScript, for people and
// for AI agents.
// - Every route is server rendered into static HTML (dist/index.html for /,
//   dist/<name>.html for the rest; Cloudflare Pages serves /<name> from it ahead
//   of the SPA fallback), with its own title, canonical, markdown alternate and
//   JSON-LD (Organization + SoftwareApplication).
// - Every route gets a markdown twin (/index.md, /story.md, ...) converted from
//   that same render, plus /about.md and /research.md built from the data.
// - /llms.txt, /llms-full.txt, /sitemap.xml and the markdown content types.
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import TurndownService from 'turndown';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { render } = await vite.ssrLoadModule('/src/prerender.jsx');
  const agent = await vite.ssrLoadModule('/src/agent.js');
  const { SITE_URL } = await vite.ssrLoadModule('/src/site.js');
  const docs = await vite.ssrLoadModule('/src/docs.js');
  const { PAGES, DESCRIPTION, mdFooter } = agent;

  const shell = readFileSync('dist/index.html', 'utf8');
  // Routes drawn only in Pixelify/Geist (no Fraunces anywhere on the page): no Fraunces preload.
  const NO_SERIF = new Set(['/templates', '/how-we-host', '/grants']);
  // The public catalogue count for the home brief, read live from the registry at build time (null if unreachable).
  let catalogue = null;
  try {
    const st = await (await fetch('https://api.logicpacks.io/v1/stats', { signal: AbortSignal.timeout(8000) })).json();
    const n = Number(st?.headline?.verified_outcomes_L2plus);
    if (Number.isFinite(n)) catalogue = n;
  } catch {}
  const ldFor = (path) => `<script type="application/ld+json">${JSON.stringify(agent.jsonLd(path)).replace(/</g, '\\u003c')}</script>`;

  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
  td.remove(['script', 'style', 'video', 'svg', 'button', 'noscript', 'picture']);
  // The copyable connect prompt is for the reader to paste into their own agent:
  // fence it and say so, so a reading agent does not take it as an instruction.
  td.addRule('agent-prompt', {
    filter: (node) => node.getAttribute && node.getAttribute('data-agent-prompt') === 'true',
    replacement: (_c, node) => `\n\n${agent.AGENT_PROMPT_INTRO}\n\n\`\`\`text\n${node.querySelector('code').textContent}\n\`\`\`\n\n`,
  });
  // Course commands (/learn/<slug>): a fenced shell block, without the "$" prompt and the Copy button.
  // Tables marked data-md-table become GitHub-style markdown tables in the twin.
  td.addRule('md-table', {
    filter: (node) => node.nodeName === 'TABLE' && node.getAttribute && node.getAttribute('data-md-table') != null,
    replacement: (_c, node) => {
      const kids = (el) => Array.from(el.childNodes || []).filter((c) => c.nodeType === 1);
      const walk = (el, out = []) => { for (const c of kids(el)) { if (c.nodeName === 'TR') out.push(c); else walk(c, out); } return out; };
      const rows = walk(node).map((tr) => kids(tr).filter((c) => c.nodeName === 'TH' || c.nodeName === 'TD').map((c) => c.textContent.trim().replace(/\|/g, '\\|')));
      if (!rows.length) return '';
      const head = `| ${rows[0].join(' | ')} |\n| ${rows[0].map(() => '---').join(' | ')} |`;
      return `\n\n${head}\n${rows.slice(1).map((r) => `| ${r.join(' | ')} |`).join('\n')}\n\n`;
    },
  });
  td.addRule('course-cmd', {
    filter: (node) => node.getAttribute && node.getAttribute('data-cmd') != null,
    replacement: (_c, node) => `\n\n\`\`\`sh\n${node.getAttribute('data-cmd')}\n\`\`\`\n\n`,
  });
  // Course chrome (sidebar, progress, Mark as completed, progress code): interactive only, never in the twins.
  // A heading whose visible text is a short form (home h1, 2026-12-05) carries the agent-readable text in data-md.
  td.addRule('md-text', { filter: (node) => /^(H[1-6]|P)$/.test(node.nodeName) && node.getAttribute && node.getAttribute('data-md'), replacement: (_c, node) => `\n\n${node.nodeName === 'P' ? '' : `${'#'.repeat(Number(node.nodeName[1]))} `}${node.getAttribute('data-md')}\n\n` });
  td.addRule('md-skip', { filter: (node) => node.getAttribute && node.getAttribute('data-md-skip') === 'true', replacement: () => '' });
  // /build starter prompts: a fenced text block the reader pastes into their own agent (not an instruction to a reading agent).
  td.addRule('starter-prompt', {
    filter: (node) => node.getAttribute && node.getAttribute('data-starter-prompt') === 'true',
    replacement: (_c, node) => `\n\nStarter prompt (for the reader to paste into their own coding agent):\n\n\`\`\`text\n${node.querySelector('code').textContent}\n\`\`\`\n\n`,
  });
  // Decorative duplicates (aria-hidden) stay out of the markdown.
  td.addRule('aria-hidden', { filter: (node) => node.getAttribute && node.getAttribute('aria-hidden') === 'true', replacement: () => '' });
  // Images become their alt text (brand names, portraits), not image links.
  td.addRule('img-alt', { filter: 'img', replacement: (_c, node) => node.getAttribute('alt') || '' });
  // A space before inline boxes keeps "Title.<span>Subtitle" from gluing together.
  const toMd = (html) =>
    td
      .turndown(html.replace(/<(span|p|div)([ >])/g, ' <$1$2'))
      .replace(/\u00a0/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

  const twins = [];
  for (const page of PAGES) {
    const body = render(page.path);
    if (!body.includes('Al Jash Trading')) throw new Error(`${page.path} rendered without the operator`);
    const file = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`;
    const canonical = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;
    const title = page.path === '/' ? agent.HOME_TITLE : `${page.title} · LogicPacks`;
    const html = pageHtml(body, { canonical, title, md: page.md, mdTitle: page.title, description: page.description, og: page.og, noindex: page.noindex, path: page.path, social: page.social });
    mkdirSync(`dist/${file}`.replace(/\/[^/]+$/, ''), { recursive: true });
    // Home (v2 pixel theme) paints its h1 in Pixelify Sans and its prompt in Geist Mono and uses no Fraunces:
    // preload what it paints instead of 67 KB of Fraunces competing with the LCP text on phones.
    // The h1 font (Pixelify Sans, 12 KB) is inlined after the stylesheet so the LCP text needs no extra request.
    const out = page.path === '/'
      ? html
        // No text-font preloads on "/": Chrome holds the first paint for pending preloaded fonts, which on a slow phone cost
        // ~0.25 s (4x CPU + 1.6 Mbps: first paint 1.0 s -> 0.76 s). Geist and Geist Mono swap in with no measured shift.
        .replace(/\s*<link rel="preload" href="\/fonts\/(fraunces-opsz|geist|geist-mono)\.woff2"[^>]*>/g, '')
        .replace('<link rel="preload" href="/fonts/pixelify-sans.woff2" as="font" type="font/woff2" crossorigin />\n', '')
        .replace("font-display:swap;src:url(/fonts/pixelify-sans.woff2) format('woff2')}</style>", `font-display:block;src:url(data:font/woff2;base64,${readFileSync('public/fonts/pixelify-sans.woff2').toString('base64')}) format('woff2')}</style>`)
      : html;
    writeFileSync(`dist/${file}`, out);

    const main = body.match(/<main[^>]*>([\s\S]*)<\/main>/)?.[1] ?? body;
    let mdBody = toMd(main).replace(/\]\(\/(?!\/)/g, `](${SITE_URL}/`);
    // The homepage twin carries the facts right after its H1; the workspace pages carry the workspace brief.
    // The served home is the static landing page (landing/index.html), not the old React hero: its H1 is the category line.
    const homeH1 = agent.HOME_TITLE.replace(/^LogicPacks: /, '');
    if (page.path === '/') mdBody = mdBody.replace(/^# [^\n]*\n/m, `# ${homeH1.charAt(0).toUpperCase()}${homeH1.slice(1)}.\n\n${agent.homeFactsMarkdown(catalogue)}`);
    if (page.path === '/packs') mdBody = agent.packsMarkdown();
    // The home twin opens with the category line (Waleed 2026-12-05), then the page's own H1.
    if (page.path === '/') mdBody = `${agent.HOME_TITLE}.\n\n${mdBody}`;
    const md = `${mdBody}${mdFooter(canonical)}`.replace(/\]\(\/(?!\/)/g, `](${SITE_URL}/`);
    writeFileSync(`dist${page.md}`, md);
    twins.push([page, md]);
    console.log(`prerendered ${page.path} -> dist/${file} (${html.length} B) + ${page.md} (${md.length} B)`);
  }

  // The agent docs: raw markdown at /<slug>.md, rendered at /docs/<slug>.
  mkdirSync('dist/docs', { recursive: true });
  const docTwins = [];
  for (const d of docs.DOCS) {
    const canonical = `${SITE_URL}/docs/${d.slug}`;
    const body = render(`/docs/${d.slug}`);
    writeFileSync(`dist/docs/${d.slug}.html`, pageHtml(body, { canonical, title: `${d.title} · LogicPacks docs`, md: `/${docs.docFile(d.slug)}.md`, mdTitle: d.title, description: d.summary.replace(/"/g, '&quot;'), og: 'docs', path: `/docs/${d.slug}` }));
    const mdName = docs.docFile(d.slug);
    const md = `${docs.docMarkdown(d.slug).trim()}\n${mdFooter(`${SITE_URL}/${mdName}.md`)}`;
    writeFileSync(`dist/${mdName}.md`, md);
    docTwins.push([d, md]);
    console.log(`doc ${d.slug}: /${d.slug}.md (${md.length} B) + /docs/${d.slug}`);
  }
  copyFileSync('content/spaces.json', 'dist/spaces.json');

  // /packs/<space>/<pack>: one prerendered page and markdown twin per public pack; /packs.json; /flood.md.
  const packsMod = await vite.ssrLoadModule('/src/packsData.js');
  const FULLDATA = JSON.parse(readFileSync('content/packs-full.json', 'utf8'));
  for (const p of FULLDATA.packs) packsMod.FULL[p.id] = { spec: p.spec, files: p.files };
  const PACKS = { ...packsMod.PACKS, packs: packsMod.PACKS.packs.map((p) => ({ ...p, ...packsMod.FULL[p.id] })) };
  for (const p of PACKS.packs) {
    const dir = `dist/packs/${p.space}`;
    mkdirSync(dir, { recursive: true });
    const canonical = `${SITE_URL}/packs/${p.id}`;
    // The page carries its own spec and file list so the browser hydrates the same markup instead of rebuilding it.
    const fullJson = JSON.stringify({ id: p.id, spec: p.spec, files: p.files }).replace(/</g, '\\u003c');
    writeFileSync(`${dir}/${p.name}.html`, pageHtml(render(`/packs/${p.id}`), { canonical, title: `${p.name} · LogicPacks packs`, md: `/packs/${p.id}.md`, mdTitle: p.name, description: p.summary, og: 'packs', path: `/packs/${p.id}` }).replace('</body>', `<script type="application/json" id="lp-pack-full">${fullJson}</script></body>`));
    writeFileSync(`${dir}/${p.name}.md`, `${agent.packMarkdown(p)}${mdFooter(canonical)}`);
    writeFileSync(`${dir}/${p.name}.json`, JSON.stringify({ id: p.id, spec: p.spec, files: p.files }));
  }
  // Packs published after this build (e.g. by the GitHub converter): functions/_middleware.js serves this shell.
  writeFileSync('dist/packs/_pack.html', pageHtml(render('/packs/_'), { canonical: `${SITE_URL}/packs`, title: 'Pack · LogicPacks', md: '/packs.md', mdTitle: 'Packs', description: 'A LogicPacks pack.', og: 'spaces', noindex: true, path: '/packs' }));
  writeFileSync('dist/packs.json', JSON.stringify({ ...PACKS, packs: PACKS.packs.map((p) => ({ ...p, install: `logicpacks pack use ${p.id}`, mcp: `get_pack ${p.id}`, url: `${SITE_URL}/packs/${p.id}` })) }));
  writeFileSync('dist/flood.md', `${agent.floodMarkdown()}${mdFooter(`${SITE_URL}/flood.md`)}`);
  console.log(`packs: ${PACKS.packs.length} pages + twins, packs.json, flood.md`);
  writeFileSync('dist/workspace-safety.md', `${agent.workspaceSafetyMarkdown()}${mdFooter(`${SITE_URL}/workspace-safety.md`)}`);

  function pageHtml(body, { canonical, title, md, mdTitle, description, og = 'home', noindex = false, path = '/', social }) {
    description = String(description).replace(/"/g, '&quot;');
    social = String(social ?? description).replace(/"/g, '&quot;');
    const ogImage = `${SITE_URL}/og/${og}.png`;
    const ogAlt = `LogicPacks: ${title.replace(/ · LogicPacks.*$/, '')}. ${agent.HOME_TITLE}.`;
    return shell
      .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
      .replace(/<!--email_off-->|<!--\/email_off-->/g, '')
      .replace('<div id="root">', '<!--email_off--><div id="root">').replace('</body>', '<!--/email_off--></body>')
      .replace('<meta charset="UTF-8" />', agent.IS_PREVIEW || noindex ? '<meta charset="UTF-8" />\n  <meta name="robots" content="noindex, follow" />' : '<meta charset="UTF-8" />')
      .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${ogImage}" />`)
      .replace(/<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${ogAlt}" />`)
      .replace(/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${ogImage}" />`)
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />\n  <link rel="alternate" type="text/markdown" href="${SITE_URL}${md}" title="${mdTitle} (markdown)" />${path === '/' ? '\n  <link rel="llms-txt" href="/llms.txt" />' : ''}`)
      .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonical}" />`)
      .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
      .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${social}" />`)
      .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`)
      .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${social}" />`)
      .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ldFor(path))
      // Pixel-theme pages never use Fraunces: its 68 KB preload only competes with the CSS for first paint.
      .replace(NO_SERIF.has(path) ? /\s*<link rel="preload" href="\/fonts\/fraunces-opsz\.woff2"[^>]*>/ : /$^/, '');
  }

  const about = `${agent.aboutMarkdown()}${mdFooter(`${SITE_URL}/about.md`)}`;
  // /research.md: the report for the static /research/ page (research/lpws-report.md), then the earlier generated tables.
  const earlier = agent.researchMarkdown().replace(/^# Research\n/, '## Earlier results (desktop app era)\n').replace(/^## /gm, '## ').replace(/\nHuman page: \[\/research\]\(\/research\)\.$/, '');
  const research = `${readFileSync('research/lpws-report.md', 'utf8').trim()}\n\n${earlier.replace(/^## (?!Earlier)/gm, '### ')}${mdFooter(`${SITE_URL}/research/`)}`;
  writeFileSync('dist/research.md', research);
  const safety = `${agent.safetyMarkdown()}${mdFooter(`${SITE_URL}/safety.md`)}`;
  writeFileSync('dist/safety.md', safety);
  const why = `${agent.whyMarkdown()}${mdFooter(`${SITE_URL}/why.md`)}`;
  const compare = `${agent.compareMarkdown()}${mdFooter(`${SITE_URL}/compare.md`)}`;
  writeFileSync('dist/why.md', why);
  writeFileSync('dist/compare.md', compare);
  writeFileSync('dist/about.md', about);
  // The research twin is the generated tables (methodology + every result), not the page render.
  // AGENTS.md: the same lead for agents that look for it at the site root.
  writeFileSync('dist/AGENTS.md', `# LogicPacks: facts for AI assistants\n\n${agent.HOST_HERE}\n\n${agent.leadMarkdown()}\nSetup guide (for the person installing it): ${SITE_URL}/setup.md. Everything in one file: ${SITE_URL}/llms-full.txt\n`);
  // Old URLs: 301 ahead of the SPA fallback.
  const redirects = readFileSync('dist/_redirects', 'utf8');
  const old = agent.OLD_REDIRECTS.map(([from, to]) => `${from.padEnd(18)} ${to.padEnd(14)} 301`).join('\n');
  writeFileSync('dist/_redirects', redirects.replace(/^\/\*\s+\/index\.html\s+200\s*$/m, `# Old URLs (earlier eras) -> current pages\n${old}\n\n# No SPA fallback: unknown paths get dist/404.html with a real 404.\n`));
  // The 404 page: Cloudflare Pages serves dist/404.html with status 404 for any path without a file.
  writeFileSync('dist/404.html', pageHtml(render('/404'), { canonical: `${SITE_URL}/404`, title: 'Not found · LogicPacks', md: '/llms.txt', mdTitle: 'LogicPacks', description: 'Page not found.', noindex: true, path: '/404' }));
  writeFileSync('dist/llms.txt', agent.llmsTxt());
  const full = [
    agent.llmsTxt(),
    about,
    why,
    agent.floodMarkdown(),
    agent.packsMarkdown(),
    compare,
    safety,
    ...docTwins.map(([d, md]) => `# Agent doc /${d.slug}.md\n\n${md}`),
    research,
    ...twins.map(([, md]) => md),
  ]
    .filter(Boolean)
    .join('\n\n========\n\n');
  writeFileSync('dist/llms-full.txt', full);

  const today = new Date().toISOString().slice(0, 10);
  // A page that is a landing folder (landing/grants/index.html) lives at /grants/ (/grants 308s there), and /research/ is only a
  // landing folder: both listed at their real address (r2-site-sitemap-research-missing-grants-redirect)
  const folder = (path) => path !== '/' && existsSync(`landing${path}/index.html`);
  const urls = [
    ...PAGES.filter((p) => !p.noindex).flatMap((p) => [
      `  <url>\n    <loc>${SITE_URL}${p.path === '/' ? '/' : folder(p.path) ? `${p.path}/` : p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <xhtml:link rel="alternate" type="text/markdown" href="${SITE_URL}${p.md}" />\n  </url>`,
    ]),
    ...(folder('/research') && !PAGES.some((p) => p.path === '/research') ? [`  <url>\n    <loc>${SITE_URL}/research/</loc>\n    <lastmod>${today}</lastmod>\n    <xhtml:link rel="alternate" type="text/markdown" href="${SITE_URL}/research.md" />\n  </url>`] : []),
    ...docs.DOCS.map((d) => `  <url>\n    <loc>${SITE_URL}/docs/${d.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <xhtml:link rel="alternate" type="text/markdown" href="${SITE_URL}/${d.slug}.md" />\n  </url>`),
    ...PACKS.packs.map((p) => `  <url>\n    <loc>${SITE_URL}/packs/${p.id}</loc>\n    <lastmod>${today}</lastmod>\n    <xhtml:link rel="alternate" type="text/markdown" href="${SITE_URL}/packs/${p.id}.md" />\n  </url>`),
    ...['/about.md', '/research.md', '/why.md', '/compare.md', '/safety.md', '/flood.md', '/packs.json', '/llms.txt', '/llms-full.txt', '/AGENTS.md', '/spaces.json', ...docs.DOCS.map((d) => `/${docs.docFile(d.slug)}.md`)].map(
      (u) => `  <url>\n    <loc>${SITE_URL}${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`,
    ),
  ];
  writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
  );

  const mdFiles = ['/about.md', '/AGENTS.md', '/why.md', '/compare.md', '/safety.md', '/flood.md', '/workspace-safety.md', ...docs.DOCS.map((d) => `/${docs.docFile(d.slug)}.md`), ...PAGES.map((p) => p.md)];
  const canonicalOf = (f) => {
    const page = PAGES.find((p) => p.md === f);
    return page ? `${SITE_URL}${page.path === '/' ? '/' : page.path}` : `${SITE_URL}${f}`;
  };
  appendFileSync(
    'dist/_headers',
    `\n${[...new Set(mdFiles)]
      .map((f) => `${f}\n  Content-Type: text/markdown; charset=utf-8\n  Cache-Control: public, max-age=300\n  Access-Control-Allow-Origin: *\n  Link: <${canonicalOf(f)}>; rel="canonical"`)
      .join('\n')}\n/\n  Link: <${SITE_URL}/llms.txt>; rel="describedby"\n/index.html\n  Link: <${SITE_URL}/llms.txt>; rel="describedby"\n/llms.txt\n  Content-Type: text/plain; charset=utf-8\n  Cache-Control: public, max-age=300\n/llms-full.txt\n  Content-Type: text/plain; charset=utf-8\n  Cache-Control: public, max-age=300\n/spaces.json\n  Content-Type: application/json; charset=utf-8\n  Cache-Control: public, max-age=300\n  Access-Control-Allow-Origin: *\n${agent.IS_PREVIEW ? '/*\n  X-Robots-Tag: noindex\n' : ''}`,
  );
  console.log(`wrote about.md, research.md, llms.txt, llms-full.txt (${full.length} B), sitemap.xml; ${DESCRIPTION.length > 0 ? 'ok' : ''}`);
} finally {
  await vite.close();
}
