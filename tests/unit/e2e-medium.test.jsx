// E2E round 1 medium site bugs (28 Dec). Each block fails on c6d8680 and passes with its fix.
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { DOCS, docHtml, docMarkdown } from '../../src/docs';
import { hostingView } from '../../src/hosting';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('r1-site-docs-relative-md-links-404: /docs/* links work', () => {
  it('no doc page has a relative .md link (it would resolve under /docs/ and 404)', () => {
    for (const d of DOCS) {
      const html = docHtml(d.slug);
      const bad = [...html.matchAll(/href="(?!https?:|\/|#|mailto:)([^"]*\.md[^"]*)"/g)].map((m) => m[1]);
      expect(bad, d.slug).toEqual([]);
    }
  });
  it('setup links to the keys page and the pack format page', () => {
    const html = docHtml('setup');
    expect(html).toContain('href="/docs/mcp"');
    expect(html).not.toContain('href="pack-format.md"');
  });
});

describe('r1-site-gpu-md-stale-prices: /gpu.md shows the live prices', () => {
  it('the middleware swaps the build snapshot table and time for the live copy', async () => {
    const { withLiveGpu } = await import('../../functions/_gpuMd.js');
    const md = ['## What a GPU costs right now', '', 'Prices from independent GPU cloud providers, updated 2026-12-28 15:37 UTC.', '',
      '| GPU | VRAM | From, credits / hour | Typical, credits / hour | Available | Grant |', '| --- | --- | --- | --- | --- | --- |',
      '| A100 SXM4 80 GB | 80 GB | 74.0 | 101.0 | 16 |  |', '| RTX 4090 24 GB | 24 GB | 34.0 | 46.0 | 54 | Yes |', '', 'on-demand, 1 GPU'].join('\n');
    const live = { updated_iso: '2026-12-28T20:19:51Z', models: [
      { gpu: 'A100 SXM4', vram_gb: 40, available: 10, lowest_credits_h: 54.4, median_credits_h: 79.9, grant_ok: false },
      { gpu: 'RTX 4090', vram_gb: 24, available: 50, lowest_usd_h: 0.38, median_usd_h: 0.5, grant_ok: true },   // a copy in the older shape (dollars only)
      { gpu: 'H200', available: 0, grant_ok: false }] };
    const res = new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
    const out = await (await withLiveGpu(res, {}, async () => new Response(JSON.stringify(live)))).text();
    expect(out).toContain('updated 2026-12-28 20:19 UTC');
    expect(out).toContain('| A100 SXM4 40 GB | 40 GB | 54.4 | 79.9 | 10 |  |');
    expect(out).toContain('| RTX 4090 24 GB | 24 GB | 38.0 | 50.0 | 50 | Yes |');
    expect(out).toContain('| H200 | - | - | - | none now |  |');
    expect(out).not.toContain('74.0');
    expect(out).not.toMatch(/\$/);   // r1-gpu-api-exposes-provider-cost: credits per hour, never a dollar price
    expect(out).toContain('on-demand, 1 GPU');
  });
  it('/gpu.md goes through the live rewrite in the middleware', async () => {
    const { readFileSync } = await import('node:fs');
    const mw = readFileSync('functions/_middleware.js', 'utf8');
    expect(mw).toMatch(/'\/gpu\.md'\) return withLiveGpu/);
    expect(mw).toMatch(/twin === '\/gpu\.md'\) md = await withLiveGpu/);
  });
});

describe('r1-site-how-we-host-stale-uptime: no "right now" claim from baked data', () => {
  it('the unbroken-run number is dated with the data, never "right now"', () => {
    const { container } = at('/how-we-host');
    const text = container.textContent;
    expect(text).not.toMatch(/right now/i);
    expect(text).toContain(`up without a break`);
    expect(text).toContain(`as of ${hostingView().stamp.through} UTC`);
  });
});

