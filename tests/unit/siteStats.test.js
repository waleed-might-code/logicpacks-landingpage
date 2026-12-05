import { describe, expect, it } from 'vitest';
import { appStat, byTheNumbers, fmtCount, SITE_STATS } from '../../src/siteStats';

describe('By the numbers (public/site-stats.json)', () => {
  it('formats with k/M/billion and never rounds up', () => {
    expect(fmtCount(999)).toBe('999');
    expect(fmtCount(37599)).toBe('37.5k');
    expect(fmtCount(2_399_999)).toBe('2.3M');
    expect(fmtCount(53_999_000_000)).toBe('53.9 billion');
  });
  it('shows nothing without data', () => {
    expect(byTheNumbers(null)).toBeNull();
    expect(byTheNumbers({ updated: '2026-12-05' })).toBeNull();
    expect(appStat('Tech-Realm/pack-protocol', { cloudflare: { apps: [] } })).toBeNull();
  });
  it('names its source and date, and says tokens are processed by our agents, not served', () => {
    if (!SITE_STATS) return;
    const b = byTheNumbers();
    expect(b.source).toMatch(/Cloudflare analytics, last 30 days/);
    expect(b.source).toMatch(/Updated \d{4}-\d{2}-\d{2}/);
    const tok = b.items.find((i) => i.id === 'tokens');
    if (tok) expect(tok.label).toMatch(/processed by our AI coding agents/);
  });
});
