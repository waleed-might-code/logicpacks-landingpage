// E2E round 2 medium site bugs (29 Dec), legal and trust pages. Each block fails on 9365aff and passes with its fix.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { docMarkdown } from '../../src/docs';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('r2-site-research-cli-button-old-repo', () => {
  it('the research page "lp CLI code" button opens the CLI repo, not the earlier workspace app', () => {
    const html = readFileSync('landing/research/index.html', 'utf8');
    const a = html.match(/<a[^>]*href="([^"]+)"[^>]*>(?:(?!<\/a>).)*lp CLI code<\/a>/s);
    expect(a && a[1]).toBe('https://github.com/Tech-Realm/logicpacks-cli');
  });
});

describe('r2-site-terms-privacy-old-app-header', () => {
  for (const path of ['/terms', '/privacy']) {
    it(`${path} has the site header (Workspaces, Pricing, Docs, Grants, Sign in) and no old-app links`, () => {
      const { container } = at(path);
      const nav = container.querySelector('nav[aria-label="Main"]');
      const labels = [...nav.querySelectorAll('a')].map((a) => a.textContent.trim());
      for (const l of ['Workspaces', 'Pricing', 'Docs', 'Grants', 'Sign in']) expect(labels).toContain(l);
      const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'));
      expect(hrefs).not.toContain('/workspace-setup.md');
      expect(hrefs).not.toContain('https://github.com/Tech-Realm/logicpacks');
    });
  }
});

describe('r2-site-terms-no-payment-section / r2-site-terms-missing-paid-product', () => {
  it('the terms cover the $1 plan, renewal, cancelling, credits, refunds and disputes', () => {
    const text = at('/terms').container.textContent;
    expect(text).toContain('Paid plans and credits');
    expect(text).toMatch(/renews each month until you cancel/);
    expect(text).toMatch(/Pay as you go credits/);
    expect(text).toMatch(/refunded or disputed payment/);
    expect(text).toMatch(/card fee/);
    expect(text).not.toMatch(/Paid third-party APIs and rented machines are billed by\s+their providers/);
    expect(text).toContain('Effective 29 December 2026');
  });
});

describe('r2-site-trust-vs-stored-data', () => {
  it('/trust lists what workspaces and deploys keep and no longer says env values are never kept', () => {
    const text = at('/trust').container.textContent;
    expect(text).not.toMatch(/Key values and environment values/);
    expect(text).toMatch(/environment values you set for a deployed app/);
    expect(text).toMatch(/IP address of new workspace sign-ups/);
    const priv = at('/privacy').container.textContent;
    expect(priv).toMatch(/Workspaces, deployed apps and GPUs/);
    expect(priv).toMatch(/environment values you set for a deployed app/);
  });
});
