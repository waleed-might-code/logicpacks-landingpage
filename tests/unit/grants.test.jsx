import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { existsSync, readFileSync, statSync } from 'node:fs';
import App from '../../src/App';
import { FUNDERS, GRANT_FUNDERS, INFRA, PLACES, hashedHits } from '../lib/hashed-words.js';
import { GRANT_API, MEDIA, MODELS, MODEL_COUNT, PROGRAMS, BY_REQUEST } from '../../src/grants';
import { GUEST_FREE } from '../../src/machines';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const FORBIDDEN = /pakistan|homelab|home-hosted|\bVPS\b|solar/i;

describe('/grants', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('leads with live compute, real machine numbers, and one card per program', () => {
    at('/grants');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Compute for your idea.');
    expect(screen.getByTestId('grants-live')).toHaveTextContent(`${GUEST_FREE.hours} active hours a month`);
    for (const p of PROGRAMS) expect(screen.getByTestId(`program-${p.id}`)).toHaveTextContent(p.title);
    expect(PROGRAMS.filter((p) => p.status === 'live').map((p) => p.id)).toEqual(['compute']);
    expect(screen.getByTestId('program-agents')).toHaveTextContent(BY_REQUEST);
    // Waleed 2026-12-06: ads is by request (limited) like agentic and media; nothing "coming soon".
    expect(screen.getByTestId('program-ads')).toHaveTextContent(BY_REQUEST);
    expect(PROGRAMS.map((p) => p.status).every((s) => s === 'live' || s === 'request')).toBe(true);
    expect(document.body.textContent).not.toMatch(/coming soon/i);
    expect(screen.queryByTestId('grants-by')).toBeNull();
  });

  it('never names a reseller, a place or hosting-location words, in copy, models or media names', () => {
    const { container } = at('/grants');
    expect(container.innerHTML).not.toMatch(FORBIDDEN);
    expect(readFileSync('src/grants.js', 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')).not.toMatch(FORBIDDEN);
    expect(JSON.stringify(MODELS)).not.toMatch(FORBIDDEN);
    // the reseller, funders, cities and internal host names: by hash (tests/lib/hashed-words.js)
    const code = readFileSync('src/grants.js', 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    for (const set of [GRANT_FUNDERS, FUNDERS, PLACES]) expect(hashedHits(container.innerHTML + JSON.stringify(MODELS) + code, set)).toEqual([]);
    expect(hashedHits(container.innerHTML + JSON.stringify(MODELS), INFRA)).toEqual([]);
  });

  it('model counts add up and every media file exists, small', () => {
    const all = [...MODELS.video.hosted, ...MODELS.video.open, ...MODELS.image.hosted, ...MODELS.image.open];
    expect(MODEL_COUNT.total).toBe(all.length);
    for (const g of [MODELS.video, MODELS.image]) expect(new Set([...g.hosted, ...g.open]).size).toBe(g.hosted.length + g.open.length);
    const files = [MEDIA.film, ...MEDIA.videos].flatMap((v) => ['webm', 'mp4', 'webp'].map((x) => `public${v.src}.${x}`)).concat(MEDIA.images.map((m) => `public${m.src}`));
    for (const f of files) {
      expect(existsSync(f), f).toBe(true);
      expect(statSync(f).size, f).toBeLessThan(700 * 1024);
    }
  });

  it('email and LinkedIn are optional, it posts the program and the one line, and shows the status link', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: true, id: 'gr_test', status_url: 'https://logicpacks.io/request?id=gr_test' }) });
    vi.stubGlobal('fetch', fetchMock);
    at('/grants');
    expect(screen.getByTestId('grant-email').required).toBe(false);
    expect(screen.getByTestId('grant-chance').textContent).toContain('better chance');
    fireEvent.change(screen.getByTestId('grant-program'), { target: { value: 'media' } });
    fireEvent.change(screen.getByTestId('grant-note'), { target: { value: 'Short films for a school' } });
    fireEvent.submit(screen.getByTestId('grant-form'));
    await waitFor(() => expect(screen.getByTestId('grant-done')).toBeInTheDocument());
    expect(fetchMock.mock.calls[0][0]).toBe(GRANT_API);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ program: 'media', text: 'Short films for a school', once: expect.any(String) });
    expect(screen.getByTestId('grant-done').innerHTML).toContain('/request?id=gr_test');
  });

  it('shows the server error instead of success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: false, status: 400, json: async () => ({ error: 'text: 10 to 2000 characters' }) }));
    at('/grants');
    fireEvent.change(screen.getByTestId('grant-note'), { target: { value: 'x' } });
    fireEvent.submit(screen.getByTestId('grant-form'));
    await waitFor(() => expect(screen.getByTestId('grant-error')).toHaveTextContent('Write at least 10 characters about your project.'));
    expect(screen.queryByTestId('grant-done')).toBeNull();
  });
});
