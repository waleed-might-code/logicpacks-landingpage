import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { GpuStatus } from '../../src/pages/Gpu';

// r2-gpu-grant-status-leaks-balance / r3-gpu-grant-status-claimed-launch-hint: the public grant status link renders with the launcher's
// answer before (balance + launch hint) and after (no balance, no hint, claimed_note) the fix; they ship in the same window.
const BASE = { id: 'gg_abcdefghijklmnop', status: 'approved', gpu: 'RTX 4090', minutes: 60, credits: 20, created: 1798000000, claimed: true };
const show = async (answer) => {
  Object.defineProperty(window.navigator, 'userAgent', { value: 'Mozilla/5.0 test', configurable: true });   // the page loads only outside jsdom
  // the grant answer for the launcher; an empty conversation for the request's messages (Talk, registry /v1/web/access/talk)
  vi.stubGlobal('fetch', (u) => Promise.resolve(new Response(JSON.stringify(String(u).endsWith(`/v1/gpu/grants/${BASE.id}`) ? answer : { messages: [] }), { status: 200 })));
  window.history.pushState({}, '', `/gpu/status?id=${BASE.id}`);
  render(<MemoryRouter><GpuStatus /></MemoryRouter>);
  await screen.findByText('Approved.');
  return screen.getByTestId('grant-status').textContent;
};
afterEach(() => { cleanup(); vi.unstubAllGlobals(); delete window.navigator.userAgent; window.history.pushState({}, '', '/'); });

describe('the public grant status page', () => {
  it('the new answer: no balance, no launch command, says it is claimed', async () => {
    const t = await show({ ...BASE, claimed_note: 'Claimed: the credits are on the account that claimed it. Sign in there to use them (logicpacks gpu credits).' });
    expect(t).toContain('20 GPU credits');
    expect(t).not.toContain('Balance now');
    expect(t).not.toContain('gpu launch');
    expect(screen.getByTestId('grant-claimed-note').textContent).toContain('on the account that claimed it');
  });
  it('the older answer still renders as before', async () => {
    const t = await show({ ...BASE, balance: 21, next: `launch: logicpacks gpu launch --grant ${BASE.id} --gpu <model>` });
    expect(t).toContain('Balance now: 21 credits.');
    expect(screen.queryByTestId('grant-claimed-note')).toBeNull();
  });
});
