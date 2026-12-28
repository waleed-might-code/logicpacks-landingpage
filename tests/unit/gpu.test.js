import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { summarize, query, MODELS, GRANT_GPUS } from '../../functions/_gpuPrices.js';
import { GPU_LIVE, WAYS, SAFETY, GPU_TERMS, FAQ, GPU_PAGE, minutesFor } from '../../src/gpu.js';
import { RESERVED } from '../../functions/_converter.js';

describe('gpu prices', () => {
  it('summarizes offers: lowest, median, vram, count', () => {
    const r = summarize('RTX 3090', [{ dph_total: 0.3, gpu_ram: 24576 }, { dph_total: 0.42, gpu_ram: 24576 }, { dph_total: 0.2, gpu_ram: 24576 }]);
    expect(r).toEqual({ gpu: 'RTX 3090', vram_gb: 24, available: 3, lowest_credits_h: 20, median_credits_h: 30, grant_ok: true });
    expect(summarize('H200', [])).toEqual({ gpu: 'H200', available: 0, grant_ok: false });
  });
  it('asks only for reliable, verified, on-demand single GPUs', () => {
    const q = query('RTX 4090');
    expect(q.verified.eq).toBe(true);
    expect(q.reliability2.gte).toBe(0.98);
    expect(q.type).toBe('on-demand');
    expect(q.num_gpus.eq).toBe(1);
    expect(MODELS).toEqual(expect.arrayContaining(['RTX 3090', 'RTX 4090', 'A100 SXM4', 'H100 SXM', 'L40S']));
    expect(GRANT_GPUS).not.toContain('H100 SXM');
  });
  it('r1-gpu-api-exposes-provider-cost: /gpu.json, the snapshot and the page data carry credits per hour, never dollar prices', async () => {
    const fake = async () => new Response(JSON.stringify({ offers: [{ dph_total: 0.2, gpu_ram: 24576 }, { dph_total: 0.3, gpu_ram: 24576 }] }), { status: 200 });
    const { fetchPrices } = await import('../../functions/_gpuPrices.js');
    const live = await fetchPrices(fake);
    const snap = JSON.parse(readFileSync('public/gpu-prices.json', 'utf8'));
    for (const d of [live, snap]) {
      expect(JSON.stringify(d)).not.toMatch(/usd|USD|\$/);
      for (const m of d.models.filter((x) => x.available)) { expect(typeof m.lowest_credits_h).toBe('number'); expect(typeof m.median_credits_h).toBe('number'); }
    }
    expect(live.models[0].lowest_credits_h).toBe(20);
    const md = (await import('../../src/gpuMd.js')).gpuLlmsSection();
    expect(md).not.toMatch(/\$\d/);
  });
  it('r1-gpu-api-exposes-provider-cost: the home page ticker orders cards by credits, never reading a dollar field first', () => {
    const html = readFileSync('landing/index.html', 'utf8');
    const line = html.split('\n').find((l) => l.includes("fetch('/gpu-prices.json'"));
    expect(line).toBeTruthy();
    const next = html.slice(html.indexOf(line)).split('\n')[1];
    expect(next).toContain('median_credits_h');
  });
  it('r1-gpu-web-max-spend-undocumented: the page uses the documented --max-credits (credits), not the hidden --max-spend (dollars)', () => {
    const cmds = WAYS.flatMap((w) => w.cmds).join('\n');
    expect(cmds).not.toContain('--max-spend');
    expect(cmds).toContain('logicpacks gpu launch --gpu 4090 --hours 1 --max-credits 100');
  });
  it('r1-gpu-web-table-missing-cards: the price table has every card a grant can use, the same list as the page', async () => {
    for (const g of GRANT_GPUS) expect(MODELS).toContain(g);
    const page = await import('../../src/gpu.js');
    expect(page.GRANT_GPUS).toEqual(GRANT_GPUS);
  });
});

describe('gpu copy', () => {
  const all = JSON.stringify({ WAYS, SAFETY, GPU_TERMS, FAQ, GPU_PAGE });
  it('never claims free GPUs for everyone, markup or a paid plan', () => {
    expect(all).not.toMatch(/free GPUs for everyone(?!\?)/i);
    expect(all).toMatch(/Is this free GPUs for everyone\?/);
    expect(all).not.toMatch(/\bmarkup of\b|we charge/i);
    expect(GPU_PAGE.payLine).toBe('Pay your provider directly (bring your own account), apply for a grant, or add pay as you go credits.');
    expect(all).toMatch(/aim to review within 24 hours/);
    expect(all).not.toMatch(/guaranteed within 24/i);
  });
  it('credit math', () => {
    expect(minutesFor(60, 55)).toBe(65);
    expect(minutesFor(60, 30)).toBe(120);
  });
  it('keeps /gpu off the repo converter', () => {
    expect(RESERVED.has('gpu')).toBe(true);
  });
  it('links deploy and the gpu CLI now that lp 1.0.22 is on PyPI (2026-12-06)', () => {
    expect(GPU_LIVE.deploy).toBe(true);
    expect(GPU_LIVE.cli).toBe(true);
  });
});
