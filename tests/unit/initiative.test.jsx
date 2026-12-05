import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { BUILD, FOCUS, REALITIES, SDGS } from '../../src/build';
import { GUIDES, INSTALL } from '../../src/install';
import { HONEST, TIERS, boardMarkdown, fmtTokens } from '../../src/leaderboard';
import { LESSONS } from '../../src/course';
import { PAGES, llmsTxt } from '../../src/agent';
import { RESERVED } from '../../functions/_converter.js';

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

const text = (o) => JSON.stringify(o);

describe('/build: what to build, mapped to the UN SDGs', () => {
  it('lists all 17 goals with official UN links; 10 focus goals with 3-5 complete ideas each', () => {
    expect(SDGS.map((g) => g.n)).toEqual([...Array(17)].map((_, i) => i + 1));
    for (const g of SDGS) expect(g.un).toBe(`https://sdgs.un.org/goals/goal${g.n}`);
    expect(FOCUS.map((g) => g.n)).toEqual([2, 3, 4, 6, 7, 8, 9, 11, 13, 16]);
    for (const g of FOCUS) {
      expect(g.ideas.length).toBeGreaterThanOrEqual(3);
      expect(g.ideas.length).toBeLessThanOrEqual(5);
      for (const x of g.ideas) {
        for (const k of ['slug', 'title', 'problem', 'who', 'mvp', 'prompt']) expect(x[k], `${g.slug}/${x.slug}.${k}`).toBeTruthy();
        expect(x.tools.length).toBeGreaterThan(0);
        expect(x.data.length).toBeGreaterThan(0);
        for (const r of x.realities) expect(REALITIES[r], r).toBeTruthy();
      }
    }
  });

  it('has no em dashes, no region-first mission wording and no LogicPacks claims in the ideas', () => {
    const t = text({ BUILD, SDGS });
    expect(t).not.toMatch(/[—–]/);
    expect(t).not.toMatch(/pakistan first|starting with pakistan/i);
    expect(text(FOCUS.flatMap((g) => g.ideas))).not.toMatch(/logicpacks/i);
  });

  it('renders the index and a goal page with its ideas and starter prompts', () => {
    renderAt('/build');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('What to build');
    expect(screen.getByTestId('sdgs').querySelectorAll('li')).toHaveLength(17);
    const g = FOCUS[0];
    const { container } = renderAt(`/build/${g.slug}`);
    expect(container.querySelectorAll('[data-starter-prompt]')).toHaveLength(g.ideas.length);
    expect(container.textContent).toContain(g.ideas[0].title);
  });
});

describe('/install: beginner guides', () => {
  it('has the ten guides in order, each with official links, verify step and common errors', () => {
    expect(GUIDES.map((g) => g.slug)).toEqual(['wsl', 'git', 'python-uv', 'node', 'vscode', 'github', 'claude-code', 'codex', 'cursor', 'logicpacks']);
    for (const g of GUIDES) {
      expect(g.official.length, g.slug).toBeGreaterThan(0);
      expect(g.cost, g.slug).toBeTruthy();
      expect(g.errors.length, g.slug).toBeGreaterThan(0);
      for (const p of g.platforms) expect(['windows', 'macos', 'linux', 'android']).toContain(p.os);
    }
    expect(GUIDES.find((g) => g.slug === 'logicpacks').platforms.flatMap((p) => p.steps.flatMap((s) => s.cmds || []))).toContain('uvx logicpacks@latest --version');
    expect(text({ INSTALL, GUIDES })).not.toMatch(/[—–]/);
  });

  it('renders a guide with a section per system and is linked from lesson 1 and the nav', () => {
    const { container } = renderAt('/install/git');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Install git');
    for (const os of ['windows', 'macos', 'linux']) expect(container.querySelector(`#${os}`)).toBeTruthy();
    expect(LESSONS[0].more.map(([, href]) => href)).toContain('/install');
    renderAt('/learn');
    expect(screen.getAllByRole('link', { name: 'Install' }).length).toBeGreaterThan(0);
  });
});

describe('/leaderboard', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('states plainly that self-reported numbers cannot be made cheat-proof, and the three tiers', () => {
    expect(HONEST.lead).toMatch(/cannot be made fully cheat-proof/);
    expect(TIERS.map(([t]) => t)).toEqual(['Verified', 'Linked repo', 'Reported']);
    expect(TIERS[0][1]).toMatch(/empty today/);
  });

  it('formats without rounding up and renders the live markdown twin from registry rows only', () => {
    expect(fmtTokens(1_999_999)).toBe('1.99M');
    expect(fmtTokens(53_230_000_000)).toBe('53.23B');
    const md = boardMarkdown([
      { period: 'week', by: 'person', view: 'default', since: '2026-11-29', to: '2026-12-05', rows: [], reference: [{ handle: 'logicpacks-team', display: 'Official LogicPacks team', tokens: 5, tokens_with_cache: 50, label: 'Official LogicPacks team: self-reported' }] },
      { period: 'week', by: 'person', view: 'reported', since: '2026-11-29', to: '2026-12-05', rows: [{ rank: 1, handle: 'ann', tokens: 1200, tokens_with_cache: 9000, badge: 'reported', days: 2 }] },
    ]);
    expect(md).toContain('No entries in this view yet.');
    expect(md).toContain('| 1 | @ann | 1.20k | 9.00k | reported | 2 |');
    expect(md).toContain('Reference, not ranked here (self-reported)');
    expect(md).toContain('cannot be made fully cheat-proof');
  });

  it('loads rows from /api/leaderboard and shows the empty default view honestly', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ rows: [], reference: [], count: 0, since: '2026-11-29', to: '2026-12-05' }) })));
    renderAt('/leaderboard');
    await waitFor(() => expect(screen.getByTestId('lb-status')).toHaveTextContent('No Linked or Verified entries yet'));
    expect(fetch).toHaveBeenCalledWith('/api/leaderboard?period=week&by=person&view=default');
    expect(screen.getByTestId('lb-honest')).toHaveTextContent('Self-reported numbers cannot be made fully cheat-proof');
    // live-only: until the CLI release ships, no page tells people to run `logicpacks stats`
    expect(document.body.textContent).not.toMatch(/stats push/);
    expect(screen.getByTestId('push-not-yet')).toHaveTextContent('not in a public release yet');
  });
});

describe('wiring', () => {
  it('puts every new page in PAGES (so it gets a twin and a sitemap entry) and in llms.txt', () => {
    const paths = PAGES.map((p) => p.path);
    for (const p of ['/build', '/install', '/leaderboard', '/install/git', `/build/${FOCUS[0].slug}`]) expect(paths).toContain(p);
    const l = llmsTxt();
    expect(l).toContain('## Install guides');
    expect(l).toContain('## What to build (UN Sustainable Development Goals)');
    expect(l).toContain('## Leaderboard');
  });

  it('keeps /build, /install and /leaderboard away from the repo converter', () => {
    for (const r of ['build', 'install', 'leaderboard']) expect(RESERVED.has(r)).toBe(true);
  });
});
