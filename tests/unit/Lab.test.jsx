import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { COMING, DOCS, LIVE, LP_PS1, LP_SH, SPACES, TELL_EXAMPLES, TRUST } from '../../src/release';
import { docMarkdown } from '../../src/docs';
import * as agent from '../../src/agent';
import { HERO, PROMPT_EXAMPLES, PROMPT_LEAD, PROMPT_LINES, PROOF, TRUST_LINE, promptFor } from '../../src/handover';
import { FLOOD, FLOOD_DISCLAIMER } from '../../src/flood';
import { FREE_LINE, FRONT, LAUNCH_TOOLS } from '../../src/machines';
import { HERO_SENTENCE, HERO_WORDS } from '../../src/components/HeroWord';
import { FREE_TIER_NOTICE } from '../../src/computeNotice';
import { PACKS, rank } from '../../src/packsData';
import { FROM_US } from '../../src/fromUs';
import { fmtShort, homeNumbers } from '../../src/siteStats';

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('Home (2026-12-05 motion redesign: pack opening, hero, initiative, numbers, from us, more)', () => {
  it('the hero is the real headline, the prompt bar and one button; the details moved off the page', () => {
    const { container } = renderAt('/');
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    // Visible h1 is the short form (Waleed 2026-12-05); the long headline rides along for /index.md in data-md.
    expect(h1s[0]).toHaveTextContent('Skills, tools and compute for AI agents.');
    expect(h1s[0]).toHaveAttribute('data-md', HERO_SENTENCE);
    expect(h1s[0].className).not.toMatch(/sr-only/);
    expect(screen.getByTestId('prompt-bar')).toHaveTextContent(`${PROMPT_LEAD} ${PROMPT_LINES[0]}`);
    expect(screen.getByTestId('primary-cta')).toHaveAttribute('href', '/docs/setup');
    expect(screen.getByTestId('pack-opening')).toHaveAttribute('aria-hidden', 'true');
    // The pack is built only after first paint and only when the opening plays (phone LCP): not in the first render.
    expect(screen.getByTestId('pack-opening').querySelectorAll('[data-card]').length).toBe(0);
    // Kept, collapsed: the PITCH block for agents.
    expect(screen.getByTestId('for-agents').tagName).toBe('DETAILS');
    expect(screen.getByTestId('for-agents')).toHaveTextContent('We never store your keys.');
    // Moved to /how-it-works (and still in /index.md): the case, not-for, subline, proof, the converter loop, the flood.
    for (const id of ['subline', 'when-to-use', 'case', 'not-for', 'proof', 'trust-line', 'category', 'flood', 'by-the-numbers']) expect(screen.queryByTestId(id), id).toBeNull();
    for (const id of ['why-not', 'keys', 'problem', 'belief', 'pack', 'packs', 'today', 'open', 'how', 'case', 'flood']) expect(container.querySelector(`#${id}`), id).toBeNull();
    expect(container.querySelector('main').textContent).not.toMatch(/\bComing\b|\bBeta\b/);
    expect(container.textContent).not.toMatch(/\u2014|human-reviewed|of our apps measured/);
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    for (const l of ['Packs', 'Docs', 'Download']) expect(nav.getByRole('link', { name: l })).toBeInTheDocument();
  });

  it('numbers: big rounded-down figures, a footnote for the token caveat, a daily requests bar chart and one Source link', () => {
    const { container } = renderAt('/');
    const n = homeNumbers();
    // Waleed 2026-12-05: the token total in full digits (rounded down, never padded), one section of its own.
    const full = Math.floor(n.tokens.value).toLocaleString('en-US');
    expect(full).toMatch(/^\d{1,3}(,\d{3})+$/);
    expect(screen.getByTestId('stat-tokens').querySelector('.sr-only')).toHaveTextContent(full);
    expect(screen.getByTestId('stat-tokens')).toHaveTextContent(/tokens built with AI\*$/);
    // Tiles reserve the widest value the 7-day extrapolation can reach, so the ticker never adds a tile (no layout shift).
    const maxDigits = String(Math.floor(n.tokens.value + (n.tokens.ratePerSec || 0) * 7 * 86400)).length;
    expect(screen.getByTestId('stat-tokens').querySelectorAll('.px-flap__d').length).toBe(maxDigits);
    // Waleed 2026-12-05 "make the numbers always moving": an honest live estimate from real data.
    expect(n.tokens.ratePerSec).toBeGreaterThan(0);
    expect(Date.parse(n.tokens.measuredAt)).not.toBeNaN();
    // The pixel 5 must not read as an S: tile digits are our own 5x7 set, never the Pixelify glyphs.
    expect(screen.getByTestId('stat-tokens').querySelectorAll('.px-flap__d svg.px-digit').length).toBe(maxDigits * 10);
    expect(fmtShort(n.tokens.value)).toBe(`${Math.floor(n.tokens.value / 1e8) / 10}B`);
    expect(screen.getByTestId('stat-requests').querySelector('.sr-only')).toHaveTextContent(fmtShort(n.requests.value));
    expect(screen.getByTestId('stat-requests')).toHaveTextContent(/requests, last 30 days/);
    expect(screen.getByRole('link', { name: /^Footnote: Measured total as of \d{1,2} [A-Z][a-z]{2} \d{4}, ticking at our average rate over the last 7 days; an estimate between measurements\. incl\. cache reads; Claude Code \+ Codex logs; since / })).toHaveAttribute('href', '/index.md#numbers');
    expect(screen.getByRole('link', { name: 'Source' })).toHaveAttribute('href', '/index.md#numbers');
    const bars = screen.getByTestId('requests-bars').querySelectorAll('rect');
    expect(bars).toHaveLength(n.requests.daily.length);
    expect(n.requests.daily.reduce((a, d) => a + d.requests, 0)).toBe(n.requests.value);
    expect(container.querySelector('#numbers').textContent).not.toMatch(/apps measured|techrealm\.online|Cloudflare analytics/);
  });

  it('from us is a carousel of the real visuals with names only', () => {
    renderAt('/');
    const rail = screen.getByTestId('from-us-rail');
    const cards = within(rail).getAllByRole('listitem');
    expect(cards).toHaveLength(FROM_US.length);
    FROM_US.forEach((r, i) => {
      expect(cards[i]).toHaveTextContent(r.name);
      expect(cards[i].textContent).not.toContain(r.what);
      expect(cards[i].querySelector(`[src^="/shots/from-us/${r.slug}"], [poster^="/shots/from-us/${r.slug}"]`)).not.toBeNull();
    });
  });

  it('the flood (now on /how-it-works): headshots from each person\'s own GitHub avatar, X embeds, exact quotes, source links and the disclaimer', () => {
    renderAt('/how-it-works');
    const items = within(screen.getByTestId('flood')).getAllByRole('listitem');
    expect(items).toHaveLength(FLOOD.length);
    FLOOD.forEach((f, i) => {
      expect(f.avatar).toMatch(/^\/flood\/[a-z0-9-]+\.webp$/);
      expect(f.avatarSource).toMatch(/^https:\/\/github\.com\/[A-Za-z0-9-]+\.png$/);
      expect(items[i].textContent).toContain(f.quote);
      expect(items[i].querySelector(`a[href="${f.url}"]`)).not.toBeNull();
      if (f.kind === 'x') expect(items[i].querySelector('blockquote.twitter-tweet')).not.toBeNull();
      else expect(items[i].querySelector(`img[src="${f.avatar}"]`)).not.toBeNull();
    });
    expect(screen.getByTestId('flood-disclaimer')).toHaveTextContent(FLOOD_DISCLAIMER);
    expect(document.querySelector('script[src*="platform.twitter.com"]')).toBeNull();
  });

  it('only rotates prompt lines verified to work', () => {
    expect(PROMPT_LINES.length).toBeGreaterThanOrEqual(2);
    for (const l of PROMPT_LINES) expect(PROMPT_EXAMPLES.find((e) => e.text === l && e.works)).toBeTruthy();
    expect(PROMPT_LINES).not.toContain('add Ahmed to my app');
    expect(JSON.stringify(PROMPT_EXAMPLES)).not.toMatch(/Haroon/i);
  });

  it('copy gives the full prompt', () => {
    renderAt('/');
    expect(screen.getByRole('button', { name: 'Copy this example as a prompt for your agent' })).toBeInTheDocument();
    expect(promptFor(PROMPT_LINES[0])).toBe(`${PROMPT_LEAD} ${PROMPT_LINES[0]}. Read https://logicpacks.io/setup.md first.`);
  });
});

