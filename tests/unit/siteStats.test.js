import { describe, expect, it } from 'vitest';
import { appStat, byTheNumbers, fmtCount, SITE_STATS } from '../../src/siteStats';

describe('By the numbers', () => {
  it('the data the site ships has no machines, no token usage and no totals', () => {
    expect(Object.keys(SITE_STATS).sort()).toEqual(['cloudflare', 'updated']);
    expect(Object.keys(SITE_STATS.cloudflare)).toEqual(['apps']);
  });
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
    const b = byTheNumbers({ updated: '2026-12-05', cloudflare: { window: { from: '2026-11-05', to: '2026-12-04' }, totals: { requests: 10, visits: 5, apps: 1 }, apps: [{ name: 'x' }] }, tokens: { since: '2026-04-26', to: '2026-12-05', combined: { total_with_cache_reads: 10, total_without_cache_reads: 5 } } });
    expect(b.source).toMatch(/Cloudflare analytics, last 30 days/);
    expect(b.source).toMatch(/Updated \d{4}-\d{2}-\d{2}/);
    const tok = b.items.find((i) => i.id === 'tokens');
    if (tok) expect(tok.label).toMatch(/processed by our AI coding agents/);
  });
});
