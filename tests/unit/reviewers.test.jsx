import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Reviewers from '../../src/pages/Reviewers';
import { REVIEWERS, handleProblem, lastOutput } from '../../src/reviewers';
import { OLD_REDIRECTS } from '../../src/agent';
import { PLACES, hashedHits } from '../lib/hashed-words.js';

describe('/reviewers', () => {
  it('says what is wrong with a handle, inline (no hyphens)', () => {
    expect(handleProblem('my-name')).toBe('No hyphens: use _ instead (my_name).');
    expect(handleProblem('Waleed')).toBe('Lowercase only.');
    expect(handleProblem('9lives')).toBe('Start with a letter (a-z).');
    expect(handleProblem('ab')).toBe('At least 3 characters.');
    expect(handleProblem('lpqarev2')).toBe('');
  });
  it('copies the output from the last review-check on', () => {
    const buf = 'old stuff\n$ review-check\nrun 1/3\nPASS x\n$ ls\n$ review-check\nrun 1/3\nPASS y\nDONE: 1/1 checks passed\n';
    expect(lastOutput(buf)).toBe('$ review-check\nrun 1/3\nPASS y\nDONE: 1/1 checks passed');
  });
  it('shows the six steps, both reviewer types, the security rules and the email step', () => {
    render(<MemoryRouter initialEntries={['/reviewers']}><Reviewers /></MemoryRouter>);
    expect(REVIEWERS.steps).toHaveLength(6);
    expect(screen.getByTestId('reviewers-steps').textContent).toContain('Send your reviewer ID');
    expect(screen.getByTestId('reviewers-tab-security').textContent).toBe('Review workspace security');
    expect(screen.getByTestId('security-rules').textContent).toContain('No denial of service');
    expect(screen.getByTestId('security-areas').textContent).toContain('runsc-lpmvps');
    expect(document.body.textContent).toContain('hello@logicpacks.io');
    expect(document.body.textContent).not.toMatch(/homelab|solar|bounty|paid/i);
    expect(hashedHits(document.body.textContent, PLACES)).toEqual([]);   // no city (tests/lib/hashed-words.js)
  });
  it('/review redirects to /reviewers', () => {
    expect(OLD_REDIRECTS).toContainEqual(['/review', '/reviewers']);
  });
});