describe('r1-site-legacy-pages-dead-nav-links: no link to a removed page', () => {
  it('the legacy header and footer on /terms, /privacy, /download and /about link only to live pages', () => {
    for (const path of ['/terms', '/privacy', '/download', '/about']) {
      const { container, unmount } = at(path);
      const hrefs = [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
      for (const dead of ['/new', '/story', '/overview', '/whats-new', '/releases']) expect(hrefs, `${path} -> ${dead}`).not.toContain(dead);
      unmount();
    }
  });
  it('the middleware 301s the old URLs (Cloudflare stopped reading those dist/_redirects lines)', async () => {
    const { onRequest } = await import('../../functions/_middleware.js');
    for (const [from, to] of [['/new', '/how-it-works'], ['/story', '/thesis'], ['/overview', '/how-it-works'], ['/hosting', '/how-we-host'], ['/pack/x/y', '/spaces']]) {
      const res = await onRequest({ request: new Request(`https://logicpacks.io${from}`), env: {}, next: async () => new Response('static 404', { status: 404 }), waitUntil() {} });
      expect(res.status, from).toBe(301);
      expect(res.headers.get('Location'), from).toBe(to);
    }
  });
});

describe('r1-site-home-mobile-video-weight: the phone home page stays light', () => {
  it('phone loops are 540p and small (were 1080p, 2-3 MB each, ~8 MB per visit)', async () => {
    const { readdirSync, statSync } = await import('node:fs');
    const dir = 'landing/assets/loops/m';
    const mp4 = readdirSync(dir).filter((f) => f.endsWith('.mp4'));
    expect(mp4.length).toBeGreaterThan(0);
    for (const f of mp4) expect(statSync(`${dir}/${f}`).size, f).toBeLessThan(700 * 1024);
    const hero = statSync(`${dir}/hero.mp4`).size, two = Math.max(...mp4.filter((f) => f !== 'hero.mp4').map((f) => statSync(`${dir}/${f}`).size));
    expect(hero + 2 * two).toBeLessThan(2 * 1024 * 1024);   // hero + the chapter in view + one more, after a scroll
  });
  it('phones do not fetch the next chapter film ahead of time', async () => {
    const { readFileSync } = await import('node:fs');
    const html = readFileSync('landing/index.html', 'utf8');
    expect(html).toMatch(/function warm\(k\)\{var v=L\[k\];if\(window\.LPO==='m'\)return;/);
  });
});

describe('r1-site-gpu-grant-limits-contradict: one GPU grant description everywhere', () => {
  it('no page says "up to 1 hour", "mid-range" or "fast GPU" for the grant, and the run limit is 2 hours everywhere', async () => {
    const { readFileSync } = await import('node:fs');
    const files = ['src/gpu.js', 'src/gpuMd.js', 'src/release.js', 'src/agent.js', 'src/hosted.js', 'src/pages/Gpu.jsx', 'landing/grants/index.html'];
    for (const f of files) {
      const t = readFileSync(f, 'utf8');
      expect(t, f).not.toMatch(/GPU grant \(up to 1 hour\)|Up to 1 hour by default|about 1 hour of a mid-range GPU|an hour on a fast GPU|about an hour of a GPU/);
    }
    const { GRANT_RUN_LIMIT, COMPUTE_LINE, WAYS } = await import('../../src/gpu');
    expect(GRANT_RUN_LIMIT).toBe('One GPU at a time, up to 2 hours a run');
    expect(COMPUTE_LINE).toContain('60 GPU credits by default');
    expect(WAYS.find((w) => w.id === 'grant').body).toContain(GRANT_RUN_LIMIT);
    expect(readFileSync('landing/grants/index.html', 'utf8')).toContain('up to 2 hours a run');
  });
  it('/gpu: the grant box and the form agree with the 2-hour run limit', () => {
    const { container } = at('/gpu');
    expect(container.textContent).not.toMatch(/Up to 1 hour by default/);
    expect(container.textContent).toContain('One GPU at a time, up to 2 hours a run');
    const opts = [...container.querySelectorAll('select[name="minutes"] option')].map((o) => Number(o.value));
    if (opts.length) expect(Math.max(...opts)).toBe(120);
  });
});

describe('r1-site-setup-lp-login-no-lp-command: pip/pipx/uvx installs have only `logicpacks`', () => {
  it('setup.md tells people to run logicpacks login and does not claim pipx/uvx add lp', () => {
    const md = docMarkdown('setup');
    expect(md).toContain('then `logicpacks login`');
    expect(md).not.toMatch(/then `lp login`/);
    expect(md).not.toMatch(/All of these install the `logicpacks` command \(also `lp`/);
    expect(md).toMatch(/pipx and uvx\s+install only `logicpacks`/);
  });
  it('the home "paste this into your agent" prompt and the deploy agent prompt use logicpacks', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('landing/index.html', 'utf8')).toContain('sign in with logicpacks login');
    const { AGENT_PROMPT } = await import('../../src/deploy');
    expect(AGENT_PROMPT).toContain('pip install -U logicpacks');
    expect(AGENT_PROMPT).not.toMatch(/`lp /);
    expect(docMarkdown('deploys')).toContain('type `logicpacks login` and `logicpacks deploy`');
  });
});
