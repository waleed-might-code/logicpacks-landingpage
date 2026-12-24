import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync, readdirSync } from 'node:fs';
import App from '../../src/App';
import { HOSTING, HOSTING_LEAD, HOSTING_TITLE, PLANNED_STOP, PLANNED_STOP_LIVE, hostingView } from '../../src/hosting';
import { FREE_TIER_NOTICE } from '../../src/computeNotice';
import { TERMS } from '../../src/deployTerms';
import { MACHINE_TERMS, MACHINES } from '../../src/machines';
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

  it('host-neutral (2026-12-24): leads with Hosted by LogicPacks and uptime; no place, hardware, power or setup details', () => {
    at('/how-we-host');
    const v = hostingView();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(HOSTING_TITLE);
    expect(screen.getByTestId('host-lead')).toHaveTextContent(HOSTING_LEAD);
    expect(screen.getByTestId('host-stamp')).toHaveTextContent(`Uptime data: ${v.stamp.from} to ${v.stamp.through}.`);
    expect(screen.getByTestId('host-stats')).toHaveTextContent(String(v.uptime.since_new_monitor.up_pct));
    for (const id of ['uptime-days', 'uptime-hours']) expect(screen.getByTestId(id).querySelector('svg[role=img]')).toHaveAttribute('aria-label');
    expect(screen.getByTestId('host-we-host')).toHaveTextContent(/Android workspacesplanned/);
    const page = document.body.textContent;
    expect(page).not.toMatch(/pakistan|power cut|grid|bare-metal|gateway|clean energy|reserve|guard|cluster|\bRAM\b|forecast|data points|photo/i);
    expect(page).not.toMatch(/PowerEdge|Xeon|T3500|R740|300 Mbps/);
    expect(screen.queryByTestId('host-photo')).toBeNull();
    expect(screen.queryByTestId('support-open')).toBeNull();
    expect(screen.queryByTestId('cluster-waitlist')).toBeNull();
    expect(page).not.toMatch(/\/hosting\/(daily|hourly|incidents)\.csv/);
  });

  it('planned stops: the neutral sentence only when PLANNED_STOP_LIVE, and no stop counts', () => {
    at('/how-we-host');
    const how = screen.getByTestId('host-how');
    if (PLANNED_STOP_LIVE) expect(how).toHaveTextContent(PLANNED_STOP);
    else expect(how).not.toHaveTextContent(/warning|notice|grace|minutes to finish/i);
    expect(how).not.toHaveTextContent(/Planned stops so far|guard|power/i);
  });

  it('page titles and the agent index name no place or hardware for /how-we-host', () => {
    for (const f of ['src/App.jsx', 'src/agent.js']) {
      const line = readFileSync(f, 'utf8').split('\n').find((l) => l.includes("'/how-we-host'") && /title|summary|LogicPacks'/.test(l));
      expect(line).toBeTruthy();
      expect(line).not.toMatch(/pakistan|own hardware|bare-metal|power|grid/i);
    }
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

  it('the (i) next to the servers line is a labelled link to the page on /, /machines, /machines/terms and /deploy/terms', () => {
    for (const path of ['/', '/machines', '/machines/terms', '/deploy/terms']) {
      const { unmount } = at(path);
      const links = screen.getAllByTestId('host-info');
      expect(links.length).toBeGreaterThanOrEqual(1);
      for (const a of links) {
        expect(a.tagName).toBe('A');
        expect(a).toHaveAttribute('href', HOSTING_URL);
        expect(a.getAttribute('aria-label')).toContain(HOSTING_QUESTION);
        expect(a.previousSibling?.textContent ?? a.parentElement.textContent).toMatch(/production-grade servers/);
        expect(a.getAttribute('aria-label')).not.toMatch(/pakistan/i);
      }
      unmount();
    }
  });
});
