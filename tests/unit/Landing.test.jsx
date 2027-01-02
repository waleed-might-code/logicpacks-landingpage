import { BENCHMARKS } from '../../src/components/Trust';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { RunningAt } from '../../src/pages/Landing';
import { researchMarkdown } from '../../src/agent';
import { CONNECT_PROMPT, EXPERT_PORTRAITS_READY, HAS_SETUP, TOOLS } from '../../src/site';
import { FUNDERS, hashedHits } from '../lib/hashed-words.js';

function renderAt(path = '/overview') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Landing', () => {
  it('leads with the positioning line, the two buttons, the install line and the launch film', () => {
    renderAt('/overview');
    expect(
      screen.getByRole('heading', { level: 1, name: /Agents and people, one workspace\./ }),
    ).toBeInTheDocument();
    const downloads = screen.getAllByRole('link', { name: /Download for Mac/ });
    expect(downloads.length).toBeGreaterThanOrEqual(2);
    downloads.forEach((link) => expect(link).toHaveAttribute('href', '/download'));
    expect(screen.getAllByRole('button', { name: 'Connect your agent' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/curl -fsSL https:\/\/logicpacks\.io\/download\/install\.sh/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('irm https://logicpacks.io/download/install.ps1 | iex').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /Download for Windows/ })).toHaveAttribute('href', '/download#windows');
    expect(screen.getByRole('tab', { name: 'In LogicPacks' })).toHaveAttribute('aria-selected', 'true');
  });

  it('shows the paste-in install prompt under the "In your agent" tab', () => {
    renderAt('/overview');
    fireEvent.click(screen.getByRole('tab', { name: 'In your agent' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Install LogicPacks on this computer');
  });

  it('has the nav in order: What’s new, Pricing, Docs, Open source, Download', () => {
    renderAt('/overview');
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    const names = nav.getAllByRole('link').map((a) => a.textContent);
    expect(names).toEqual(['LogicPacks', 'What’s new', 'Pricing', 'Docs', 'Open source', 'Download']);
    expect(nav.getByRole('link', { name: 'Open source' })).toHaveAttribute('href', 'https://github.com/Tech-Realm/logicpacks');
    // Motion backgrounds: the launch band and the closing line.
    expect(document.querySelectorAll('[data-testid="motion-bg"]')).toHaveLength(2);
    expect(nav.getByRole('link', { name: 'What’s new' })).toHaveAttribute('href', '/changelog');
  });

  it('has the every-app demo, three rows and a closing line, nothing else', () => {
    renderAt('/overview');
    const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual([
      'Work together.',
      'How it compares. Built only for people and agents working together.',
      'Every app, every agent, one machine. People and agents share the host’s apps, from Blender to DaVinci Resolve.',
      'Delegate with guardrails.',
      'Works with your agent.',
      'Where it runs.',
      'Developed by TechRealm. Operated by Al Jash Trading, Abu Dhabi. Since 1994.Try it on your next project.',
    ]);
    expect(screen.getAllByRole('link', { name: 'Get the app' })[0]).toHaveAttribute('href', '/download');
    expect(screen.getByTestId('goal-diagram')).toHaveTextContent('Drifting');
    expect(document.body.textContent).not.toMatch(/freelancer|outside team/i);
    expect(screen.getByRole('link', { name: /See what’s new/ })).toHaveAttribute('href', '/changelog');
  });

  it('keeps Request assistance, every-app and expert cards off the main page', () => {
    const { container } = renderAt('/overview');
    expect(container.textContent).not.toMatch(/Request assistance|Pack context/);
    for (const title of ['The same machine', 'A cursor for everyone', 'Snapshots that merge back']) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    expect(screen.queryAllByTestId('expert-card')).toHaveLength(0);
    expect(container.textContent).not.toMatch(/enterprise|ledger|orchestrat|context budget/i);
  });

  it('shows every harness and editor, with a CC0 mark or a wordmark', () => {
    renderAt('/overview');
    const tiles = screen.getAllByTestId('agent-tile');
    expect(tiles.map((t) => t.textContent)).toEqual(TOOLS.map((t) => t.name));
    for (const name of ['Claude Code', 'Codex', 'Cursor', 'VS Code Copilot', 'Zed', 'JetBrains']) {
      expect(tiles.some((t) => t.textContent === name)).toBe(true);
    }
    for (const tool of TOOLS) {
      const tile = tiles.find((t) => t.textContent === tool.name);
      expect(Boolean(tile.querySelector('svg')), tool.name).toBe(Boolean(tool.mark));
    }
  });

  it('copies the connect prompt from the hero and from the copy line; Docs is setup.md once it ships', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    const { container } = renderAt('/overview');
    expect(CONNECT_PROMPT).toContain('https://logicpacks.io/workspace-setup.md');
    // The prompt is several lines; the copy line shows it as one (truncated) code line.
    expect(screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent === CONNECT_PROMPT)).toBeInTheDocument();
    const docs = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Docs' });
    expect(docs).toHaveAttribute('href', HAS_SETUP ? '/workspace-setup.md' : 'https://github.com/Tech-Realm/logicpacks/tree/main/docs');
    if (!HAS_SETUP) expect(container.querySelector('a[href*="setup.md"]')).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: 'Connect your agent' })[0]);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(CONNECT_PROMPT));
    expect(await screen.findByText(/Paste it into Claude Code/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copy the connect prompt' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
  });

  it('keeps user-facing copy free of em dashes on every page', () => {
    for (const path of ['/', '/learn', '/learn/ade-vs-ide', '/about', '/how-it-works', '/overview', '/spaces', '/docs', '/docs/setup', '/new', '/download']) {
      const { container, unmount } = renderAt(path);
      expect(container.textContent, path).not.toMatch(/—/);
      expect(container.textContent, path).not.toMatch(/enterprise/i);
      unmount();
    }
  });

  it('shows a not-found page for unknown routes (the server returns 404)', () => {
    renderAt('/no-such-page');
    expect(screen.getByRole('heading', { level: 1, name: 'Not found.' })).toBeInTheDocument();
  });
});

