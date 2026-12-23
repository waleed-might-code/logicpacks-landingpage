// API keys page (public/access/keys.js): zones inside an area, 2026-12-23. A key may be limited to some AI models and some GPU types;
// the page sends them as limits.models / limits.gpus (empty = all) and shows blocked tries so the owner can widen the key.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const src = readFileSync('public/access/keys.js', 'utf8');
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'class') n.className = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(String(k)));
  return n;
};
const key = (o) => Object.assign({ id: 'k1', name: 'Bot', hint: 'lpk_k1…abcd', services: ['models', 'gpu'], limits: {}, used: {}, created: 1, blocked: {} }, o);
const tick = () => new Promise((r) => setTimeout(r, 0));

async function page(keys) {
  new Function(src)();                              // sets window.LPKeys
  const sent = [], box = document.createElement('div'); document.body.append(box);
  const call = async (path, body) => {
    sent.push([path, body]);
    if (path.endsWith('/list')) return { keys, services: ['models', 'creative', 'gpu', 'compute'].map((id) => ({ id, ready: true })) };
    return { key: keys[0] };
  };
  window.LPKeys.keys(box, { el, call, token: 't', num: (x) => String(x), day: () => 'today' });
  await tick(); await tick();
  return { box, sent };
}

describe('API keys: zones inside an area', () => {
  it('shows the allow-lists and the blocked tries on a key', async () => {
    const { box } = await page([key({ limits: { models: ['deepseek-flash'], gpus: ['RTX 4090'] }, blocked: { 'models:model': { tries: 2, last: 1 }, gpu: { tries: 1, last: 1 } } })]);
    expect(box.textContent).toContain('Only models: deepseek-flash');
    expect(box.textContent).toContain('Only GPUs: RTX 4090');
    expect(box.textContent).toContain('3 blocked tries this week');
  });
  it('sends the ticked models and the other ids, none for all', async () => {
    const { box, sent } = await page([key({ limits: { models: ['deepseek-flash', 'my-own-model'] } })]);
    [...box.querySelectorAll('button')].find((b) => b.textContent === 'Change').click();
    await tick();
    const tickOf = (v) => [...box.querySelectorAll('.k-tick input')].find((i) => i.value === v);
    expect(tickOf('deepseek-flash').checked).toBe(true);
    expect(tickOf('deepseek-v4-pro').checked).toBe(false);
    const other = box.querySelector('input[aria-label="Only these AI models: others"]');
    expect(other.value).toBe('my-own-model');                          // an id the list doesn't have stays, in the box
    tickOf('deepseek-v4-pro').checked = true; other.value = '';
    box.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    await tick();
    const up = sent.find(([p]) => p.endsWith('/update'))[1];
    expect(up.limits.models).toEqual(['deepseek-flash', 'deepseek-v4-pro']);
    expect(up.limits.gpus).toEqual([]);
  });
  it('GPU types are ticks from the GPU price list', async () => {
    const was = globalThis.fetch;
    globalThis.fetch = async () => ({ json: async () => ({ models: [{ gpu: 'RTX 3060' }, { gpu: 'RTX 4090' }] }) });
    try {
      const { box, sent } = await page([key({ limits: { gpus: ['RTX 4090'] } })]);
      [...box.querySelectorAll('button')].find((b) => b.textContent === 'Change').click();
      await tick(); await tick();
      const g = [...box.querySelectorAll('.k-tick input')].filter((i) => /^RTX/.test(i.value));
      expect(g.map((i) => i.value + ':' + i.checked)).toEqual(['RTX 3060:false', 'RTX 4090:true']);
      box.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
      await tick();
      expect(sent.find(([p]) => p.endsWith('/update'))[1].limits.gpus).toEqual(['RTX 4090']);
    } finally { globalThis.fetch = was; }
  });
  it('a key without lists or tries shows neither', async () => {
    const { box } = await page([key()]);
    expect(box.textContent).not.toContain('Only models');
    expect(box.textContent).not.toContain('blocked');
  });
  it('every key has a clear Limit this key button that opens the model and GPU fields', async () => {
    const { box } = await page([key(), key({ id: 'k2', name: 'Other', limits: { gpus: ['RTX 4090'] } })]);
    const btns = [...box.querySelectorAll('button')].filter((b) => /^(Limit this key|Change limits)$/.test(b.textContent));
    expect(btns.map((b) => b.textContent)).toEqual(['Limit this key', 'Change limits']);
    btns[0].click(); await tick();
    const z = box.querySelector('form .k-zones');
    expect(z).toBeTruthy();
    expect(z.textContent).toContain('Only these AI models');
    expect(z.textContent).toContain('Only these GPU types');
    expect(z.querySelectorAll('.k-tick input').length).toBeGreaterThan(3);
    expect(document.activeElement).toBe(z.querySelector('input'));
    expect(box.querySelector('form input').value).toBe('Bot');           // the form of that key, not a new one
  });
});
