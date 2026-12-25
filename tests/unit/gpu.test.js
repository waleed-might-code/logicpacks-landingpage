import { describe, expect, it } from 'vitest';
import { summarize, query, MODELS, GRANT_GPUS } from '../../functions/_gpuPrices.js';
import { GPU_LIVE, WAYS, SAFETY, GPU_TERMS, FAQ, GPU_PAGE, minutesFor } from '../../src/gpu.js';
import { RESERVED } from '../../functions/_converter.js';

describe('gpu prices', () => {
  it('summarizes offers: lowest, median, vram, count', () => {
    const r = summarize('RTX 3090', [{ dph_total: 0.3, gpu_ram: 24576 }, { dph_total: 0.42, gpu_ram: 24576 }, { dph_total: 0.2, gpu_ram: 24576 }]);
    expect(r).toEqual({ gpu: 'RTX 3090', vram_gb: 24, available: 3, lowest_usd_h: 0.2, median_usd_h: 0.3, grant_ok: true });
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
    expect(minutesFor(60, 0.55)).toBe(65);
    expect(minutesFor(60, 0.3)).toBe(120);
  });
  it('keeps /gpu off the repo converter', () => {
    expect(RESERVED.has('gpu')).toBe(true);
  });
  it('links deploy and the gpu CLI now that lp 1.0.22 is on PyPI (2026-12-06)', () => {
    expect(GPU_LIVE.deploy).toBe(true);
    expect(GPU_LIVE.cli).toBe(true);
  });
});
