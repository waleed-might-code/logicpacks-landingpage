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
    const { box } = await page([key({ limits: { models: ['gpt-oss-20b'], gpus: ['RTX 4090'] }, blocked: { 'models:model': { tries: 2, last: 1 }, gpu: { tries: 1, last: 1 } } })]);
    expect(box.textContent).toContain('Only models: gpt-oss-20b');
    expect(box.textContent).toContain('Only GPUs: RTX 4090');
    expect(box.textContent).toContain('3 blocked tries this week');
  });
  it('sends the ticked models and the other ids, none for all', async () => {
    const { box, sent } = await page([key({ limits: { models: ['gpt-oss-20b', 'my-own-model'] } })]);
    [...box.querySelectorAll('button')].find((b) => b.textContent === 'Change').click();
    await tick();
    const tickOf = (v) => [...box.querySelectorAll('.k-tick input')].find((i) => i.value === v);
    expect(tickOf('gpt-oss-20b').checked).toBe(true);
    expect(tickOf('mistral-5-nano').checked).toBe(false);
    const other = box.querySelector('input[aria-label="Only these AI models: others"]');
    expect(other.value).toBe('my-own-model');                          // an id the list doesn't have stays, in the box
    tickOf('mistral-5-nano').checked = true; other.value = '';
    box.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    await tick();
    const up = sent.find(([p]) => p.endsWith('/update'))[1];
    expect(up.limits.models).toEqual(['gpt-oss-20b', 'mistral-5-nano']);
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

// r2-keys-expired-keys-look-live: an expired key showed "ends Dec 28" with Change / Limit this key / New secret like a live key, and
// "New secret" gave a secret that was dead already. Now it is marked Expired, and a new secret comes only with a new end date.
describe('API keys: an expired key', () => {
  const past = Math.floor(Date.now() / 1000) - 3600;
  it('is marked Expired, with no Change or Limit buttons', async () => {
    const { box } = await page([key({ expires: past, expired: true, limits: { expires: past } })]);
    expect(box.querySelector('.k-expired').textContent).toBe('Expired');
    expect(box.textContent).toContain('ended today');
    expect(box.textContent).not.toContain(' · ends ');
    const btns = [...box.querySelectorAll('.k-item button')].map((b) => b.textContent);
    expect(btns).toEqual(['New secret and end date', 'Delete']);
  });
  it('an older list without the flag is read from the end date', async () => {
    const { box } = await page([key({ expires: past })]);
    expect(box.querySelector('.k-expired')).not.toBeNull();
  });
  it('a live key with an end date is not expired', async () => {
    const { box } = await page([key({ expires: past + 7 * 86400, expired: false })]);
    expect(box.querySelector('.k-expired')).toBeNull();
    expect(box.textContent).toContain(' · ends today');
  });
  it('a new secret is sent with confirm and the chosen end date', async () => {
    const { box, sent } = await page([key({ expires: past, expired: true })]);
    [...box.querySelectorAll('button')].find((b) => b.textContent === 'New secret and end date').click();
    await tick();
    const sel = box.querySelector('select[aria-label="New end date"]');
    sel.value = '30';
    box.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    await tick();
    const r = sent.find(([p]) => p.endsWith('/rotate'))[1];
    expect(r.id).toBe('k1');
    expect(r.confirm).toBe(true);
    expect(Math.abs(r.expires - (Date.now() / 1000 + 30 * 86400))).toBeLessThan(60);
  });
  it('expired keys come after the live ones', async () => {
    const { box } = await page([key({ id: 'old', name: 'Old', expires: past, expired: true }), key({ id: 'k2', name: 'Live' })]);
    expect([...box.querySelectorAll('.k-item .k-top b')].map((b) => b.textContent)).toEqual(['Live', 'Old']);
  });
});
