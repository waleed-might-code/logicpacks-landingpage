import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { COMING, DOCS, LIVE, LP_PS1, LP_SH, SPACES, TELL_EXAMPLES, TRUST } from '../../src/release';
import { docMarkdown } from '../../src/docs';
import * as agent from '../../src/agent';

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('Home (Spaces 1.0)', () => {
  it('is the headline, the second line, one copy box and Learn more; nothing else', () => {
    const { container } = renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: /The domain knowledge layer for AI/ })).toBeInTheDocument();
    expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0);
    expect(container.querySelectorAll('section')).toHaveLength(1);
    expect(screen.queryByTestId('soon')).toBeNull();
    expect(screen.getByTestId('hero-field')).toBeInTheDocument();
    expect(screen.getByTestId('agent-line')).toHaveTextContent('Setup guide: https://logicpacks.io/setup.md');
    expect(screen.getByTestId('agent-line').textContent).not.toMatch(/follow it/);
    expect(screen.getByTestId('home-ledger')).toHaveTextContent(LIVE.preferences ? 'how you work' : 'logicpacks note add');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/', '/thesis', '/protocol', '/learn', '/spaces', '/docs']);
    expect(screen.getByRole('link', { name: 'Learn more →' })).toHaveAttribute('href', '/learn');
    expect(screen.getByText('An answer is not an outcome.')).toBeInTheDocument();
    expect(screen.getByText('Outcomes over outputs.')).toBeInTheDocument();
    expect(screen.getByTestId('free-line')).toHaveTextContent('No sign-up · no credits · your own machines');
    expect(screen.queryByRole('tab')).toBeNull();
    expect(container.textContent).not.toMatch(/human-verified|largest|slop/i);
  });

  it('copies the whole current sentence', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    renderAt('/');
    expect(screen.getByTestId('tell-agent')).toHaveTextContent(`use logicpacks.io to ${TELL_EXAMPLES[0]}`);
    fireEvent.click(screen.getByRole('button', { name: 'Copy the example request' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`use logicpacks.io to ${TELL_EXAMPLES[0]}`));
  });
});

describe('/learn', () => {
  it('covers packs, spaces, keys, sharing, revoke and install, and never says coming', () => {
    const { container } = renderAt('/learn');
    for (const id of ['use', 'packs', 'spaces', 'keys', 'sharing', 'revoke', 'install']) expect(container.querySelector(`#${id}`), id).not.toBeNull();
    expect(container.querySelector('#status')).toBeNull();
    for (const t of [LP_SH, 'sk-…243', 'run its checks and share it with @haroon', 'fix and re-verify them']) expect(container.textContent).toContain(t);
    if (!LIVE.windows) expect(container.textContent).not.toContain(LP_PS1);
    expect(container.textContent).not.toMatch(/lp key kill|lp revoke|lp host up|lp share/);
    expect(container.textContent).not.toMatch(/[Cc]oming|in this release|Spaces 1\.0/);
    expect(within(document.querySelector('#use')).getAllByRole('listitem').length).toBeGreaterThanOrEqual(4);
  });
});

describe('/learn registry checklist and compute', () => {
  it('lists only the live registry items and ready compute images', async () => {
    const { REGISTRY_CHECKLIST, LIVE: L, COMPUTE } = await import('../../src/release');
    renderAt('/learn');
    const live = REGISTRY_CHECKLIST.filter(([k]) => L[k]);
    const items = within(screen.getByTestId('checklist')).getAllByRole('listitem');
    expect(items).toHaveLength(live.length);
    live.forEach(([, t], i) => expect(items[i]).toHaveTextContent(t));
    const compute = document.querySelector('#compute');
    for (const t of ['logicpacks machine', "provider's spot price"]) expect(compute.textContent).toContain(t);
    for (const i of COMPUTE.images) {
      if (i.ready) expect(within(screen.getByTestId('compute-images')).getByText(i.name)).toBeInTheDocument();
      else expect(within(screen.getByTestId('compute-images')).queryByText(i.name)).toBeNull();
    }
    expect(compute.textContent).not.toMatch(/\$\d/);
  });
});

describe('/thesis', () => {
  it('has the thesis, the stack, the north star and the vision marked as ambition', () => {
    const { container } = renderAt('/thesis');
    expect(screen.getByRole('heading', { level: 1, name: 'An answer is not an outcome.' })).toBeInTheDocument();
    const stack = screen.getByTestId('stack').textContent;
    for (const t of ['Human intent', 'Foundation models', 'LogicPacks', 'Execution logic', 'Verification', 'Tools · Compute · Resources', 'Verified real-world outcome']) expect(stack).toContain(t);
    expect(container.textContent).toContain('Not the number of tools indexed.');
    expect(container.textContent).toMatch(/Vision · our ambition/);
    expect(container.textContent).toContain('We aim to build the largest');
    expect(container.textContent).not.toMatch(/We are the largest|slop/i);
    expect(screen.getByTestId('composition').textContent).toMatch(/Research.*Website.*Launch film.*Deploy.*Marketing.*Monitoring/);
    expect(screen.getByTestId('milestones')).toHaveTextContent('Goals, not forecasts');
    expect(within(screen.getByTestId('expanding')).getAllByRole('listitem')).toHaveLength(13);
    expect(container.textContent).toContain('LogicPacks aims to index, verify and make executable');
    if (verifiedCount(STATIC_STATS) == null) expect(screen.queryByTestId('verified')).toBeNull();
  });
});

