// E2E round 1 medium site bugs (28 Dec). Each block fails on c6d8680 and passes with its fix.
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { DOCS, docHtml } from '../../src/docs';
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
      '| GPU | VRAM | Lowest / hour | Median / hour | Available | Grant |', '| --- | --- | --- | --- | --- | --- |',
      '| A100 SXM4 80 GB | 80 GB | $0.74 | $1.01 | 16 |  |', '| RTX 4090 24 GB | 24 GB | $0.34 | $0.46 | 54 | Yes |', '', 'on-demand, 1 GPU'].join('\n');
    const live = { updated_iso: '2026-12-28T20:19:51Z', models: [
      { gpu: 'A100 SXM4', vram_gb: 40, available: 10, lowest_usd_h: 0.544, median_usd_h: 0.799, grant_ok: false },
      { gpu: 'RTX 4090', vram_gb: 24, available: 50, lowest_usd_h: 0.38, median_usd_h: 0.5, grant_ok: true },
      { gpu: 'H200', available: 0, grant_ok: false }] };
    const res = new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
    const out = await (await withLiveGpu(res, {}, async () => new Response(JSON.stringify(live)))).text();
    expect(out).toContain('updated 2026-12-28 20:19 UTC');
    expect(out).toContain('| A100 SXM4 40 GB | 40 GB | $0.54 | $0.80 | 10 |  |');
    expect(out).toContain('| RTX 4090 24 GB | 24 GB | $0.38 | $0.50 | 50 | Yes |');
    expect(out).toContain('| H200 | - | - | - | none now |  |');
    expect(out).not.toContain('$0.74');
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
