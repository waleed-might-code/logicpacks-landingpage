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
  it('shows the three ways in: one line (Mac/Linux and Windows), ssh, browser', () => {
    expect(MACHINES.connect.map((w) => w.cmd || w.href)).toEqual([
      'curl -fsSL https://ssh.logicpacks.io | sh', 'irm https://ssh.logicpacks.io/ps | iex', FRONT, 'https://logicpacks.io/m']);
    expect(MACHINES.start[1][0]).toBe('curl -fsSL https://ssh.logicpacks.io | sh');
  });
  it('shows the machine CLI now that lp 1.0.22 is on PyPI (2026-12-06)', () => {
    expect(REAL_LIVE.machinesCli).toBe(true);
    expect(MACHINES.agents.length).toBeGreaterThan(0);
    expect(all).toMatch(/10 active hours a month \(UTC calendar month/);   // live guest limit (LPM_MONTHLY, 2026-12-25)
  });
  it('blocks mail ports and never promises uptime', () => {
    expect(all).toMatch(/25, 465, 587, 2525/);
    expect(all).toMatch(/No uptime promise/);
    expect(all).not.toMatch(/guaranteed|99\.9/i);
  });
});