describe('/protocol', () => {
  it('names the protocol and its five verbs, lists the MCP clients without status labels, never claims partnerships', async () => {
    const { MCP_CLIENTS } = await import('../../src/release');
    const { container } = renderAt('/protocol');
    expect(screen.getByRole('heading', { level: 1, name: 'An open protocol for agent capabilities.' })).toBeInTheDocument();
    expect(screen.getByTestId('verbs')).toHaveTextContent('Discover·Execute·Create·Share·Verify');
    const rows = within(screen.getByTestId('mcp-clients')).getAllByRole('listitem');
    expect(rows).toHaveLength(MCP_CLIENTS.filter((c) => c.status !== 'coming').length);
    expect(screen.getByTestId('mcp-clients').textContent).not.toMatch(/Beta|Supported|Coming/);
    expect(within(screen.getByTestId('open-paid')).getAllByRole('term')).toHaveLength(7);
    expect(container.textContent).toContain('Knowledge figured out in one AI ecosystem becomes useful in all of them.');
    expect(container.textContent).toContain('A shared capability layer for the whole AI ecosystem.');
    expect(container.textContent).not.toMatch(/partner|integrated with/i);
    expect(container.querySelector('a[href="https://github.com/Tech-Realm/pack-protocol"]')).not.toBeNull();
  });
  it('/thesis links to /protocol', () => {
    renderAt('/thesis');
    expect(within(screen.getByTestId('protocol-link')).getByRole('link')).toHaveAttribute('href', '/protocol');
  });
});

describe('/learn no onboarding', () => {
  it('lists what users do not need and keeps the account caveat', () => {
    renderAt('/learn');
    const list = screen.getByTestId('no-onboarding');
    for (const t of ['No registration', 'No LogicPacks API key', 'No credits, no subscription', 'No separate app']) expect(list).toHaveTextContent(t);
    expect(list).toHaveTextContent('only for pushing, sharing or reviewing');
    expect(within(screen.getByTestId('others-fit')).getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByTestId('others-fit').textContent).not.toMatch(/Treg|Tessl|worse|bad|expensive/i);
    expect(within(screen.getByTestId('pack-bundle')).getAllByRole('listitem')).toHaveLength(8);
    expect(within(screen.getByTestId('skill-mcp-pack')).getAllByRole('row')).toHaveLength(LIVE.preferences ? 14 : 13);
    expect(screen.getByTestId('skill-mcp-pack')).toHaveTextContent('Core principle (L3 reviews)');
    expect(screen.getByTestId('example')).toHaveTextContent('splat-capture-to-web-viewer');
    expect(document.body.textContent).toContain("Don't give your agent another tool. Give it a whole capability.");
  });
});

describe('/learn free positioning', () => {
  it('opens with capabilities, says access is free and what still costs money, and compares tool gateways', () => {
    const { container } = renderAt('/learn');
    expect(screen.getByRole('heading', { level: 1, name: 'Give your agent capabilities, not just tools.' })).toBeInTheDocument();
    expect(container.textContent).toContain('Free to access. Open to everyone. Built for any agent.');
    expect(screen.getByTestId('cost-note')).toHaveTextContent('own keys');
    expect(screen.getByTestId('byo')).toHaveTextContent('Bring your own compute: packs run on your machine, your server or your homelab, end to end. Renting a GPU is optional, never required.');
    expect(screen.queryByTestId('byo-coming')).toBeNull();
    expect(within(screen.getByTestId('gateways')).getAllByRole('row')).toHaveLength(7);
    expect(container.textContent).not.toMatch(/unlimited free|1,000 practical outcomes/i);
  });
});

describe('/learn verification levels', () => {
  it('shows the five levels in one row and the evidence each pack carries', () => {
    renderAt('/learn');
    expect(within(screen.getByTestId('levels')).getAllByRole('listitem').map((l) => l.textContent)).toEqual(['L0Catalogued', 'L1Executed', 'L2Test-verified', 'L3Human-verified', 'L4Reproducible']);
    expect(within(screen.getByTestId('evidence')).getAllByRole('listitem')).toHaveLength(7);
  });
});

describe('/learn ecosystem and flywheel', () => {
  it('has six ecosystem rows and the flywheel, showing human review only once it is live', () => {
    renderAt('/learn');
    expect(within(screen.getByTestId('ecosystem')).getByText('Proven ways of doing work')).toBeInTheDocument();
    const steps = within(screen.getByTestId('flywheel')).getAllByRole('listitem');
    expect(steps).toHaveLength(LIVE.review ? 6 : 5);
    expect(steps.some((s) => s.textContent.includes('A human reviews'))).toBe(LIVE.review);
  });
});

