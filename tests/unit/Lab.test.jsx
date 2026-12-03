import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { COMING, DOCS, LIVE, LP_PS1, LP_SH, SPACES } from '../../src/release';
import { docMarkdown } from '../../src/docs';
import * as agent from '../../src/agent';

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('Home (Spaces 1.0)', () => {
  it('leads with the positioning line, install, spaces and docs', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: /The domain knowledge layer for AI/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Install lp' })[0]).toHaveAttribute('href', '#install');
    expect(screen.getByRole('link', { name: 'Browse spaces' })).toHaveAttribute('href', '/spaces');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    expect(within(nav).getByRole('link', { name: 'Spaces' })).toHaveAttribute('href', '/spaces');
  });

  it('covers packs, spaces, keys, sharing, install and agents', () => {
    const { container } = renderAt('/');
    const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual(
      expect.arrayContaining([
        'Spec, code, tested outcome.',
        'Add once. Every agent reuses it. Nobody sees it.',
        'Share the key, not the value.',
        'One line. Mac, Windows, Linux.',
      ]),
    );
    for (const id of ['packs', 'spaces', 'keys', 'sharing', 'install', 'agents', 'status']) expect(container.querySelector(`#${id}`), id).not.toBeNull();
    expect(container.textContent).toContain(LP_SH);
    expect(container.textContent).toContain(LP_PS1);
    expect(container.textContent).toContain('sk…243');
    expect(container.textContent).toMatch(/Private.*Team.*Public, approved/s);
    expect(container.textContent).toContain('lp key kill STRIPE_API_KEY');
    expect(container.textContent).toContain('lp revoke STRIPE_API_KEY --from alex');
  });

  it('marks every part that is not verified live as coming in this release', () => {
    const { container } = renderAt('/');
    const notLive = Object.entries(LIVE).filter(([, v]) => !v).length;
    if (notLive) expect(screen.getAllByTestId('soon').length).toBeGreaterThan(0);
    const status = screen.getByTestId('status');
    for (const [k, v] of Object.entries(LIVE)) {
      if (k === 'windows') continue;
      if (!v) expect(status.textContent).toContain(COMING);
    }
    expect(container.textContent).not.toMatch(/Request access/);
  });

  it('copies the "tell your agent" prompt', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    renderAt('/');
    const tell = screen.getByTestId('tell-agent');
    expect(tell).toHaveTextContent('use logicpacks.io to build a landing page');
    fireEvent.click(within(tell).getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('use logicpacks.io to build a landing page for my app'));
  });
});

describe('/spaces', () => {
  it('lists the spaces by category with their clone command, and filters', () => {
    renderAt('/spaces');
    expect(screen.getByRole('heading', { level: 1, name: 'Spaces any agent can use.' })).toBeInTheDocument();
    expect(screen.getAllByTestId('space-card')).toHaveLength(SPACES.spaces.length);
    expect(screen.getByText('lp space clone web-development')).toBeInTheDocument();
    if (SPACES.source !== 'registry') expect(screen.getAllByText(/Planned/).length).toBe(SPACES.spaces.length);
    fireEvent.change(screen.getByPlaceholderText(/landing page/), { target: { value: 'stripe' } });
    expect(screen.getAllByTestId('space-card')).toHaveLength(1);
  });
});

describe('/docs', () => {
  it('lists every doc and renders one', () => {
    renderAt('/docs');
    for (const d of DOCS) expect(screen.getByRole('link', { name: new RegExp(`^${d.slug}\\.md`) })).toBeInTheDocument();
  });

  it('renders setup with the full agent path', () => {
    renderAt('/docs/setup');
    expect(screen.getByRole('heading', { level: 1, name: 'Set up LogicPacks for your agent' })).toBeInTheDocument();
    const md = docMarkdown('setup');
    for (const s of [LP_SH, LP_PS1, 'lp spaces search --category', 'lp pack use', 'lp pack check', 'lp keys --json', 'lp run --']) expect(md).toContain(s);
    if (!LIVE.cli) expect(md).toContain('coming in this release');
    expect(md).not.toContain('{{STATUS}}');
  });
});

describe('agent pages', () => {
  it('describe Spaces, keep the workspace app as an earlier product, and never call unverified parts live', () => {
    const pages = { about: agent.aboutMarkdown(), llms: agent.llmsTxt(), why: agent.whyMarkdown(), compare: agent.compareMarkdown(), safety: agent.safetyMarkdown() };
    for (const [name, md] of Object.entries(pages)) {
      expect(md, name).toMatch(/Workspace app \(earlier product\)/);
      expect(md, name).not.toMatch(/—/);
      if (!Object.values(LIVE).some(Boolean)) expect(md, name).toMatch(/coming in this release/i);
    }
    expect(pages.llms).toContain('domain knowledge layer for AI agents');
    expect(agent.homeFactsMarkdown()).toContain('https://logicpacks.io/setup.md');
  });
});
