// E2E round 2 medium site bugs (29 Dec), site content. Each block fails on 9365aff and passes with its fix.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { docMarkdown } from '../../src/docs';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('r2-site-changelog-stops-1014-latest-1023', () => {
  it('the changelog lists the current releases, newest first, and "latest" follows it', async () => {
    const changes = JSON.parse(readFileSync('content/changelog.json', 'utf8'));
    const v = (s) => [...s.split('.'), '0', '0', '0', '0'].slice(0, 4).map(Number).reduce((a, n) => a * 1000 + n, 0);   // 1.1.1.1 < 1.1.2
    expect(v(changes[0].version)).toBeGreaterThanOrEqual(v('1.0.43'));
    expect(changes.map((e) => v(e.version))).toEqual([...changes.map((e) => v(e.version))].sort((a, b) => b - a));
    const { LP_VERSION } = await import('../../src/agent');
    expect(LP_VERSION).toBe(changes[0].version);
    const { OPEN } = await import('../../src/handover');
    expect(JSON.stringify(OPEN)).toContain(`releases/tag/v${changes[0].version}`);
    expect(JSON.stringify(OPEN)).not.toMatch(/at most daily/);
  });
  it('sync-changelog reads the CLI CHANGELOG.md headings (one entry per version) and keeps older entries', async () => {
    const { parseChangelog, mergeChangelog } = await import('../../scripts/sync-changelog.mjs');
    const md = '# Changelog\n\n## 1.0.44 (2026-12-30)\n\n- `lp x` does **y**.\n- second\n\n## 1.0.43 (2026-12-29)\n\n- New commands:\n  - `lp a`: b\n\n## 1.0.16 to 1.0.20 (2026-12-05)\n\n- range\n';
    const fresh = parseChangelog(md);
    expect(fresh).toEqual([{ date: '2026-12-30', version: '1.0.44', summary: 'lp x does y.' }, { date: '2026-12-29', version: '1.0.43', summary: 'New commands: lp a: b' }]);
    expect(mergeChangelog(fresh, [{ version: '1.0.14', date: '2026-12-04', summary: 'old' }, { version: '1.0.43', date: 'x', summary: 'dup' }]).map((e) => e.version)).toEqual(['1.0.44', '1.0.43', '1.0.14']);
  });
  it('sync-changelog takes a four-part hotfix version and orders it between its neighbours', async () => {
    const { parseChangelog, mergeChangelog } = await import('../../scripts/sync-changelog.mjs');
    const fresh = parseChangelog('# Changelog\n\n## 1.1.1.1 (2027-01-02)\n\n- Security: a fix.\n\n## 1.1.1 (2027-01-02)\n\n- one\n');
    expect(fresh.map((e) => e.version)).toEqual(['1.1.1.1', '1.1.1']);
    const old = [{ version: '1.1.2', date: '2027-01-05', summary: 'later' }, { version: '1.1.0', date: '2027-01-01', summary: 'earlier' }];
    expect(mergeChangelog(fresh, old).map((e) => e.version)).toEqual(['1.1.2', '1.1.1.1', '1.1.1', '1.1.0']);
  });
});

describe('r2-site-grants-md-extra-programs', () => {
  it('the grants twin carries no programs, models or request API that /grants/ does not show', () => {
    const { container } = at('/grants');
    for (const id of ['programs', 'models']) expect(container.querySelector(`#${id}`).getAttribute('data-md-skip'), id).toBe('true');
    const md = [...container.querySelectorAll('[data-md]')].map((n) => n.getAttribute('data-md')).join('\n');
    expect(md).toContain('https://logicpacks.io/access');
    expect(md).not.toMatch(/deploy\.logicpacks\.io\/v1\/grants|POST JSON/);
  });
  it('the /grants summary for agents names no by-request programs', async () => {
    const { PAGES } = await import('../../src/agent');
    const g = PAGES.find((p) => p.path === '/grants');
    expect(`${g.summary} ${g.description}`).not.toMatch(/70mm|ads grants|DoLess/i);
  });
});

