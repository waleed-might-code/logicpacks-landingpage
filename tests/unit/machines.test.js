import { describe, expect, it } from 'vitest';
import { MACHINES, MACHINE_TERMS, FRONT } from '../../src/machines.js';
import { FREE_TIER_NOTICE, PAID_TIER_WAITLIST } from '../../src/computeNotice.js';
import { REAL_LIVE } from '../../src/release.js';

describe('machines copy', () => {
  const all = JSON.stringify({ MACHINES, MACHINE_TERMS });
  it('uses the shared free-tier notice and the paid waitlist line', () => {
    expect(MACHINES.notice).toBe(FREE_TIER_NOTICE);
    expect(MACHINES.paid).toBe(PAID_TIER_WAITLIST);
    expect(MACHINE_TERMS.join(' ')).toContain(FREE_TIER_NOTICE);
  });
  it('shows the live front door with its port', () => {
    expect(FRONT).toBe('ssh -p 2200 m.logicpacks.io');
    expect(MACHINES.start[0][0]).toBe(FRONT);
  });
  it('holds the unreleased CLI until lp 1.0.22', () => {
    expect(REAL_LIVE.machinesCli).toBe(false);
    expect(MACHINES.agentsSoon).toMatch(/lp 1\.0\.22/);
    expect(all).toMatch(/with lp 1\.0\.22\) gives the free tier/);
  });
  it('blocks mail ports and never promises uptime', () => {
    expect(all).toMatch(/25, 465, 587, 2525/);
    expect(all).toMatch(/No uptime promise/);
    expect(all).not.toMatch(/guaranteed|99\.9/i);
  });
});