describe('/spaces', () => {
  it('lists approved spaces by category with their clone command, and filters; never lists planned ones', () => {
    renderAt('/spaces');
    expect(screen.getByRole('heading', { level: 1, name: 'Spaces any agent can use.' })).toBeInTheDocument();
    if (SPACES.source !== 'registry') {
      expect(screen.queryAllByTestId('space-card')).toHaveLength(0);
      expect(document.body.textContent).not.toMatch(/Planned|[Cc]oming/);
      return;
    }
    expect(screen.getAllByTestId('space-card')).toHaveLength(SPACES.spaces.length);
    fireEvent.change(screen.getByPlaceholderText(/landing page/), { target: { value: 'stripe' } });
  });
});

describe('/docs', () => {
  it('lists every doc and renders one', () => {
    renderAt('/docs');
    for (const d of DOCS) expect(screen.getByRole('link', { name: new RegExp(`^${d.slug}\\.md`) })).toBeInTheDocument();
  });

  it('renders the setup guide with the full command path, no Windows', () => {
    renderAt('/docs/setup');
    expect(screen.getByRole('heading', { level: 1, name: 'LogicPacks setup guide' })).toBeInTheDocument();
    const md = docMarkdown('setup');
    expect(md).not.toContain(LP_PS1);
    for (const s of [LP_SH, 'lp spaces search', 'lp pack use', 'lp pack check', 'lp keys', 'lp run --']) expect(md).toContain(s);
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
    expect(pages.llms).toContain('open capability layer for AI agents');
    expect(pages.llms).toContain('Not a collaboration workspace');
    expect(agent.homeFactsMarkdown()).toContain('https://logicpacks.io/setup.md');
  });
});

import { STATIC_STATS, humanVerifiedCount, verifiedBySource, verifiedCount } from '../../src/stats';

describe('verified outcomes', () => {
  it('shows only outcomes_verified, never listings, and nothing without a number', () => {
    expect(verifiedCount(null)).toBeNull();
    expect(verifiedCount({ public_spaces: 0, unique_verified_l2plus: 121 })).toBeNull();
    expect(verifiedCount({ unique_verified_l2plus: 162 })).toBeNull();
    expect(verifiedCount({ public_spaces: 1, listings: 900 })).toBeNull();
    expect(verifiedCount({ public_spaces: 1, outcomes_verified: 0, listings: 900 })).toBeNull();
    expect(verifiedCount({ public_spaces: 1, outcomes_verified: 42, listings: 900 })).toBe(42);
    expect(verifiedCount({ public_spaces: 1, unique_verified_l2plus: 7, outcomes_verified: 438 })).toBe(7);
    expect(humanVerifiedCount({ public_spaces: 1, unique_verified_l3plus: 0 })).toBeNull();
    expect(humanVerifiedCount({ public_spaces: 1, unique_verified_l3plus: 3 })).toBe(3);
    expect(verifiedBySource({ public_spaces: 1, by_source: { mcp: 30, apify: 10, 'trigger.dev': 2, empty: 0 } })).toEqual([['MCP servers', 30], ['Apify', 10], ['Trigger.dev', 2]]);
    expect(verifiedBySource({ public_spaces: 1, by_source: [{ source: 'apify', outcomes_verified: 5, listings: 400 }] })).toEqual([['Apify', 5]]);
  });

  it('home hides the number until the stats file exists; /learn always defines it', () => {
    renderAt('/');
    if (verifiedCount(STATIC_STATS) == null) expect(screen.queryByTestId('verified')).toBeNull();
    else expect(screen.getByTestId('verified')).toHaveTextContent('verified outcomes');
    renderAt('/learn');
    expect(screen.getByTestId('verified-definition')).toHaveTextContent('3 of 3');
  });
});

describe('your agent, your way', () => {
  it('shows the section and the table row only once preferences are live', () => {
    renderAt('/learn');
    expect(!!screen.queryByTestId('your-way')).toBe(LIVE.preferences);
    expect(!!screen.queryByText('Knows your preferences')).toBe(LIVE.preferences);
  });
});


describe('why trust it', () => {
  it('/trust lists every item as a product fact, never coming', () => {
    renderAt('/trust');
    const list = screen.getByTestId('trust-list');
    for (const t of TRUST) expect(list).toHaveTextContent(LIVE[t.flag] ? t.title : t.nowTitle ?? t.title);
    expect(list.textContent).not.toMatch(/[Cc]oming|Today/);
  });
  it('home links to /trust without claiming unshipped promises', () => {
    renderAt('/');
    const line = screen.getByTestId('home-trust');
    expect(line).toHaveTextContent('TechRealm takes responsibility');
    expect(line.textContent).not.toMatch(/signed|Verified by LogicPacks/);
  });
});