describe('r2-site-ssh-signup-browser-check-undocumented', () => {
  it('/machines and llms.txt say the first ssh may ask for a check in a browser', async () => {
    expect(at('/machines').container.textContent).toMatch(/quick check: open the link it shows in a browser/);
    const agent = readFileSync('src/agent.js', 'utf8');
    expect(agent).toMatch(/asks for a quick check in a browser/);
  });
});

describe('r2-site-machines-sizes-mismatch / r2-site-workspace-sizes-machines-vs-pricing', () => {
  it('/machines and /pricing give the server\'s sizes (small = 1 vCPU, 1 GB)', async () => {
    const { MACHINES } = await import('../../src/machines');
    const small = MACHINES.sizes.find(([n]) => n === 'small');
    expect(small[1]).toBe('1 vCPU, 1 GB RAM, 10 GB disk');
    expect(at('/machines').container.textContent).not.toMatch(/0\.5 vCPU|512 MB RAM/);
    const { PLAN_NOTE } = await import('../../src/hosted');
    expect(PLAN_NOTE).toMatch(/Large \(students[^)]*\): 4 vCPU, 4 GB RAM, 40 GB disk/);
  });
});

describe('r2-site-always-on-deploy-contradiction', () => {
  it('/deploy sells always-on as pricing and the docs do, and says frontends need no Cloudflare account', () => {
    const text = at('/deploy').container.textContent;
    expect(text).not.toMatch(/24-hour deployments/i);
    expect(text).toMatch(/Always-on apps/);
    expect(text).toMatch(/no Cloudflare account needed/);
    expect(text).not.toMatch(/puts your frontend on your own Cloudflare account/);
  });
});

describe('r2-site-status-page-partial-scope', () => {
  it('/api/status checks workspaces and deployed apps too, and /status links the uptime page', async () => {
    const { CHECKS } = await import('../../functions/api/status.js');
    const names = CHECKS.map(([n]) => n);
    expect(names).toContain('Workspaces (machines.techrealm.online)');
    expect(names).toContain('Deployed apps (deploy.logicpacks.io)');
    const ws = CHECKS.find(([n]) => n.startsWith('Workspaces'))[2];
    expect(ws({ ok: true }, '<title>Your workspaces · LogicPacks')).toBe(true);
    expect(ws({ ok: true }, '<title>Your workspaces · LogicPacks</title><script>toast("Updating LogicPacks, back in about a minute")</script>')).toBe(true);   // live page (29 Dec)
    expect(ws({ ok: true }, '<title>Updating LogicPacks</title>Back in about a minute')).toBe(false);
    expect(ws({ ok: false }, '<title>Your workspaces · LogicPacks')).toBe(false);
    const dep = CHECKS.find(([n]) => n.startsWith('Deployed'))[2];
    expect(dep({ ok: true }, '{"ok": true}')).toBe(true);
    expect(dep({ ok: true }, '{"ok": false}')).toBe(false);
    const { container } = at('/status');
    expect([...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toContain('https://status.logicpacks.io');
  });
});

describe('r2-site-numbers-stale-pack-counts / r2-site-numbers-stale-vs-stats-api', () => {
  it('the numbers match their sources while packs are unlisted (0), with the earlier values in the note', async () => {
    const { LATEST } = await import('../../src/numbers');
    const v = Object.fromEntries(LATEST.metrics.map((m) => [m.id, m.value]));
    const packs = JSON.parse(readFileSync('content/packs.json', 'utf8')).packs.length;
    expect(v.listed_packs).toBe(packs);
    if (!packs) { expect(v.registry_public_packs).toBe(0); expect(v.verified_outcomes_l2).toBe(0); }
    expect(LATEST.measured >= '2026-12-29').toBe(true);
  });
  it('no page offers public packs as live while none are listed', async () => {
    const packs = JSON.parse(readFileSync('content/packs.json', 'utf8')).packs.length;
    if (packs) return;
    const { WE_HOST } = await import('../../src/hosting');
    expect(WE_HOST.find(([t]) => t.startsWith('Packs'))[1]).not.toBe('live');
    const { WHO_FOR } = await import('../../src/handover');
    expect(WHO_FOR[0][1]).not.toMatch(/^Free packs/);
    expect(at('/how-it-works').container.textContent + at('/trust').container.textContent).not.toMatch(/today the public packs sit at/);
  });
});
