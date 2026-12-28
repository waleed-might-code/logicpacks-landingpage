import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { existsSync, statSync } from 'node:fs';
import App from '../../src/App';
import { GPU_PROVIDERS, gpuKeyMarkdown, gpuKeysIndexMarkdown } from '../../src/gpuKeys';
import { PAGES } from '../../src/agent';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
// Public text rule: no own costs, limits, hardware, suppliers, places; never the sevenartsmedia domain.
const FORBIDDEN = /sevenarts|pakistan|lahore|homelab|\bVPS\b|T430|\$\d|tensordock|paperspace/i;

describe('/docs/gpu own provider keys', () => {
  it('lists Modal first, marked free, and only providers with a guide', () => {
    expect(GPU_PROVIDERS.map((p) => p.slug)).toEqual(['modal', 'vast', 'runpod', 'lambda']);
    at('/docs/gpu');
    const items = screen.getByTestId('gpu-providers').querySelectorAll('li');
    expect(items[0]).toHaveTextContent('Modal');
    expect(items[0]).toHaveTextContent('Free monthly allowance');
  });

  for (const p of GPU_PROVIDERS) {
    it(`${p.slug}: 3 steps, lp gpu keys add, launch, SDK, billing line, pictures exist and are small`, () => {
      const { container } = at(`/docs/gpu/${p.slug}`);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(p.name);
      expect(screen.getByRole('heading', { name: 'Get your API key in 3 steps' })).toBeInTheDocument();
      expect(p.steps).toHaveLength(3);
      const text = container.textContent;
      expect(text).toContain(`lp gpu keys add ${p.slug}`);
      expect(text).toContain(`lp gpu launch --provider ${p.slug} --gpu`);
      expect(text).toContain('--max-usd');
      expect(text).toContain(`provider="${p.slug}", max_usd=`);
      expect(text).toContain('confirm=True');
      // Modal starts through gpu.job; gpu.launch(provider="modal") is refused by the SDK.
      expect(text.includes('lpc.gpu.launch(')).toBe(p.slug !== 'modal');
      expect(text).toContain(`lpc.gpu.keys.add("${p.slug}")`);
      expect(text).toContain('lp gpu run --provider');
      expect(text).toContain('--max-usd 2 --yes');
      expect(text).toContain(`lp gpu prices --provider ${p.slug}`);
      expect(text).toContain('Leave out --yes to see the price first');
      expect(screen.getByTestId('billing')).toHaveTextContent('never charged');
      expect(screen.getByTestId('billing')).toHaveTextContent('auto-stop');
      expect(text).not.toMatch(FORBIDDEN);
      for (const img of container.querySelectorAll('article img')) {
        expect(img.getAttribute('loading')).toBe('lazy');
        const f = `public${img.getAttribute('src')}`;
        expect(existsSync(f)).toBe(true);
        expect(f).toMatch(/\.webp$/);
        expect(statSync(f).size).toBeLessThan(60_000);
      }
      const md = gpuKeyMarkdown(p.slug);
      expect(md).toContain(`lp gpu keys add ${p.slug}`);
      expect(md).toContain('never charged');
      expect(md).toContain('Leave out `--yes` to see the price first');
      expect(md).not.toContain('undefined');
      expect(md).not.toMatch(FORBIDDEN);
    });
  }

  it('Modal says plainly it is free and asks for the token id and secret', () => {
    at('/docs/gpu/modal');
    expect(screen.getByTestId('free')).toHaveTextContent('free monthly allowance');
    expect(document.body.textContent).toContain('Modal token id (ak-...), then the token secret (as-...)');
  });

  it('has markdown twins and an unknown provider is a 404', () => {
    const paths = PAGES.map((p) => p.md);
    expect(paths).toContain('/docs/gpu.md');
    for (const p of GPU_PROVIDERS) expect(paths).toContain(`/docs/gpu/${p.slug}.md`);
    expect(gpuKeysIndexMarkdown()).toMatch(/^# Your own GPU key/);
    at('/docs/gpu/nope');
    expect(document.body.textContent).not.toContain('Get your API key in 3 steps');
  });

  it('GPU and grants pages point people without credits to the free Modal key', () => {
    at('/gpu');
    expect(screen.getByTestId('modal-key').querySelector('a').getAttribute('href')).toBe('/docs/gpu/modal');
  });
});