describe("What's new", () => {
  it('lists the Windows app, then every-app (Beta); no Request assistance since 0.1.14', () => {
    renderAt('/new');
    expect(screen.getByRole('heading', { level: 1, name: /What’s new\./ })).toBeInTheDocument();
    const entries = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(entries[0]).toMatch(/^LogicPacks for Windows/);
    expect(entries[1]).toMatch(/^Every app, every agent, one machine\./);
    expect(screen.queryByText(/Request assistance/)).toBeNull();
    expect(screen.queryAllByTestId('expert-card')).toHaveLength(0);
  });

  it('redirects /releases to /new', () => {
    renderAt('/releases');
    expect(screen.getByRole('heading', { level: 1, name: /What’s new\./ })).toBeInTheDocument();
  });
});

describe('Trust details', () => {
  it('names the operator in the footer, with privacy, terms and WhatsApp', () => {
    renderAt('/overview');
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent(/© \d{4} LogicPacks by Al Jash Trading, Abu Dhabi, UAE/);
    expect(within(footer).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    expect(within(footer).getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(within(footer).getByRole('link', { name: 'WhatsApp +1 713 632 2262' })).toHaveAttribute('href', 'https://wa.me/17136322262');
    expect(footer.textContent).not.toMatch(/Waleed/i);
  });

  it('explains where it runs: your machine, with our cloud coming soon', () => {
    renderAt('/overview');
    const where = screen.getByRole('heading', { name: 'Where it runs.' }).closest('section');
    expect(where).toHaveTextContent('Your machine');
    expect(where).toHaveTextContent('your login stays on your machine');
    expect(where).toHaveTextContent('Our cloud');
    expect(where).toHaveTextContent('Coming soon');
    expect(where).toHaveTextContent('isolated user');
    expect(within(where).queryByRole('link')).toBeNull();
  });

  it('renders the privacy policy with what we store, what we never store, deletion and the operator', () => {
    const { container } = renderAt('/privacy');
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    for (const text of ['Operated by Al Jash Trading (Establishment), Abu Dhabi, since 1994', 'CN-1030597', 'Office 5, Bani Yas West 4', 'What the registry stores', 'Key values, never', 'What stays on your machine', 'logicpacks uninstall', 'Effective 29 December 2026', 'Workspaces, deployed apps and GPUs', 'Copies of your cloud workspaces on the $1 plan', 'Deleting your account deletes all of these copies.']) {
      expect(container.textContent).toContain(text);
    }
    expect(container.textContent).not.toMatch(/—|Waleed|coming soon/i);
  });

  it('renders the terms with publishing rules, takedown, as-is and UAE law', () => {
    const { container } = renderAt('/terms');
    expect(screen.getByRole('heading', { level: 1, name: 'Terms' })).toBeInTheDocument();
    for (const text of ['Operated by Al Jash Trading (Establishment), Abu Dhabi, since 1994', 'CN-1030597', 'hidden instructions for agents', 'Review, takedown and revocation', 'provided as they are', 'laws of the United Arab Emirates', 'courts of Abu Dhabi']) {
      expect(container.textContent).toContain(text);
    }
    expect(container.textContent).not.toMatch(/—|Waleed/);
  });

  it('keeps the brand strip off the human page, behind its flag', () => {
    const { container } = renderAt('/overview');
    expect(screen.queryByRole('region', { name: /Brands we/ })).toBeNull();
    expect(container.querySelector('img[src^="/brands/"]')).toBeNull();
    expect(container.textContent).not.toMatch(/Bank Muscat|Toshiba|Running at|Your team|small team/);
    expect(hashedHits(container.textContent, FUNDERS)).toEqual([]);
  });

  it('labels the connect prompt as text to paste into your own agent', () => {
    renderAt('/overview');
    expect(screen.getByText('Paste this into your agent:')).toBeInTheDocument();
    expect(document.querySelector('[data-agent-prompt="true"]')).toHaveTextContent('setup.md');
  });

  it('footer links the company site with the licence and address', () => {
    renderAt('/overview');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'Al Jash Trading' })).toHaveAttribute('href', 'https://aljashtrading.com');
    expect(footer).toHaveTextContent('CN-1030597');
    expect(footer).toHaveTextContent('Office 5, Bani Yas West 4, Bani Yas, Abu Dhabi, UAE');
  });
});

