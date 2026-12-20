import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import App from '../../src/App';
import * as H from '../../src/hosted';

const flat = (x) => (Array.isArray(x) ? x.flatMap(flat) : [x]);
const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>).container.textContent;
const GRANTS = flat([H.GIVES, H.GIVES_NOTE, H.NEED, H.NO_COST, H.CAN, H.CANNOT, H.STEPS, H.EXPIRES, H.ZERO, H.RENEWS]);

describe('what the hosted product gives', () => {
  it('the landing grants page and grants.md say the same words', () => {
    const doc = new DOMParser().parseFromString(readFileSync('landing/grants/index.html', 'utf8'), 'text/html');
    const live = doc.getElementById('grants').textContent;
    const twin = at('/grants');
    for (const t of GRANTS) { expect(live).toContain(t); expect(twin).toContain(t); }
  });
  it('grants.md answers what agents ask, and no page names the GPU provider', () => {
    const twin = at('/grants');
    for (const t of flat(H.FOR_AGENTS)) expect(twin).toContain(t);
    for (const p of ['/grants', '/gpu', '/gpu/terms']) expect(at(p)).not.toMatch(/vast/i);
  });
  it('/pricing shows every row, credit and zero rule', () => {
    const page = at('/pricing');
    for (const t of flat([H.PLANS, H.PLAN_ROWS, H.PLAN_NOTE, H.BUYS, H.REBALANCE, H.ZERO, H.ZERO_NEXT])) expect(page).toContain(t);
    expect(page).not.toMatch(/\$\d/);
  });
  it('credits only: no dollars, multipliers, promised review times or em dashes', () => {
    expect(JSON.stringify(H)).not.toMatch(/\$|multiplier|within \d+ hours|within a day|uptime|end-to-end|\u2014/i);
  });
});
