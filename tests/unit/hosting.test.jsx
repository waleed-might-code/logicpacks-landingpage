import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync, readdirSync } from 'node:fs';
import App from '../../src/App';
import { HOSTING, PHOTO_SLOTS, PLANNED_STOP, PLANNED_STOP_LIVE, SUPPORT_EMAIL, SUPPORT_URL, WAITLIST_API, WAITLIST_SOURCE, hostingView } from '../../src/hosting';
import { FREE_TIER_NOTICE } from '../../src/computeNotice';
import { TERMS } from '../../src/deployTerms';
import { MACHINE_TERMS, MACHINES } from '../../src/machines';
import { vi } from 'vitest';
import { HOSTING_QUESTION, HOSTING_URL } from '../../src/computeNotice';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('/how-we-host (public/hosting/summary.json)', () => {
  it('shows nothing without data and never invents numbers', () => {
    expect(hostingView(null)).toBeNull();
    expect(hostingView({ days: { n: 0 } })).toBeNull();
  });

  it('the data file holds aggregates only: equal-length day columns, a delay, and no cost or tariff', () => {
    expect(HOSTING).toBeTruthy();
    const d = HOSTING.days;
    for (const k of Object.keys(d).filter((x) => Array.isArray(d[x]))) expect(d[k]).toHaveLength(d.n);
    expect(HOSTING.delay_hours).toBeGreaterThanOrEqual(3);
    d.up_min.forEach((u, i) => expect(u + d.down_min[i] + d.norecord_min[i]).toBeLessThanOrEqual(1440));
    expect(JSON.stringify(HOSTING)).not.toMatch(/tariff|cost|price|rupee|pkr/i);
  });

  it('nothing published names a place below the country, an address, a person or another service', () => {
    const dir = 'public/hosting';
    const text = readdirSync(dir).filter((f) => /\.(json|csv)$/.test(f)).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
    expect(text).not.toMatch(/\b(?:\d{1,3}\.){3}\d{1,3}\b/);
    expect(text).not.toMatch(/(?:[0-9a-f]{2}:){5}[0-9a-f]{2}/i);
    expect(text).not.toMatch(/@|lahore|karachi|islamabad|waleed|techrealm|bringit|phone|camera|presence/i);
  });

  it('leads with the real data points, the forecast hit rate, the cut interval and uptime', () => {
    at('/how-we-host');
    const v = hostingView();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(HOSTING_QUESTION);
    expect(v.dataPoints).toBe(HOSTING.dataset.tables.filter((t) => ['host_up', 'solar_metrics', 'server_power', 'net_ping'].includes(t.table)).reduce((a, t) => a + t.rows, 0));
    expect(screen.getByTestId('host-lead')).toHaveTextContent(`${v.dataPoints.toLocaleString('en-US')} data points`);
    expect(screen.getByTestId('host-stamp')).toHaveTextContent(`${v.stamp.from} to ${v.stamp.through}, Pakistan time`);
    const f = HOSTING.forecast;
    expect(f.seen).toBeLessThanOrEqual(f.cuts);
    expect(f.replay_seen).toBeLessThanOrEqual(f.replay_cuts);
    expect(screen.getByTestId('host-stats')).toHaveTextContent(`${f.seen}/${f.cuts}`);
    expect(screen.getByTestId('host-stats')).toHaveTextContent(String(v.uptime.since_new_monitor.up_pct));
    expect(document.body).toHaveTextContent(`Electricity goes out every ${v.cutEvery} hours`);
    expect(document.body).toHaveTextContent('Nothing on this planet is perfect');
    expect(document.body).not.toHaveTextContent(/we know exactly/i);
    expect(screen.getAllByTestId('host-photo')).toHaveLength(PHOTO_SLOTS.length);
    for (const id of ['uptime-days', 'uptime-hours', 'grid-days']) expect(screen.getByTestId(id).querySelector('svg[role=img]')).toHaveAttribute('aria-label');
    for (const t of ['T3500', 'R740', '300 Mbps']) expect(screen.getByTestId('host-next')).toHaveTextContent(t);
    expect(screen.getByTestId('host-next').textContent.match(/planned/g)).toHaveLength(3);
    expect(screen.getByTestId('host-we-host')).toHaveTextContent(/Android workspacesplanned/);
  });

  it('planned stops: the sentence only when PLANNED_STOP_LIVE, the count only when the log has real stops', () => {
    at('/how-we-host');
    const how = screen.getByTestId('host-how');
    expect(how).toHaveTextContent(`Our guard has done it ${HOSTING.guard.battery + HOSTING.guard.load} times.`);
    if (PLANNED_STOP_LIVE) expect(how).toHaveTextContent(PLANNED_STOP);
    else expect(how).not.toHaveTextContent(/warning|notice|grace|minutes to finish/i);
    const n = HOSTING.planned_stops?.stops;
    if (n) expect(how).toHaveTextContent(`Planned stops so far: ${n}.`); else expect(how).not.toHaveTextContent('Planned stops so far');
  });

  it('support opens a dialog with our email and a prefilled mail; no payment link unless SUPPORT_URL is set', () => {
    at('/how-we-host');
    expect(screen.queryByTestId('support-dialog')).toBeNull();
    fireEvent.click(screen.getByTestId('support-open'));
    const d = screen.getByRole('dialog');
    expect(d).toHaveTextContent(SUPPORT_EMAIL);
    const mail = screen.getByTestId('support-mail');
    expect(mail).toHaveTextContent('Do you want to support?');
    expect(mail.getAttribute('href')).toMatch(new RegExp(`^mailto:${SUPPORT_EMAIL}\\?subject=.+&body=.+`));
    expect(screen.queryByText('Donate') == null).toBe(!SUPPORT_URL);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('support-dialog')).toBeNull();
  });

  it('the cluster waitlist posts the email with source "cluster" and shows success, rate-limit and offline states', async () => {
    const calls = [];
    const replies = [{ ok: true, status: 200 }, { ok: false, status: 429 }, null];
    const orig = global.fetch;
    global.fetch = vi.fn(async (url, init) => { calls.push([url, JSON.parse(init.body)]); const r = replies.shift(); if (!r) throw new Error('offline'); return { ...r, json: async () => ({}) }; });
    try {
      for (const want of [/on the list/, /Too many tries/, /Could not reach/]) {
        const { unmount } = at('/how-we-host');
        fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@example.com' } });
        fireEvent.submit(screen.getByTestId('cluster-waitlist'));
        await waitFor(() => expect(screen.getByTestId('cluster-waitlist-msg')).toHaveTextContent(want));
        unmount();
      }
      expect(calls[0]).toEqual([WAITLIST_API, { email: 'a@example.com', source: WAITLIST_SOURCE }]);
      expect(WAITLIST_SOURCE).toBe('cluster');
    } finally { global.fetch = orig; }
  });

  it('never calls our hosting home-hosted, a homelab or a home, and names no city (Waleed 2026-12-06)', () => {
    const NOT_HOME = /home-hosted|homelab|home ?lab|in a home|home in pakistan|home server|lahore|karachi|islamabad|rawalpindi|raspberry|data cent(er|re)|devices are secured|solar|inverter|battery bank/i;
    const texts = [FREE_TIER_NOTICE, ...TERMS, ...MACHINE_TERMS, MACHINES.notice2, readFileSync('src/agent.js', 'utf8'), readFileSync('src/release.js', 'utf8'), readFileSync('src/components/TerminalPopup.jsx', 'utf8'), readFileSync('src/App.jsx', 'utf8'), readFileSync('src/pages/HowWeHost.jsx', 'utf8')];
    for (const t of texts) expect(t).not.toMatch(NOT_HOME);
    at('/how-we-host');
    expect(document.body.textContent).not.toMatch(NOT_HOME);
    expect(document.body.textContent).not.toMatch(/\bVPS\b|\bPi\b/);
    expect(JSON.stringify(HOSTING)).not.toMatch(/homelab|\bVPS\b|\bPi\b|raspberry/i);
  });

  it('the (i) next to the Pakistan line is a labelled link to the page on /, /machines, /machines/terms and /deploy/terms', () => {
    for (const path of ['/', '/machines', '/machines/terms', '/deploy/terms']) {
      const { unmount } = at(path);
      const links = screen.getAllByTestId('host-info');
      expect(links.length).toBeGreaterThanOrEqual(1);
      for (const a of links) {
        expect(a.tagName).toBe('A');
        expect(a).toHaveAttribute('href', HOSTING_URL);
        expect(a.getAttribute('aria-label')).toContain(HOSTING_QUESTION);
        expect(a.previousSibling?.textContent ?? a.parentElement.textContent).toMatch(/Pakistan|production-grade servers/);
      }
      unmount();
    }
  });
});