describe('/deploy', () => {
  it('renders every country view in one fixed box, only the neutral one visible before the country is known', () => {
    renderAt('/deploy');
    const geo = screen.getByTestId('geo');
    expect(geo).toHaveAttribute('data-view', 'unknown');
    const panes = [...geo.children];
    expect(panes).toHaveLength(3);
    expect(panes.filter((p) => p.getAttribute('aria-hidden') === 'true')).toHaveLength(2);
    expect(panes[0]).not.toHaveAttribute('aria-hidden');
    expect(geo).toHaveTextContent('Open in Pakistan first');
  });
});

describe('/packs', () => {
  it('lists every public pack with level, install line and "new" when there is no usage', () => {
    renderAt('/packs');
    const rows = screen.getAllByTestId('pack-row');
    expect(rows).toHaveLength(PACKS.packs.length);
    expect(rows[0]).toHaveTextContent(/logicpacks pack use [a-z0-9-]+\/[a-z0-9-]+/);
    expect(rows[0]).toHaveTextContent(/L[12]/);
    if (!Object.keys(PACKS.usage?.packs || {}).length) expect(rows[0]).toHaveTextContent('new');
    for (const t of ['All time', 'Trending (24h)', 'Hot']) expect(screen.getByRole('tab', { name: new RegExp(t.replace(/[()]/g, '.')) })).toBeInTheDocument();
  });

  it('shows the Crazy packs first (star, saves, insight, level) and the rest behind View more', () => {
    renderAt('/packs');
    const featured = PACKS.packs.filter((p) => p.featured === true);
    const section = screen.getByTestId('crazy-packs');
    expect(within(section).getByRole('heading', { name: /Crazy packs/ })).toBeInTheDocument();
    const cards = within(section).getAllByTestId('crazy-pack');
    expect(cards).toHaveLength(featured.length);
    featured.forEach((p, i) => {
      expect(cards[i]).toHaveTextContent(p.name);
      if (p.saves) expect(cards[i]).toHaveTextContent(p.saves);
      if (p.insight) expect(cards[i]).toHaveTextContent(p.insight);
      expect(cards[i]).toHaveTextContent(p.level);
      expect(within(cards[i]).getByRole('img', { name: 'Featured' })).toBeInTheDocument();
    });
    // Every row is still in the HTML (agents, search); the list opens on View more.
    const list = screen.getByTestId('packs-list');
    expect(list).toHaveAttribute('data-open', 'false');
    fireEvent.click(screen.getByTestId('packs-more'));
    expect(list).toHaveAttribute('data-open', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Featured' }));
    expect(screen.getAllByTestId('pack-row')).toHaveLength(featured.length);
  });

  it('search and repo filter narrow the list', () => {
    renderAt('/packs');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search packs' }), { target: { value: 'blender' } });
    const n = screen.getAllByTestId('pack-row').length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(PACKS.packs.length);
    const repo = PACKS.packs[0].repoName;
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search packs' }), { target: { value: '' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by repository' }), { target: { value: repo } });
    expect(screen.getAllByTestId('pack-row').length).toBe(PACKS.packs.filter((p) => p.repoName === repo).length);
  });

  it('ranks by real counts and never invents a number', () => {
    const [a, b] = PACKS.packs;
    const usage = { packs: { [b.id]: { total: 5, '24h': 1, '7d': 3, prev_7d: 1, daily: [] } } };
    expect(rank([a, b], usage, { tab: 'all' })[0].id).toBe(b.id);
    expect(rank([a, b], null, { tab: 'all' }).every((p) => p.u === null)).toBe(true);
  });

  it('a pack page shows install, key names, playbooks and usage', () => {
    const p = PACKS.packs.find((x) => x.env?.length) || PACKS.packs[0];
    renderAt(`/packs/${p.id}`);
    const page = screen.getByTestId('pack-page');
    expect(page).toHaveTextContent(`logicpacks pack use ${p.id}`);
    expect(page).toHaveTextContent(`get_pack ${p.id}`);
    for (const e of p.env) expect(page).toHaveTextContent(e);
    expect(page).toHaveTextContent('Playbooks included');
    expect(page).toHaveTextContent('Usage, last 8 weeks');
  });
});

