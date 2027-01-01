import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { onRequest } from '../../functions/_middleware.js';

// /download: install lpc. The OS is detected after load, the line per OS has a copy button, the checksums come from
// the build (install scripts always; PyPI files and the native binaries manifest once released), "Cloud coming soon".

afterEach(() => {
  vi.resetModules();
  vi.doUnmock('../../src/lpcRelease.json');
  vi.unstubAllGlobals();
});

async function renderDownload({ release, platform } = {}) {
  if (release) vi.doMock('../../src/lpcRelease.json', () => ({ default: release }));
  if (platform) vi.stubGlobal('navigator', { ...navigator, platform, userAgent: platform, userAgentData: undefined, clipboard: { writeText: vi.fn(() => Promise.resolve()) } });
  const mod = await import('../../src/pages/Download');
  const r = render(
    <MemoryRouter>
      <mod.default />
    </MemoryRouter>,
  );
  return { ...r, mod };
}

const panel = () => screen.getByRole('tabpanel');

describe('Download page (lpc)', () => {
  it('detects the system from the browser', async () => {
    const { detectOs } = await import('../../src/pages/Download');
    expect(detectOs({ platform: 'Win32', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' })).toBe('windows');
    expect(detectOs({ platform: 'MacIntel', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' })).toBe('mac');
    expect(detectOs({ userAgentData: { platform: 'Linux' }, platform: 'Linux x86_64', userAgent: 'X11; Linux x86_64' })).toBe('linux');
    expect(detectOs({ userAgentData: { platform: 'Windows' }, platform: '', userAgent: '' })).toBe('windows');
    expect(detectOs({ platform: '', userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)' })).toBe('linux');
    expect(detectOs(null)).toBe('mac');
  });

  it('shows the Windows PowerShell line on Windows, with uv/pipx/pip and no brew', async () => {
    await renderDownload({ platform: 'Win32' });
    expect(panel()).toHaveAttribute('data-os', 'windows');
    expect(screen.getByRole('tab', { name: 'Windows' })).toHaveAttribute('aria-selected', 'true');
    const t = panel().textContent;
    expect(t).toContain('irm https://logicpacks.io/install.ps1 | iex');
    expect(t).toContain('lpc .');
    expect(t).toContain('uv tool install logicpacks');
    expect(t).toContain('pipx install logicpacks');
    expect(t).not.toContain('brew');
    expect(t).not.toContain('curl');
    expect(document.body.textContent).toContain('$env:LPC_UNINSTALL=1; irm https://logicpacks.io/install.ps1 | iex');
  });

  it('shows curl | sh and brew on a Mac, curl | sh on Linux, and switches by tab', async () => {
    await renderDownload({ platform: 'MacIntel' });
    expect(panel()).toHaveAttribute('data-os', 'mac');
    expect(panel().textContent).toContain('curl -fsSL https://logicpacks.io/install.sh | sh');
    expect(panel().textContent).toContain('brew install tech-realm/tap/lpc');
    expect(document.body.textContent).toContain('curl -fsSL https://logicpacks.io/install.sh | sh -s -- --uninstall');
    fireEvent.click(screen.getByRole('tab', { name: 'Linux' }));
    expect(panel()).toHaveAttribute('data-os', 'linux');
    expect(panel().textContent).toContain('curl -fsSL https://logicpacks.io/install.sh | sh');
    fireEvent.click(screen.getByRole('tab', { name: 'Windows' }));
    expect(panel().textContent).toContain('irm https://logicpacks.io/install.ps1 | iex');
  });

  it('copy buttons put the exact line on the clipboard', async () => {
    await renderDownload({ platform: 'MacIntel' });
    const first = panel().querySelector('button');
    await act(async () => { fireEvent.click(first); });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('curl -fsSL https://logicpacks.io/install.sh | sh');
    expect(screen.getAllByRole('button', { name: /Copy/ }).length).toBeGreaterThanOrEqual(6);
  });

  it('lists what you get, and says Cloud coming soon', async () => {
    await renderDownload({});
    for (const c of ['lpc .', 'lpc code .', 'lpc creative .', 'lpc gpu', 'lpc deploy', 'lpc push', 'lpc share']) {
      expect(screen.getAllByText(c, { selector: 'dt' })).toHaveLength(1);
    }
    expect(screen.getByTestId('cloud-soon')).toHaveTextContent('Cloud coming soon');
  });

  it('shows the SHA-256 of the scripts it serves, and waits for the release for the rest', async () => {
    await renderDownload({ release: { lpc: '1.1.0', pypi: null, binaries: null } });
    const sh = createHash('sha256').update(readFileSync('public/install.sh')).digest('hex');
    const ps = createHash('sha256').update(readFileSync('public/install.ps1')).digest('hex');
    const sums = screen.getByTestId('checksums');
    expect(sums.textContent).toContain(sh);
    expect(sums.textContent).toContain(ps);
    expect(screen.getAllByText('Published here with the release.')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'install.sh' })).toHaveAttribute('href', '/install.sh');
  });

  it('shows the PyPI and native binary checksums once the release is out', async () => {
    const a = 'a'.repeat(64), b = 'b'.repeat(64), c = 'c'.repeat(64);
    await renderDownload({
      release: {
        lpc: '1.1.0',
        pypi: [{ name: 'logicpacks-1.1.0-py3-none-any.whl', sha256: a, url: 'https://files.pythonhosted.org/x.whl' }],
        binaries: { version: '0.1.0', files: {
          'lpws-darwin-arm64': { sha256: b, size: 1, url: 'https://github.com/Tech-Realm/logicpacks-cli/releases/download/bin-v0.1.0/lpws-darwin-arm64' },
          'm70-windows-x64': { sha256: c, size: 1, url: 'https://github.com/Tech-Realm/logicpacks-cli/releases/download/bin-v0.1.0/m70-windows-x64.exe' },
        } },
      },
    });
    expect(screen.getByTestId('sums-pypi').textContent).toContain(a);
    expect(screen.getByTestId('sums-binaries').textContent).toContain(b);
    expect(screen.getByTestId('sums-binaries').textContent).toContain(c);
    expect(screen.getByRole('link', { name: 'lpws-darwin-arm64' })).toHaveAttribute('href', expect.stringMatching(/^https:\/\/github\.com\/Tech-Realm\/logicpacks-cli\/releases\/download\//));
    expect(screen.queryByText('Published here with the release.')).toBeNull();
  });

  it('names no hosts we do not serve downloads from, and no em dashes', async () => {
    await renderDownload({});
    const html = document.body.innerHTML;
    expect(html).not.toContain('downloads.logicpacks.io');
    expect(html).not.toMatch(/[\u2013\u2014]/);
  });
});

describe('the install script routes', () => {
  const headers = readFileSync('public/_headers', 'utf8');
  const block = (path) => headers.split(/\n(?=\/)/).find((b) => b.split('\n')[0].trim() === path) ?? '';

  it('serves install.sh, install.ps1 and their .sha256 as text/plain', () => {
    for (const p of ['/install.sh', '/install.ps1', '/install.sh.sha256', '/install.ps1.sha256', '/lp.sh', '/lp.sh.sha256', '/lp.ps1.sha256', '/start.ps1']) {
      expect([p, block(p)]).toEqual([p, expect.stringContaining('Content-Type: text/plain; charset=utf-8')]);
    }
  });

  it('public/install.sh and install.ps1 are the lpc installers, pinned to the same version, and the .sha256 files match', () => {
    const sh = readFileSync('public/install.sh', 'utf8');
    const ps = readFileSync('public/install.ps1', 'utf8');
    expect(sh.startsWith('#!/bin/sh\n')).toBe(true);
    for (const s of [sh, ps]) {
      expect(s).toContain('uv tool install');
      expect(s).toContain('update --version');
      expect(s).not.toContain('downloads.logicpacks.io');
    }
    expect(sh.match(/^LPC_VERSION_PIN="([^"]+)"/m)[1]).toBe(ps.match(/^\$LpcVersionPin = '([^']+)'/m)[1]);
    for (const f of ['install.sh', 'install.ps1', 'lp.sh', 'lp.ps1']) {
      const sum = createHash('sha256').update(readFileSync(`public/${f}`)).digest('hex');
      expect(readFileSync(`public/${f}.sha256`, 'utf8')).toBe(`${sum}  ${f}\n`);
    }
  });

  const curl = (path) => {
    const seen = [];
    const env = { ASSETS: { fetch: async (u) => { seen.push(new URL(u).pathname); return new Response(`script ${new URL(u).pathname}`); } } };
    return onRequest({ request: new Request(`https://logicpacks.io${path}`, { headers: { Accept: '*/*' } }), env, next: async () => new Response('page') })
      .then(async (r) => ({ seen, type: r.headers.get('Content-Type'), body: await r.text() }));
  };

  it('curl logicpacks.io/install gets install.sh (lpc), /start gets lp.sh; browsers get the pages', async () => {
    expect(await curl('/install')).toEqual({ seen: ['/install.sh'], type: 'text/plain; charset=utf-8', body: 'script /install.sh' });
    expect(await curl('/start')).toEqual({ seen: ['/lp.sh'], type: 'text/plain; charset=utf-8', body: 'script /lp.sh' });
  });
});

describe('lpc for agents (M14b files)', () => {
  const headers = readFileSync('public/_headers', 'utf8');
  // the llms.txt full-reference link points at a file this site serves
  const llmsFullLinked = () => readFileSync('public/lpc/llms.txt', 'utf8').includes('https://logicpacks.io/lpc/llms-full.md') && readFileSync('public/lpc/llms-full.md', 'utf8').startsWith('# ');
  it('serves /lpc/llms.txt and /lpc/AGENTS.md with their types', () => {
    expect(headers).toMatch(/\/lpc\/llms\.txt\n  Content-Type: text\/plain; charset=utf-8/);
    expect(headers).toMatch(/\/lpc\/AGENTS\.md\n  Content-Type: text\/markdown; charset=utf-8/);
    expect(headers).toMatch(/\/lpc\/llms-full\.md\n  Content-Type: text\/markdown; charset=utf-8/);
    expect(llmsFullLinked()).toBe(true);
    const llms = readFileSync('public/lpc/llms.txt', 'utf8');
    expect(llms.startsWith('# lpc\n')).toBe(true);
    expect(llms).toContain('lpc agent-help --json');
    expect(readFileSync('public/lpc/AGENTS.md', 'utf8')).toContain('lpc');
    for (const f of ['public/lpc/llms.txt', 'public/lpc/AGENTS.md', 'public/lpc/llms-full.md']) expect(readFileSync(f, 'utf8')).not.toMatch(/downloads\.logicpacks\.io|[\u2013\u2014]/);
  });
  it('the main llms.txt points agents at it', async () => {
    const { FOR_ASSISTANTS } = await import('../../src/agent.js');
    expect(FOR_ASSISTANTS).toContain('[lpc for agents](/lpc/llms.txt)');
  });
});