describe('Story, research and pricing', () => {
  it('main page only hints at story, research, pricing and what is new, one line each', () => {
    const { container } = renderAt('/overview');
    const hints = screen.getAllByTestId('hint');
    // /research is the static report page since 6d990c1 (landing/research/index.html): links point at its folder URL.
    expect(hints.map((h) => h.getAttribute('href'))).toEqual(['/thesis', '/research/', '/pricing', '/changelog']);
    expect(container.textContent).not.toMatch(/testimonial|Virtual sizing|Benchmark running|\$99|access code|waitlist|invite-only/i);
    expect(screen.queryByText(/freelancer vetted by LogicPacks/)).not.toBeInTheDocument();
  });

  it('/story lists the shipped launches', () => {
    renderAt('/story');
    const shipped = screen.getAllByTestId('shipped-card').map((c) => c.textContent);
    for (const name of ['Virtual sizing', 'Virtual try-on', 'Reform', 'TAAS']) {
      expect(shipped.some((t) => t.includes(name))).toBe(true);
    }
  });

  it('/story tells the timeline as a team and never names a founder', () => {
    const { container } = renderAt('/story');
    expect(screen.getByRole('heading', { level: 1, name: /Our story\./ })).toBeInTheDocument();
    for (const when of ['Nov 2025', 'Jan 2026', 'Feb to Oct 2026', 'Nov 2026']) expect(container.textContent).toContain(when);
    expect(container.textContent).toContain('TechRealm');
    expect(container.textContent).not.toMatch(/Waleed|founder/i);
  });

  // Since 6d990c1 /research is the static lpws report (landing/research/index.html) and the app only hops there;
  // the measured tables live on in /research.md, built from research/benchmarks.json.
  it('/research hops to the static report page instead of rendering the old React page', () => {
    renderAt('/research');
    expect(screen.queryByTestId('benchmark')).toBeNull();
  });

  it('/research.md shows measured numbers and "pending" for the rest, never invented values', () => {
    const md = researchMarkdown();
    for (const m of BENCHMARKS.streaming.flatMap((s) => s.metrics)) expect(md).toContain(`| ${m.label} | ${m.value == null ? 'pending' : `${m.value} ${m.unit}`} |`);
    for (const r of BENCHMARKS.runs) expect(md).toContain(`${r.latency_ms_p50} / ${r.latency_ms_p95}`);
    expect(md).toContain('Measured before the relay queue fix');
    expect(md).toContain('9/9 passed');
    expect(md).toContain('Refused (401)');
  });

  it('/pricing: only what is live, self-host free and enterprise via WhatsApp (no managed tier, no "soon")', async () => {
    const { container } = renderAt('/pricing');
    expect(screen.getByRole('heading', { level: 1, name: 'Free to start.' })).toBeInTheDocument();
    expect(screen.getByTestId('plan-free')).toHaveTextContent('Free');
    expect(screen.queryByTestId('plan-managed')).toBeNull();
    // Waleed 2026-12-23: Pro became the $1 plan (launch price); nothing on the page is "coming soon"
    expect(container.textContent).not.toMatch(/launching soon|coming soon|\$2(?![\d.])/i);
    // r2-site-invite-code-goes-to-paid-checkout: the plain code box (a founder code typed there still opens the $1 plan box), not the $1 checkout page
    expect(screen.getByTestId('get-plan')).toHaveAttribute('href', '/access/');
    expect(screen.queryByTestId('reference')).toBeNull();
    expect(screen.getByTestId('compute-price')).toHaveTextContent("Optional rented GPUs: provider's price");
    expect(within(screen.getByTestId('plan-enterprise')).getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/17136322262');
    expect(container.textContent).not.toMatch(/\$99|checkout|buy now/i);
  });
});