describe('/how-it-works', () => {
  it('covers packs, spaces, keys, sharing, revoke and install, and never says coming', () => {
    const { container } = renderAt('/how-it-works');
    for (const id of ['use', 'packs', 'spaces', 'keys', 'sharing', 'revoke', 'install']) expect(container.querySelector(`#${id}`), id).not.toBeNull();
    expect(container.querySelector('#status')).toBeNull();
    for (const t of [LP_SH, '…***', 'run its checks and share it with @ahmed', 'fix and re-verify them']) expect(container.textContent).toContain(t);
    if (!LIVE.windows) expect(container.textContent).not.toContain(LP_PS1);
    expect(container.textContent).not.toMatch(/lp key kill|lp revoke|lp host up|lp share/);
    expect(container.textContent).not.toMatch(/\b[Cc]oming\b|in this release|Spaces 1\.0/);
    expect(within(document.querySelector('#use')).getAllByRole('listitem').length).toBeGreaterThanOrEqual(4);
  });
});

describe('/how-it-works registry checklist and compute', () => {
  it('lists only the live registry items and ready compute images', async () => {
    const { REGISTRY_CHECKLIST, LIVE: L, COMPUTE } = await import('../../src/release');
    renderAt('/how-it-works');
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
    expect(container.textContent).toContain('Bridging the gaps.');
    expect(screen.getByTestId('built-with')).toHaveTextContent('bringit');
    expect(container.textContent).not.toMatch(/We are the largest|slop/i);
    expect(screen.getByTestId('composition').textContent).toMatch(/Research.*Website.*Launch film.*Deploy.*Marketing.*Monitoring/);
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

describe('/how-it-works no onboarding', () => {
  it('lists what users do not need and keeps the account caveat', () => {
    renderAt('/how-it-works');
    const list = screen.getByTestId('no-onboarding');
    for (const t of ['No registration', 'No LogicPacks API key', 'No credits, no subscription', 'No separate app']) expect(list).toHaveTextContent(t);
    expect(list).toHaveTextContent('only for pushing, sharing or reviewing');
    expect(within(screen.getByTestId('others-fit')).getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByTestId('others-fit').textContent).not.toMatch(/Treg|Tessl|worse|bad|expensive/i);
    expect(within(screen.getByTestId('pack-bundle')).getAllByRole('listitem')).toHaveLength(8);
    expect(within(screen.getByTestId('skill-mcp-pack')).getAllByRole('row')).toHaveLength(LIVE.preferences ? 14 : 13);
    expect(screen.getByTestId('skill-mcp-pack')).toHaveTextContent('L3 only with a signed approval');
    expect(screen.getByTestId('example')).toHaveTextContent('splat-capture-to-web-viewer');
    expect(document.body.textContent).toContain("Don't give your agent another tool. Give it a whole capability.");
  });
});

describe('/how-it-works free positioning', () => {
  it('opens with capabilities, says access is free and what still costs money, and compares tool gateways', () => {
    const { container } = renderAt('/how-it-works');
    expect(screen.getByRole('heading', { level: 1, name: 'Give your agent capabilities, not just tools.' })).toBeInTheDocument();
    expect(container.textContent).toContain('Free to access. Open to everyone. Built for any agent.');
    expect(screen.getByTestId('cost-note')).toHaveTextContent('own keys');
    expect(screen.getByTestId('byo')).toHaveTextContent('Bring your own compute: packs run on your machine or your own server, end to end. Renting a GPU is optional, never required.');
    expect(screen.queryByTestId('byo-coming')).toBeNull();
    expect(within(screen.getByTestId('gateways')).getAllByRole('row')).toHaveLength(7);
    expect(container.textContent).not.toMatch(/unlimited free|1,000 practical outcomes/i);
  });
});

describe('/how-it-works verification levels', () => {
  it('shows the five levels in one row and the evidence each pack carries', () => {
    renderAt('/how-it-works');
    expect(within(screen.getByTestId('levels')).getAllByRole('listitem').map((l) => l.textContent)).toEqual(['L0Catalogued', 'L1Executed', 'L2Test-verified', 'L3Human-verified', 'L4Reproducible']);
    expect(within(screen.getByTestId('evidence')).getAllByRole('listitem')).toHaveLength(7);
  });
});

describe('/how-it-works ecosystem and flywheel', () => {
  it('has six ecosystem rows and the flywheel, showing human review only once it is live', () => {
    renderAt('/how-it-works');
    expect(within(screen.getByTestId('ecosystem')).getByText('Proven ways of doing work')).toBeInTheDocument();
    const steps = within(screen.getByTestId('flywheel')).getAllByRole('listitem');
    expect(steps).toHaveLength(LIVE.review ? 6 : 5);
    expect(steps.some((s) => s.textContent.includes('A human reviews'))).toBe(LIVE.review);
  });
});

describe('/spaces', () => {
  it('lists approved spaces by category with their clone command, and filters; never lists planned ones', () => {
    renderAt('/spaces');
    expect(screen.getByRole('heading', { level: 1, name: /Your team.s packs, keys and people in one place\./ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Spaces any agent can use.' })).toBeInTheDocument();
    expect(screen.getAllByTestId('space-prompt')).toHaveLength(3);
    expect(screen.getByText('Use logicpacks.io to make a space for my agency and add Ahmed and Sara')).toBeInTheDocument();
    // live-only: the 1.0.22 commands stay off the page until LIVE.spaces122 flips
    if (!LIVE.spaces122) expect(document.body.textContent).not.toMatch(/space leave|space new|offboard/);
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
    expect(pages.llms).toContain('shareable domain knowledge layer for AI agents');
    expect(pages.llms).toContain('Team sharing, not an IDE');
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

  it('home hides the number until the stats file exists; /how-it-works always defines it', () => {
    renderAt('/');
    if (verifiedCount(STATIC_STATS) == null) expect(screen.queryByTestId('verified')).toBeNull();
    else expect(screen.getByTestId('verified')).toHaveTextContent('verified outcomes');
    renderAt('/how-it-works');
    expect(screen.getByTestId('verified-definition')).toHaveTextContent('3 of 3');
  });
});

describe('your agent, your way', () => {
  it('shows the section and the table row only once preferences are live', () => {
    renderAt('/how-it-works');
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
  it('home links to /trust in the footer and to the plain-words security page under More', () => {
    renderAt('/');
    expect(within(screen.getByRole('navigation', { name: 'Footer' })).getByRole('link', { name: 'Trust' })).toHaveAttribute('href', '/trust');
    expect(screen.getByRole('link', { name: 'Keys and security' })).toHaveAttribute('href', '/docs/security');
  });
});

describe('/learn free course and the mission', () => {
  it('lists every lesson, free with no account, each linked', async () => {
    const { LESSONS } = await import('../../src/course');
    renderAt('/learn');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Learn to build with AI agents');
    expect(screen.getByTestId('course-free')).toHaveTextContent('No account needed');
    const items = within(screen.getByTestId('lessons')).getAllByRole('link');
    expect(items).toHaveLength(LESSONS.length);
    expect(items[0]).toHaveAttribute('href', `/learn/${LESSONS[0].slug}`);
  });

  it('renders every lesson with a Roman Urdu line, a try-it step and no region, coming or em dash', async () => {
    const { LESSONS } = await import('../../src/course');
    for (const l of LESSONS) {
      const { container, unmount } = renderAt(`/learn/${l.slug}`);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(l.title);
      expect(screen.getByTestId('urdu')).toHaveTextContent('Roman Urdu');
      expect(container.querySelectorAll('[data-try-it] [data-cmd], [data-testid="try-it"] [data-cmd]').length).toBeGreaterThan(0);
      expect(container.textContent, l.slug).not.toMatch(/\u2014|Pakistan|[Cc]oming soon/);
      unmount();
    }
  });

  it('unknown lesson is a not-found page', () => {
    renderAt('/learn/no-such-lesson');
    expect(screen.getByRole('heading', { level: 1, name: 'Not found.' })).toBeInTheDocument();
  });

  it('home keeps the hero and puts the initiative under it (Pack, Share, Build together), with Learn in the nav', () => {
    const { container } = renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Skills, tools and compute for AI agents.');
    expect(screen.getByTestId('mission')).toHaveTextContent('Do more with your AI. Give it tools, skills and compute in one go.');
    expect(screen.getByText('An initiative to close the AI gap in emerging countries.')).toBeInTheDocument();
    expect(within(screen.getByTestId('mission-steps')).getAllByRole('listitem').map((l) => l.querySelector('p').textContent)).toEqual(['Pack', 'Share', 'Build together']);
    const ids = [...container.querySelectorAll('section[id]')].map((s) => s.id);
    expect(ids.indexOf('mission')).toBeGreaterThanOrEqual(0);
    expect(ids.indexOf('mission')).toBeLessThan(ids.indexOf('numbers'));
    expect(ids.indexOf('numbers')).toBeLessThan(ids.indexOf('from-us'));
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveTextContent('Learn');
    expect(screen.getByRole('navigation', { name: 'Footer' })).toHaveTextContent('Learn');
    // The mission never names a country; the only mention is the honest hosting notice by the launch cards (2026-12-05).
    const rest = container.cloneNode(true);
    rest.querySelectorAll('[data-testid=free-tier-line]').forEach((e) => e.remove());
    expect(rest.textContent).not.toMatch(/Pakistan/);
  });

  it('/about has the mission, the product first and the course', () => {
    const { container } = renderAt('/about');
    expect(screen.getByTestId('mission-title')).toHaveTextContent("Why it's called LogicPacks");
    expect(screen.getByTestId('mission-steps')).toHaveTextContent('Pack Protocol, Apache-2.0');
    expect(screen.getByTestId('mission')).toHaveTextContent('We pack logic, tools, skills and compute');
    expect(container.textContent).toContain('A safe way to share access to your codebase');
    expect(container.textContent).not.toMatch(/Pakistan|\u2014/);
  });

  it('agent files carry the mission under the product block', async () => {
    const llms = agent.llmsTxt();
    expect(llms.indexOf("Why it's called LogicPacks:")).toBeGreaterThan(llms.indexOf('When to use LogicPacks'));
    expect(llms).toContain('## Learn (free course)');
    expect(llms).toContain('(/learn/ai-coding-agents.md)');
    const about = agent.aboutMarkdown();
    expect(about.indexOf("## Why it's called LogicPacks")).toBeGreaterThan(about.indexOf('When to use LogicPacks'));
    const brief = agent.homeFactsMarkdown();
    expect(brief).toContain("**Why it's called LogicPacks:** We pack logic, tools, skills and compute");
    const { MISSION, LESSONS } = await import('../../src/course');
    expect(JSON.stringify([MISSION, LESSONS])).not.toMatch(/Pakistan/);
  });
});

describe('/learn course layout and progress (Waleed 2026-12-05: sidebar, modules, mark as completed)', () => {
  it('progress codes round-trip and reject junk', async () => {
    const { encodeProgress, decodeProgress } = await import('../../src/courseProgress');
    const { LESSONS } = await import('../../src/course');
    const some = [LESSONS[0].slug, LESSONS[3].slug, LESSONS[11].slug];
    expect(decodeProgress(encodeProgress(some)).sort()).toEqual([...some].sort());
    expect(decodeProgress(encodeProgress(LESSONS.map((l) => l.slug)))).toHaveLength(LESSONS.length);
    expect(decodeProgress('hello')).toBeNull();
    expect(decodeProgress('LP1-ZZZZ')).toBeNull();
  });

  it('three modules, a sidebar with the current lesson marked, and mark as completed saves and advances', async () => {
    window.localStorage.clear();
    const { MODULES, LESSONS } = await import('../../src/course');
    expect(MODULES.length).toBe(3);
    expect(MODULES.flatMap((m) => m.lessons).length).toBe(LESSONS.length);
    expect(MODULES.flatMap((m) => m.lessons)).toEqual(LESSONS.map((l) => l.slug));
    renderAt('/learn/skills');
    const side = screen.getByRole('navigation', { name: 'Course' });
    expect(within(side).getAllByTestId('side-lesson')).toHaveLength(LESSONS.length);
    expect(within(side).getByRole('link', { current: 'page' })).toHaveTextContent('What are skills and Super Skills?');
    expect(screen.getByTestId('progress-text')).toHaveTextContent(`0 of ${LESSONS.length} done`);
    fireEvent.click(screen.getByTestId('complete'));
    expect(JSON.parse(window.localStorage.getItem('lp.course.v1')).done).toEqual(['skills']);
    expect(screen.getByTestId('progress-text')).toHaveTextContent(`1 of ${LESSONS.length} done`);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('What is MCP'), { timeout: 2000 });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('What are skills'));
    expect(screen.getByTestId('complete')).toHaveTextContent('Completed');
  });

  it('course home: continue where you left off, restore by code, and the completed state', async () => {
    window.localStorage.clear();
    const { LESSONS } = await import('../../src/course');
    window.localStorage.setItem('lp.course.v1', JSON.stringify({ done: [LESSONS[0].slug] }));
    const { unmount } = renderAt('/learn');
    expect(screen.getAllByTestId('module')).toHaveLength(3);
    await waitFor(() => expect(screen.getByTestId('continue')).toHaveTextContent('Continue where you left off'));
    expect(screen.getByTestId('continue')).toHaveAttribute('href', `/learn/${LESSONS[1].slug}`);
    fireEvent.change(screen.getByLabelText('Progress code from another device'), { target: { value: 'LP2-A' + ((1 << LESSONS.length) - 1).toString(36) } });
    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(screen.getByTestId('course-complete')).toHaveTextContent('Course complete'));
    expect(screen.getByTestId('course-complete').textContent).not.toMatch(/certificate/i);
    unmount();
    window.localStorage.clear();
  });
});

describe('/start', () => {
  it('shows the one-line installer, the free model, the checksum and undo; Windows only once verified', () => {
    renderAt('/start');
    expect(screen.getByRole('heading', { level: 1, name: 'Start on any repo with AI.' })).toBeInTheDocument();
    expect(screen.getByText('curl -fsSL https://logicpacks.io/install | sh -s -- github.com/owner/repo')).toBeInTheDocument();
    expect(screen.getByTestId('sha-sh').textContent).toMatch(/[0-9a-f]{64}/);
    expect(document.body.textContent).toContain('opencode/big-pickle');
    expect(document.body.textContent).toContain('logicpacks uninstall');
    if (!LIVE.startWindows) expect(document.body.textContent).not.toContain('install.ps1 | iex');
  });
});

describe('Home pack opening (built after first paint)', () => {
  afterEach(() => document.documentElement.removeAttribute('data-open'));
  it('builds the pack with one card per launch tool once the opening plays', async () => {
    document.documentElement.setAttribute('data-open', '1');
    renderAt('/');
    await waitFor(() => expect(screen.getByTestId('pack-opening').querySelectorAll('[data-card]').length).toBe(LAUNCH_TOOLS.length));
    await waitFor(() => expect(screen.getByTestId('pack-opening')).toHaveAttribute('data-ready', 'true'));
  });
});

describe('Home rotating hero word', () => {
  it('h1 text is the full sentence; the visible word rotates through free, live pages; cards keep the old line as title', () => {
    renderAt('/');
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent(/^Skills, tools and compute for AI agents\.$/);
    expect(h1).toHaveAccessibleName('Skills, tools and compute for AI agents.');
    const word = screen.getByTestId('hero-word');
    expect(word).toHaveAttribute('href', '/packs');
    expect(word).toHaveAttribute('data-w', 'Skills');
    expect(word).toHaveAttribute('data-longest', 'Environments');
    expect(HERO_WORDS.map((w) => w.word)).toEqual(['Skills', 'Tools', 'Compute', 'Environments', 'Keys', 'Templates']);
    HERO_WORDS.forEach((w) => expect(w.to).toMatch(/^\/(packs|install|machines|machines#images|docs\/keys|templates)$/));
    expect(HERO_WORDS.some((w) => /gpu|course/i.test(w.word + w.to))).toBe(false);
    expect(screen.getByTestId('cards-title')).toHaveTextContent('Free compute for ambitious people.');
    // Order: headline -> what you get (mission line) -> try it (cards) -> prompt bar.
    const order = ['headline', 'mission', 'cards-title', 'free-tier-line'].map((id) => screen.getByTestId(id));
    for (let k = 1; k < order.length; k++) expect(order[k - 1].compareDocumentPosition(order[k]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('Home pop-up terminal (Waleed 2026-12-05: "opens terminal in browser right there as a pop up")', () => {
  afterEach(() => localStorage.removeItem('lp-popup-preview'));
  it('is gated per tool, loads nothing before a click, keeps the command, closes back to the card', async () => {
    // Gate: only tools the Machines agent confirmed; today none, so cards keep the command panel.
    LAUNCH_TOOLS.filter((t) => t.run).forEach((t) => expect(typeof t.popupLive).toBe('boolean'));
    expect(LAUNCH_TOOLS.find((t) => t.id === 'gpu').run).toBeUndefined();
    localStorage.setItem('lp-popup-preview', '1');
    renderAt('/');
    expect(document.querySelector('script[src*="machines.techrealm.online"]')).toBeNull();
    expect(document.querySelector('lp-machine, iframe')).toBeNull();
    const card = screen.getByRole('button', { name: /^OpenCode:/ });
    fireEvent.click(card);
    const dlg = await screen.findByRole('dialog', { name: 'OpenCode' }, { timeout: 5000 });
    expect(within(dlg).getByTestId('term-cmd')).toHaveTextContent(LAUNCH_TOOLS.find((t) => t.id === 'opencode').cmd);
    expect(within(dlg).getByRole('button', { name: 'Copy the OpenCode command' })).toBeInTheDocument();
    expect(within(dlg).getByTestId('term-fulltab')).toHaveAttribute('href', 'https://logicpacks.io/m?run=opencode');
    expect(document.querySelector('script[src="https://machines.techrealm.online/embed.js"]')).not.toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(card);
    // GPU never opens a terminal.
    fireEvent.click(screen.getByRole('button', { name: /^GPU:/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Home pop-up live per tool (Machines agent confirmations, 2026-12-05)', () => {
  it('confirmed tools open the pop-up; held tools keep the command panel; GPU never opens one', async () => {
    expect(LAUNCH_TOOLS.filter((t) => t.popupLive).map((t) => t.id).sort()).toEqual(['claude', 'codex', 'cyber', 'jupyter', 'opencode', 'python', 'terminal']);
    renderAt('/');
    // Every tool card opens the pop-up now; GPU stays a link (checked in the launch-cards tests).
    expect(LAUNCH_TOOLS.filter((t) => t.run && !t.popupLive)).toEqual([]);
    const term = screen.getByRole('button', { name: /^Terminal:/ });
    expect(term).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(term);
    expect(await screen.findByRole('dialog', { name: 'Terminal' }, { timeout: 5000 })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close the terminal' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Home launch cards (Waleed 2026-12-05: free compute, machines provisioned from the hero)', () => {
  it('cards are buttons; picking one shows its command as text with Copy; a browser button only where flagged live', () => {
    renderAt('/');
    const launch = screen.getByTestId('launch');
    const buttons = within(launch).getAllByRole('button').filter((b) => b.closest('[data-slot]'));
    expect(buttons.length).toBe(LAUNCH_TOOLS.length);
    // No empty box under the cards (Waleed 2026-12-06): nothing until a tool without a pop-up is picked.
    expect(screen.queryByRole('region', { name: 'How to start it' })).toBeNull();
    for (const t of LAUNCH_TOOLS) {
      if (t.cmd) expect(t.cmd.startsWith(FRONT.replace('ssh ', 'ssh -t '))).toBe(true);
      expect(t.id).not.toMatch(/t3/i);
    }
    // A tool whose pop-up is not (or no longer) confirmed falls back to the command panel.
    const tool = LAUNCH_TOOLS.find((t) => t.cmd);
    const live = tool.popupLive;
    tool.popupLive = false;
    try {
      fireEvent.click(within(launch).getByRole('button', { name: new RegExp(`^${tool.name}:`) }));
      expect(screen.getByTestId('launch-cmd')).toHaveTextContent(tool.cmd);
      expect(within(launch).getByRole('button', { name: `Copy the ${tool.name} command` })).toBeInTheDocument();
      expect(within(launch).queryAllByTestId('launch-open').length).toBe(tool.browserLive ? 1 : 0);
    } finally {
      tool.popupLive = live;
    }
    const gpu = LAUNCH_TOOLS.find((t) => t.id === 'gpu');
    // The GPU card never reads as free (the hero says free compute; GPUs are a grant or your own provider), and it
    // goes straight to /gpu.
    expect(gpu.sub).not.toMatch(/free/i);
    fireEvent.click(within(launch).getByRole('button', { name: new RegExp(`^${gpu.name}:`) }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('GPUs for builders');
  });

  it('the honest free-tier line sits by the cards and uses the shared notice', () => {
    renderAt('/');
    const line = screen.getByTestId('free-tier-line');
    expect(line).toHaveTextContent(FREE_LINE);
    expect(FREE_LINE).toMatch(/20 hours a month/);
    expect(line).toHaveTextContent(FREE_TIER_NOTICE.split('. ')[0]);
    expect(within(line).getByRole('link', { name: 'Details and more tools' })).toHaveAttribute('href', '/machines');
    expect(line).toHaveAttribute('title', FREE_TIER_NOTICE);
    expect(within(line).getByRole('link', { name: 'Expect outages' })).toHaveAttribute('href', '/machines/terms');
  });
});

describe('/learn tracks (Waleed 2026-12-05: cybersecurity and deploy tracks on machines you own)', () => {
  it('tracks 2 and 3 stay off production until Machines are live; previews show them', async () => {
    const { TRACKS, resolveLearn, visibleTracks } = await import('../../src/tracks');
    const { MACHINES } = await import('../../src/courseMachines');
    expect(TRACKS.map((t) => t.id)).toEqual(['agents', 'cyber', 'deploy']);
    if (!MACHINES.live) {
      expect(visibleTracks(false).map((t) => t.id)).toEqual(['agents']);
      expect(resolveLearn('/learn/cyber', false)).toBeNull();
      expect(resolveLearn('/learn/cyber/sql-injection-dvwa', false)).toBeNull();
    }
    expect(resolveLearn('/learn/cyber', true).track.id).toBe('cyber');
    expect(resolveLearn('/learn/cyber/sql-injection-dvwa', true).lesson.slug).toBe('sql-injection-dvwa');
    expect(resolveLearn('/learn/skills', false).lesson.slug).toBe('skills');
    // 12-05: Track 2 live (all labs pass in a real cyber machine); Track 3 waits for logicpacks deploy (lp 1.0.22).
    expect(visibleTracks(false).map((t) => t.id)).toEqual(MACHINES.deployLive ? ['agents', 'cyber', 'deploy'] : ['agents', 'cyber']);
    if (!MACHINES.deployLive) expect(resolveLearn('/learn/deploy', false)).toBeNull();
  });

  it('every cyber lab has a goal, why, steps, a cyber machine, a lab id and a Roman Urdu line; modules cover all lessons once', async () => {
    const { trackById } = await import('../../src/tracks');
    const t = trackById('cyber');
    expect(t.lessons.length).toBeGreaterThanOrEqual(8);
    expect(t.modules.flatMap((m) => m.lessons)).toEqual(t.lessons.map((l) => l.slug));
    for (const l of t.lessons) {
      expect(l.goal && l.why && l.urdu, l.slug).toBeTruthy();
      expect(l.steps.length, l.slug).toBeGreaterThan(1);
      expect(l.lab.image).toBe('cyber');
      expect(JSON.stringify(l)).not.toMatch(/—|Pakistan/);
    }
    const d = trackById('deploy');
    expect(d.modules.flatMap((m) => m.lessons)).toEqual(d.lessons.map((l) => l.slug));
  });

  it('a lab lesson renders the ethics line, the machine box, steps and Check my work', async () => {
    const { trackById } = await import('../../src/tracks');
    const { Lesson } = await import('../../src/pages/Course');
    window.localStorage.clear();
    render(<MemoryRouter><Lesson slug="sql-injection-dvwa" track={trackById('cyber')} /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('SQL injection on DVWA');
    expect(screen.getByTestId('ethics')).toHaveTextContent('Only test systems you own or have written permission to test');
    expect(screen.getByTestId('machine')).toHaveTextContent('learn-cyber');
    expect(screen.getByTestId('machine')).toHaveTextContent('ssh -t -p 2200 m.logicpacks.io new cyber --name learn-cyber');
    expect(screen.getByTestId('check-work')).toBeInTheDocument();
    expect(screen.getByTestId('try-it')).toHaveTextContent('sqlmap');
    fireEvent.click(screen.getByTestId('complete'));
    expect(JSON.parse(window.localStorage.getItem('lp.course.cyber.v1')).done).toEqual(['sql-injection-dvwa']);
    window.localStorage.clear();
  });

  it('one progress code carries every track; old LP1 codes still restore the first track', async () => {
    const { encodeAll, decodeAll } = await import('../../src/courseProgress');
    const code = encodeAll({ agents: ['skills', 'mcp'], cyber: ['linux-and-your-machine'] });
    expect(code).toMatch(/^LP2-A[0-9A-Z]+\.C[0-9A-Z]+$/);
    expect(decodeAll(code)).toEqual({ agents: ['skills', 'mcp'], cyber: ['linux-and-your-machine'] });
    expect(decodeAll('LP1-1')).toEqual({ agents: ['ai-coding-agents'] });
    expect(decodeAll('LP2-X1')).toBeNull();
  });
});

describe('/learn licensing and GitHub/Cloudflare lessons (Waleed 2026-12-06)', () => {
  it('adds both lessons in their modules; lesson references follow the order; old progress codes keep their meaning', async () => {
    const { LESSONS, MODULES, CODE_ORDER, lessonIndex } = await import('../../src/course');
    const { decodeAll, encodeAll } = await import('../../src/courseProgress');
    expect(LESSONS.length).toBe(14);
    expect(MODULES.flatMap((m) => m.lessons)).toEqual(LESSONS.map((l) => l.slug));
    expect([...CODE_ORDER].sort()).toEqual(LESSONS.map((l) => l.slug).sort());
    expect(CODE_ORDER.slice(0, 12)).not.toContain('license-your-code');
    // An LP1 code from the 12-lesson course: bit 7 was mocks, bit 10 prompt-and-review.
    expect(decodeAll('LP1-' + ((1 << 6) | (1 << 10)).toString(36).toUpperCase())).toEqual({ agents: ['mocks', 'prompt-and-review'] });
    expect(decodeAll(encodeAll({ agents: ['license-your-code', 'ai-coding-agents'] })).agents.sort()).toEqual(['ai-coding-agents', 'license-your-code']);
    const costs = JSON.stringify(LESSONS.find((l) => l.slug === 'costs'));
    expect(costs).toContain(`[lesson ${lessonIndex('mocks') + 1}](/learn/mocks)`);
    const lic = JSON.stringify(LESSONS.find((l) => l.slug === 'license-your-code'));
    expect(lic).toMatch(/not legal advice/);
    expect(lic).not.toMatch(/\u2014|Pakistan/);
  });
});
