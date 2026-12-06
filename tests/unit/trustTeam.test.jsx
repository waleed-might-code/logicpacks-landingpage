import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { TEAM, ROLE, FUNDING } from '../../src/team';
import { aboutMarkdown, jsonLd, llmsTxt, safetyMarkdown, LP_VERSION } from '../../src/agent';
import { TRUST_FACTS, PQ_LIVE, PROOF, SECURITY_PROOF } from '../../src/handover';

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('team, funding and accountability (Waleed 2026-12-06)', () => {
  it('/about shows the four people with pixel avatars, no invented roles, a contact line and who funds it', () => {
    renderAt('/about');
    const team = screen.getByTestId('team');
    for (const n of ['Huzaifa Shafi', 'Ahad Ather', 'Waleed Ajmal', 'Haroon Ajmal']) expect(team).toHaveTextContent(n);
    expect(ROLE).toBe('');
    expect(team.querySelectorAll('[data-testid="team-avatar"]').length).toBe(TEAM.filter((p) => !p.photo).length);
    expect(screen.getByTestId('accountable')).toHaveTextContent('hello@logicpacks.io');
    expect(screen.getByTestId('funding')).toHaveTextContent('Funded by Al Jash Trading (AJT) / DSM Ventures, with TechRealm');
  });

  it('about.md, llms.txt and JSON-LD carry the same facts', () => {
    const md = aboutMarkdown();
    expect(md).toContain('## Team');
    expect(md).toContain(FUNDING);
    expect(md).not.toContain('standard library only');
    expect(llmsTxt()).toContain(FUNDING);
    const g = jsonLd('/about')['@graph'] ?? jsonLd('/about');
    const nodes = JSON.stringify(g);
    for (const p of TEAM) expect(nodes).toContain(`"name":"${p.name}"`);
    expect(nodes).toContain('"funder"');
    expect(nodes).not.toContain('jobTitle');
    expect(JSON.stringify(jsonLd('/'))).toContain(`"softwareVersion":"${LP_VERSION}"`);
  });

  it('no one spells the funder differently', () => {
    for (const f of ['src/grants.js', 'src/team.js', 'src/spacesMd.js']) expect(readFileSync(f, 'utf8')).not.toMatch(/Aljash/);
  });
});

describe('security copy matches lp 1.0.23 (verified in logicpacks-spaces 39865df)', () => {
  const docs = readFileSync('content/docs/security.md', 'utf8');
  it('says what ships: AES-256-GCM, X25519, Ed25519 via cryptography, caps, endpoint rules, call log', () => {
    for (const t of ['AES-256-GCM', 'X25519', 'Ed25519', '`cryptography`', 'lp keys cap', 'lp overlay rule add', 'lp calls --who']) expect(docs).toContain(t);
    expect(docs).not.toMatch(/keystream|no spend cap|keyd\.log|Tested by independent/i);
    expect(safetyMarkdown()).toContain('AES-256-GCM');
  });
  it('lists the honest gaps and how to report a vulnerability; no unproven testing claim', () => {
    expect(docs).toContain('## Report a vulnerability');
    expect(docs).toContain('No third-party security audit yet');
    expect(SECURITY_PROOF).not.toMatch(/Tested by/);
    renderAt('/trust');
    expect(screen.getByTestId('trust-facts')).toHaveTextContent('Report a vulnerability');
    expect(screen.getByTestId('trust-facts')).toHaveTextContent('No third-party audit yet');
  });
  it('does not claim post-quantum until it ships (PQ_LIVE)', () => {
    expect(PQ_LIVE).toBe(false);
    expect(JSON.stringify(TRUST_FACTS)).not.toMatch(/ML-KEM|post-quantum/i);
  });
  it('no self-reported headline numbers as proof', () => {
    expect(PROOF).toContain('since April 2026');
    expect(PROOF).not.toMatch(/400\+|50 million/);
  });
});

describe('trust plan batch 2 (Waleed-approved 2026-12-06)', () => {
  it('/funding names the funders, the $10/day GPU grant cap, no investors, no data sale', () => {
    renderAt('/funding');
    const f = screen.getByTestId('funding-facts');
    for (const t of ['Al Jash Trading (AJT) / DSM Ventures', '$10 a day', 'no outside investors', 'do not sell']) expect(f).toHaveTextContent(t);
  });
  it('/numbers shows the newest snapshot with a definition and source per metric', async () => {
    const { LATEST } = await import('../../src/numbers');
    expect(LATEST.month).toBe('2026-12');
    for (const m of LATEST.metrics) expect(m.definition && m.source).toBeTruthy();
    expect(LATEST.metrics.find((m) => m.id === 'external_packs').value).toBe(0);
    expect(LATEST.metrics.find((m) => m.id === 'pypi_downloads_30d').definition).toMatch(/Includes mirrors/);
    renderAt('/numbers');
    expect(screen.getByTestId('numbers')).toHaveTextContent('Packs by people outside our team');
  });
  it('/trust has real report counts and the continuity pledge', () => {
    renderAt('/trust');
    const t = screen.getByTestId('trust-facts');
    expect(t).toHaveTextContent('Reports received through GitHub private reporting: 0, fixed: 0');
    expect(t).toHaveTextContent("90 days' notice");
  });
  it('/pricing is free first; Enterprise comes after; nothing "launching soon"', () => {
    const { container } = renderAt('/pricing');
    expect(screen.getByTestId('never-paid')).toBeInTheDocument();
    const html = container.innerHTML;
    expect(html.indexOf('data-testid="plan-free"')).toBeLessThan(html.indexOf('data-testid="plan-enterprise"'));
    expect(container.textContent).not.toMatch(/launching soon/i);
  });
  it('/packs/contribute has the steps and keeps the $50 credit behind its flag', async () => {
    const { CREDIT_LIVE } = await import('../../src/contribute');
    renderAt('/packs/contribute');
    expect(screen.getByTestId('contribute-steps')).toHaveTextContent('pack check <name> --runs 3');
    expect(CREDIT_LIVE).toBe(false);
    expect(document.body.textContent).not.toContain('$50');
    expect(screen.getByTestId('first-packs').querySelectorAll('li').length).toBeGreaterThan(0);
  });
});
