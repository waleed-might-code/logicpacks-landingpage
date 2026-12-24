import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import App from '../../src/App';
import * as H from '../../src/hosted';
import { PAID, PAYG } from '../../src/paidPlan';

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
    // dollars only for the $1 plan's own price, fee and total (Waleed 2026-12-23) and the pay as you go amounts (2026-12-24); never a crossed-out "was" price
    expect([...new Set(page.match(/\$\d+(\.\d+)?/g))].sort()).toEqual(['$0.38', '$1', '$1.38', '$25', '$5', '$500']);
    expect(page).toContain(PAID.line);
    expect(page).toContain(PAYG.line);
    expect(page).toContain(PAYG.free);
    expect(page).not.toMatch(/\$300|was \$/i);
  });
  it('credits only: no dollars, multipliers, promised review times or em dashes', () => {
    const { PLANS, PLAN_ROWS, ...credits } = H;   // the plan table names the $1 plan; everything else is credits only
    expect(JSON.stringify([PLANS, PLAN_ROWS]).match(/\$[\d.]+/g)).toEqual(['$1', '$1', '$0.38']);
    expect(JSON.stringify(credits)).not.toMatch(/\$|multiplier|within \d+ hours|within a day|uptime|end-to-end|\u2014/i);
  });
});
