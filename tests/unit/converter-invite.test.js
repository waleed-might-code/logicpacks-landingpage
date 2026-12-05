// Routing for the contributor invite page and access links (logicpacks.io/<owner>/<repo>/invite, /access/lpx_<token>).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { converterRoute } from '../../functions/_converter.js';

const T = 'lpx_' + 'a'.repeat(43);
const route = async (p) => {
  const seen = [];
  vi.stubGlobal('fetch', async (u) => { seen.push(u); return new Response('ok', { status: 200 }); });
  const r = await converterRoute(new Request('https://logicpacks.io' + p));
  return { r, target: seen[0] };
};

describe('converter route: invite + access links', () => {
  afterEach(() => vi.unstubAllGlobals());
  it.each([
    ['/o/r/invite', 'https://convert.logicpacks.io/github.com/o/r/invite'],
    ['/o/r/invite.md', 'https://convert.logicpacks.io/github.com/o/r/invite.md'],
    ['/o/r/edit', 'https://convert.logicpacks.io/github.com/o/r/edit'],
    ['/o/r/edit.md', 'https://convert.logicpacks.io/github.com/o/r/edit.md'],
    ['/github.com/docs/r/edit', 'https://convert.logicpacks.io/github.com/docs/r/edit'],
    [`/o/r/access/${T}`, `https://convert.logicpacks.io/github.com/o/r/access/${T}`],
    [`/o/r/access/${T}.json`, `https://convert.logicpacks.io/github.com/o/r/access/${T}.json`],
    [`/o/r/access/${T}.md`, `https://convert.logicpacks.io/github.com/o/r/access/${T}.md`],
  ])('%s goes to the converter', async (p, want) => {
    const { r, target } = await route(p);
    expect(r).not.toBeNull();
    expect(target).toBe(want);
  });
  it.each(['/o/r/access/nottoken', '/o/r/access', '/o/r/invite/x', '/o/r/edit/x', '/docs/r/edit', '/o/r/blob/main/x', '/docs/r/invite'])('%s stays with the site', async (p) => {
    const { r } = await route(p);
    expect(r).toBeNull();
  });
});
