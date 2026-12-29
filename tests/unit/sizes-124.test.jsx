// r1-site-pricing-medium-same-cpu-ram (Waleed 29 Dec): Medium had Small's CPU and memory at twice the credits. The sizes
// now go 1:2:4 like the price, the same numbers as deployd/machines.py SIZES. Fails on 92f66c7, passes with the fix.
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const SERVER = { small: '1 vCPU, 1 GB RAM, 10 GB disk', medium: '2 vCPU, 2 GB RAM, 20 GB disk', large: '4 vCPU, 4 GB RAM, 40 GB disk' };

describe('r1-site-pricing-medium-same-cpu-ram', () => {
  it('/machines lists the server\'s 1:2:4 sizes', async () => {
    const { MACHINES } = await import('../../src/machines');
    for (const [n, spec] of Object.entries(SERVER)) expect(MACHINES.sizes.find(([k]) => k === n)[1]).toMatch(new RegExp('^' + spec));
    const text = at('/machines').container.textContent;
    expect(text).toContain(SERVER.medium);
    expect(text).not.toMatch(/15 GB disk|25 GB disk/);
  });

  it('/pricing gives Medium more CPU and memory than Small, and no note that only the disk differs', async () => {
    const { PLAN_NOTE } = await import('../../src/hosted');
    expect(PLAN_NOTE).toMatch(/Small: 1 vCPU, 1 GB RAM, 10 GB disk, 1 workspace credit an hour/);
    expect(PLAN_NOTE).toMatch(/Medium: 2 vCPU, 2 GB RAM, 20 GB disk, 2 credits an hour/);
    expect(PLAN_NOTE).toMatch(/Large \(students[^)]*\): 4 vCPU, 4 GB RAM, 40 GB disk, 4 credits an hour/);
    expect(PLAN_NOTE).not.toMatch(/more room for files|15 GB|25 GB/);
    const text = at('/pricing').container.textContent;
    expect(text).toContain('Medium: 2 vCPU, 2 GB RAM, 20 GB disk');
    expect(text).not.toMatch(/Medium: 1 vCPU/);
  });
});
