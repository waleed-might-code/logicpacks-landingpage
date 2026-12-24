import { describe, expect, it } from 'vitest';
import { poolFromLive, poolLine, snapOk, tokensWords } from '../../src/planPoolLive.js';
import { POOL_EQ, POOL_LINE, PLAN_ROWS } from '../../src/hosted.js';

// coordinator 2026-12-24: the $1 plan's public numbers follow the registry's live plan and always round down
describe('the $1 plan numbers from the live plan', () => {
  const live = { tokens: 940000000, images: 67, video_seconds: 55, gpu_minutes: 86, compute_hours: 150, text: 'x' };
  it('rounds down: tokens to two figures, GPU to 15 minute steps', () => {
    expect(poolFromLive(live)).toEqual({ tokens: '940 million', images: 67, video_seconds: 55, gpu_minutes: 75, compute_hours: 150 });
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
    expect(POOL_EQ.gpu_minutes % 15 === 0 || POOL_EQ.gpu_minutes < 15).toBe(true);
  });
});
