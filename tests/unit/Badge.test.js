import { afterEach, describe, expect, it, vi } from 'vitest';
import { badgeSvg, readManifest, repoBadge } from '../../functions/_badge.js';

const PACK = `protocol: "1.1"
kind: repo
name: shop-demo
summary: x
run:
  start: npm run dev
services:
  - name: stripe
    provider: stripe
    key: STRIPE_SECRET_KEY
    modes:
      - real
      - mock
registry:
  space: lpqa-shop
  pack: shop-demo
`;

afterEach(() => vi.unstubAllGlobals());

describe('repo badge', () => {
  it('reads a repo pack manifest', () => {
    expect(readManifest(PACK)).toEqual({ services: ['stripe'], mocksReady: true, space: 'lpqa-shop', pack: 'shop-demo' });
    expect(readManifest('name: x\n')).toBeNull();
    expect(readManifest(PACK.replace('      - mock\n', '')).mocksReady).toBe(false);
  });

  it('renders an escaped svg', () => {
    const s = badgeSvg('LogicPacks', '<b>&');
    expect(s.startsWith('<svg')).toBe(true);
    expect(s).toContain('&lt;b&gt;&amp;');
  });

  it('shows pack, mocks and the registry level for a repo that ships .logicpacks', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      if (String(url).startsWith('https://raw.githubusercontent.com/acme/shop/HEAD/.logicpacks/pack.yaml')) return new Response(PACK);
      if (String(url) === 'https://api.logicpacks.io/v1/spaces/lpqa-shop') return new Response(JSON.stringify({ packs: [{ name: 'shop-demo', verification: 'L1' }] }));
      return new Response('nope', { status: 404 });
    }));
    const r = await repoBadge('acme', 'shop.svg');
    expect(r.status).toBe(200);
    expect(r.svg).toContain('pack · mocks ready · L1');
  });

  it('says open for a repo without a pack and 404 for bad names', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })));
    expect((await repoBadge('acme', 'plain.svg')).svg).toContain('open');
    expect((await repoBadge('bad owner!', 'x.svg')).status).toBe(404);
  });
});
