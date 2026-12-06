import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync, readdirSync } from 'node:fs';
import App from '../../src/App';
import { HOSTING, PHOTO_SLOTS, hostingView } from '../../src/hosting';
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

  it('renders the question as the h1, real numbers with their date range, placeholders for photos and the downloads', () => {
    at('/how-we-host');
    const v = hostingView();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(HOSTING_QUESTION);
    expect(screen.getByTestId('host-stamp')).toHaveTextContent(`${v.stamp.from} to ${v.stamp.through} Pakistan time`);
    expect(screen.getByTestId('host-stats')).toHaveTextContent(String(v.uptime.since_new_monitor.up_pct));
    expect(screen.getByTestId('host-stats')).toHaveTextContent(`since ${v.uptime.newFrom}`);
    expect(screen.getAllByTestId('host-photo')).toHaveLength(PHOTO_SLOTS.length);
    expect(screen.getByTestId('host-photos')).toHaveTextContent('Main server photo: coming');
    const dl = screen.getByTestId('host-downloads');
    for (const f of ['daily.csv', 'hourly.csv', 'incidents.csv', 'summary.json']) expect(within(dl).getByRole('link', { name: f })).toHaveAttribute('href', `/hosting/${f}`);
    expect(document.body).toHaveTextContent('We do not show a cost.');
    expect(document.body).toHaveTextContent('no record');
    for (const id of ['uptime-days', 'uptime-hours', 'power-hours', 'grid-days', 'solar-days', 'soc-days']) expect(screen.getByTestId(id).querySelector('svg[role=img]')).toHaveAttribute('aria-label');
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
        expect(a.previousSibling?.textContent ?? a.parentElement.textContent).toMatch(/Pakistan/);
      }
      unmount();
    }
  });
});
