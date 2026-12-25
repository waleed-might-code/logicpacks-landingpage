// Fresh eyes 25 (2026-12-25): the docs said always-on deploys were "coming soon" while /pricing sells them, and the
// pricing table's Free "Workspace time" cell repeated the page's tagline instead of saying how Free gets hours.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLAN_ROWS, TIME } from '../../src/hosted.js';

const doc = (n) => readFileSync(new URL(`../../content/docs/${n}.md`, import.meta.url), 'utf8');

describe('always-on deploys are live, not roadmap', () => {
  it('roadmap and machines.md no longer call them planned', () => {
    expect(doc('roadmap')).not.toMatch(/always-on deploy/i);
    expect(doc('machines')).not.toMatch(/always-on deployments are coming soon/i);
  });
  it('deploys.md says how to keep an app on, matching /pricing', () => {
    expect(doc('deploys')).toMatch(/lp deploy --always-on/);
    expect(doc('deploys')).toMatch(/\$1 plan includes 1 always-on app/);
    expect(PLAN_ROWS.find((r) => r[0] === 'Deployed apps')[3]).toMatch(/1 always-on/);
  });
});

describe('pricing table, Free workspace time', () => {
  it('says where the hours come from, not the tagline', () => {
    expect(TIME.free).not.toMatch(/^Workspaces:/);
    expect(TIME.free).toMatch(/invite code or credits/);
    expect(PLAN_ROWS.find((r) => r[0] === 'Workspace time')[2]).toBe(TIME.free);
  });
});
