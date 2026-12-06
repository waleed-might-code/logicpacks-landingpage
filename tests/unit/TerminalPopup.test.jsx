import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import TerminalPopup, { MAINTENANCE, STATUS_URL, statusText } from '../../src/components/TerminalPopup';

// The pop-up never prints a raw state or error code (Waleed's screenshot 2026-12-06: "origin_offline Over ssh instead").
const tool = { id: 'python', name: 'Python', run: 'python', cmd: 'ssh -p 2200 m.logicpacks.io' };

beforeAll(() => {
  if (!customElements.get('lp-machine')) customElements.define('lp-machine', class extends HTMLElement {});
});
afterEach(() => vi.useRealTimers());

async function mountWith(detail) {
  render(<TerminalPopup tool={tool} onClose={() => {}} />);
  await act(async () => {});
  const el = document.querySelector('lp-machine');
  expect(el).not.toBeNull();
  await act(async () => { el.dispatchEvent(new CustomEvent('lpm-state', { detail })); });
  return screen.getByTestId('term-status');
}

describe('pop-up status line', () => {
  it('turns an unknown state code into a sentence and never shows the code', async () => {
    const line = await mountWith({ state: 'zz_weird_state_42' });
    expect(line.textContent).not.toMatch(/zz_weird_state_42/);
    expect(line.textContent).toMatch(/went wrong/);
  });

  it('turns an unknown error code in the message into a sentence', async () => {
    const line = await mountWith({ state: 'error', message: 'E_SOMETHING_NEW' });
    expect(line.textContent).not.toMatch(/E_SOMETHING_NEW/);
    expect(line.textContent.trim().length).toBeGreaterThan(20);
  });

  it('shows maintenance for origin_offline, with the status link and no ssh offer', async () => {
    const line = await mountWith({ state: 'error', message: 'origin_offline' });
    expect(line.textContent).not.toMatch(/origin_offline/);
    expect(line.textContent).toContain(MAINTENANCE);
    expect(line.textContent).not.toMatch(/ssh/i);
    expect(line.querySelector(`a[href="${STATUS_URL}"]`)).not.toBeNull();
  });

  it("uses the embed's own maintenance sentence when it sends one", () => {
    expect(statusText('maintenance', 'Upgrading the machines. Back at 14:05.')).toBe('Upgrading the machines. Back at 14:05.');
    expect(statusText('maintenance', '')).toBe(MAINTENANCE);
    expect(statusText('error', '', 'origin_offline')).toBe(MAINTENANCE);
  });

  it('keeps real sentences and known states', () => {
    expect(statusText('creating', 'Creating your machine…')).toBe('Creating your machine…');
    expect(statusText('connected', '')).toBe('Connected.');
    expect(statusText('error', 'rate_limited')).toMatch(/Too many tries/);
    for (const s of ['loading', 'signed-out', 'creating', 'starting', 'full', 'no-credits', 'limit', 'needs-replace', 'disconnected', 'error', 'closed', 'whatever_else']) {
      expect(statusText(s, '')).not.toMatch(/^[\w-]+$/);
    }
  });

  it("shows the embed's maintenance message as is, links Live status, and offers no ssh", async () => {
    const msg = "We're doing maintenance. Your machine and files are safe and stored. This usually takes a minute or two.";
    const line = await mountWith({ state: 'maintenance', message: msg, status_url: 'https://status.logicpacks.io', retry_in: 30 });
    expect(line.textContent).toContain(msg);
    expect(line.textContent).not.toMatch(/ssh|Retrying on its own/);
    expect(line.querySelector('a').textContent).toBe('Live status');
  });

  it('says nothing over a visible terminal while it starts, and a short word while reconnecting', () => {
    expect(statusText('creating', '', '', 'account')).toBe('');
    expect(statusText('starting', '', '', 'machine')).toBe('');
    expect(statusText('reconnecting', '')).toBe('Reconnecting…');
    expect(statusText('starting', '', '', 'opening')).toMatch(/Opening/);
  });

  it("shows Open notebook when Jupyter's link is ready and swaps in the refreshed link", async () => {
    await mountWith({ state: 'link-ready', what: 'notebook', url: 'https://m.logicpacks.io/j/one' });
    const a = screen.getByTestId('term-openlink');
    expect(a.getAttribute('href')).toBe('https://m.logicpacks.io/j/one');
    await act(async () => {
      window.dispatchEvent(new MessageEvent('message', { origin: 'https://machines.techrealm.online', data: { lpm: 'link', what: 'notebook', url: 'https://m.logicpacks.io/j/two' } }));
    });
    expect(screen.getByTestId('term-openlink').getAttribute('href')).toBe('https://m.logicpacks.io/j/two');
    await act(async () => {
      window.dispatchEvent(new MessageEvent('message', { origin: 'https://evil.example', data: { lpm: 'link', what: 'notebook', url: 'https://evil.example/x' } }));
    });
    expect(screen.getByTestId('term-openlink').getAttribute('href')).toBe('https://m.logicpacks.io/j/two');
  });
});
