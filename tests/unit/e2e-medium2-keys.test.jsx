// E2E round 2 medium site bugs (29 Dec), API keys tab and API docs. Each block fails on 9365aff and passes with its fix.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';
import { docMarkdown } from '../../src/docs';

const at = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('r2-keys-docs-api-deepseek-403', () => {
  it('the API and agent docs name models a normal account can use, not the Priority ones', () => {
    for (const slug of ['api', 'mcp']) {
      const md = docMarkdown(slug);
      expect(md, slug).not.toMatch(/deepseek/i);
    }
    expect(docMarkdown('api')).toContain('"model": "gpt-oss-20b"');
  });
});

describe('r2-keys-web-keys-stale-price-table + r2-keys-ai-limit-units-mismatch (public/access/keys.js)', () => {
  const src = readFileSync('public/access/keys.js', 'utf8');
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'class') n.className = v;
      else if (k === 'value') n.value = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(String(k)));
    return n;
  };
  const key = (o) => Object.assign({ id: 'k1', name: 'Bot', hint: 'lpk_k1…abcd', services: ['models', 'gpu'], limits: {}, used: {}, created: 1, blocked: {} }, o);
  const num = (n) => (Math.round(n * 100) / 100).toLocaleString();   // access.js num
  async function page(keys) {
    new Function(src)();
    const sent = [], box = document.createElement('div'); document.body.append(box);
    const call = async (path, body) => {
      sent.push([path, body]);
      if (path.endsWith('/list')) return { keys, services: ['models', 'creative', 'gpu', 'compute'].map((id) => ({ id, ready: true })) };
      return { key: keys[0] };
    };
    window.LPKeys.keys(box, { el, call, token: 't', num, day: () => 'today' });
    await tick(); await tick();
    return { box, sent };
  }

  it('the "Only models" ticks offer Default and Smarter, not the Priority DeepSeek models', async () => {
    const { box } = await page([key()]);
    [...box.querySelectorAll('button')].find((b) => b.textContent === 'Change').click();
    await tick();
    const ids = [...box.querySelectorAll('.k-tick input')].map((i) => i.value);
    expect(ids).toContain('gpt-oss-20b');
    expect(ids).toContain('mistral-5-nano');
    expect(ids).toContain('muse-video-2-x-MF');
    expect(ids.filter((i) => /deepseek/.test(i))).toEqual([]);
  });

  it('a launcher limit under a cent (0.3 credits = $0.003) shows as itself, not "$0 of $0"', async () => {
    const { box } = await page([key({ limits: { day_usd: 0.003, total_usd: 3, gpu_day_credits: 0.5 } })]);
    expect(box.textContent).not.toMatch(/\$0 of \$0(?![.\d])/);
    expect(box.textContent).toContain('AI spend per day: $0 of $0.003 (0.3 credits)');
  });

  it('the Change form keeps that limit valid, so Save sends it unchanged', async () => {
    const { box, sent } = await page([key({ limits: { day_usd: 0.003, total_usd: 3 } })]);
    [...box.querySelectorAll('button')].find((b) => b.textContent === 'Change').click();
    await tick();
    const inp = [...box.querySelectorAll('form input[type="number"]')][0];
    expect(inp.value).toBe('0.003');
    expect(inp.checkValidity()).toBe(true);
    box.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    await tick();
    const up = sent.find(([p]) => p.endsWith('/update'))[1];
    expect(up.limits.day_usd).toBe(0.003);
  });
});
