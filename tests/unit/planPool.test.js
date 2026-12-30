import { describe, expect, it } from 'vitest';
import { poolFromLive, poolLine, snapOk, tokensWords } from '../../src/planPoolLive.js';
import { POOL_EQ, POOL_FALLBACK, POOL_LINE, PLAN_ROWS } from '../../src/hosted.js';

// coordinator 2026-12-24: the $1 plan's public numbers follow the registry's live plan. Waleed 29 Dec: GPU minutes exact, never
// rounded down to 15 minute steps (r1-billing-gpu-minutes-figures-disagree: Pricing 75 or 90 while Billing said 86)
describe('the $1 plan numbers from the live plan', () => {
  const live = { tokens: 940000000, images: 67, video_seconds: 55, gpu_minutes: 86, compute_hours: 150, text: 'x' };
  it('tokens round down to two figures; GPU minutes are the registry\'s exact figure', () => {
    expect(poolFromLive(live)).toEqual({ tokens: '940 million', images: 67, video_seconds: 55, gpu_minutes: 86, compute_hours: 150 });
    expect(poolFromLive({ ...live, gpu_minutes: 91 }).gpu_minutes).toBe(91);
    expect(poolLine(poolFromLive(live))).toContain('up to 86 GPU minutes');
    expect(tokensWords(1_590_000_000)).toBe('1.5 billion');
    expect(tokensWords(1_000_000_000)).toBe('1 billion');
    expect(tokensWords(947_000_000)).toBe('940 million');
    expect(poolFromLive({ ...live, gpu_minutes: 10 }).gpu_minutes).toBe(10);
  });
  it('keeps what it had when the answer is odd', () => {
    for (const bad of [null, {}, { ...live, images: -1 }, { ...live, gpu_minutes: '90' }, { ...live, tokens: 5 }]) expect(poolFromLive(bad)).toBeNull();
    expect(snapOk({ tokens: '940 million', images: 1, video_seconds: 2, gpu_minutes: 3, compute_hours: 4 })).toBe(true);
    expect(snapOk({ tokens: 'lots', images: 1, video_seconds: 2, gpu_minutes: 3, compute_hours: 4 })).toBe(false);
  });
  it('the Pricing row says the snapshot, never money', () => {
    expect(POOL_LINE).toBe(poolLine(POOL_EQ));
    expect(PLAN_ROWS.find((r) => r[0] === 'AI, images and video')[3]).toBe(POOL_LINE);
    expect(POOL_LINE).not.toMatch(/\$/);
    expect(Number.isInteger(POOL_EQ.gpu_minutes) && POOL_EQ.gpu_minutes > 0).toBe(true);
    // the fallback never promises more than the registry gives: Waleed's exact 86, not the 96 of the registry's offline price
    expect(POOL_FALLBACK.gpu_minutes).toBe(86);
  });
});
