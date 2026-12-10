import { afterEach, describe, expect, it, vi } from 'vitest';
import { clean, limited, record, summary } from '../../functions/_ev.js';

function fakeDb() {
  const rows = new Map(); const sql = [];
  return { rows, sql, prepare(q) { sql.push(q); let args = []; const st = {
    bind: (...a) => { args = a; return st; },
    run: async () => { if (q.startsWith('INSERT')) { const k = args.join('|'); rows.set(k, (rows.get(k) || 0) + 1); } return {}; },
    all: async () => ({ results: [...rows].map(([k, n]) => { const [day, e, v, o, af] = k.split('|'); return { day, e, v, o, af: +af, n }; }) }) };
    return st; } };
}
const post = (body, headers = {}) => new Request('https://logicpacks.io/api/ev', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });
afterEach(() => vi.unstubAllGlobals());

describe('the landing counter', () => {
  it('takes only the listed values', () => {
    expect(clean({ e: 'clip_full', v: 'n8n', o: 'p', after_full: true })).toEqual({ e: 'clip_full', v: 'n8n', o: 'p', af: 1 });
    expect(clean({ e: 'start_click', v: 'wp', o: 'l' })).toEqual({ e: 'start_click', v: 'wp', o: 'l', af: 0 });
    for (const bad of [null, [], 'x', { e: 'x', v: 'n8n', o: 'p' }, { e: 'clip_full', v: 'other', o: 'p' }, { e: 'clip_full', v: 'n8n', o: 'x' }, { e: 'clip_full', v: 'n8n', o: 'p', after_full: 'yes' }]) expect(clean(bad)).toBeNull();
  });
  it('answers 204 with no cookie whatever is sent, and counts only good events from this site', async () => {
    const db = fakeDb(); const env = { EV_DB: db };
    const ok = await record(post({ e: 'clip_reached', v: 'n8n', o: 'l', after_full: false }, { 'CF-Connecting-IP': '1.1.1.1', Origin: 'https://logicpacks.io', 'User-Agent': 'UA-secret' }), env);
    expect(ok.status).toBe(204);
    expect(ok.headers.get('Set-Cookie')).toBeNull();
    await record(post({ e: 'clip_reached', v: 'n8n', o: 'l' }, { 'CF-Connecting-IP': '1.1.1.2' }), env);
    for (const bad of [post('not json', { 'CF-Connecting-IP': '1.1.1.3' }), post({ e: 'nope', v: 'n8n', o: 'l' }, { 'CF-Connecting-IP': '1.1.1.3' }),
      post({ e: 'clip_full', v: 'n8n', o: 'l' }, { 'CF-Connecting-IP': '1.1.1.3', Origin: 'https://evil.example' }), post('x'.repeat(500), { 'CF-Connecting-IP': '1.1.1.3' })]) {
      expect((await record(bad, env)).status).toBe(204);
    }
    expect([...db.rows.values()]).toEqual([2]);
    const stored = JSON.stringify([...db.rows.keys()]) + db.sql.join(' ');
    expect(stored).not.toMatch(/1\.1\.1|UA-secret|\bip\b|agent/i);     // no address, no user agent, anywhere in what is kept
    expect((await record(new Request('https://logicpacks.io/api/ev'), env)).status).toBe(405);
    expect((await record(post({ e: 'clip_full', v: 'wp', o: 'p' }, { 'CF-Connecting-IP': '1.1.1.4' }), {})).status).toBe(204);   // no store bound
  });
  it('limits one address', async () => {
    const db = fakeDb();
    for (let i = 0; i < 30; i++) await record(post({ e: 'clip_full', v: 'wp', o: 'p' }, { 'CF-Connecting-IP': '9.9.9.9' }), { EV_DB: db });
    expect([...db.rows.values()]).toEqual([12]);
    expect(limited('8.8.8.8', 1)).toBe(false);
    expect(limited('8.8.8.8', 70000)).toBe(false);
  });
  it('the summary is for the owner only', async () => {
    const db = fakeDb(); const env = { EV_DB: db };
    await record(post({ e: 'start_click', v: 'wp', o: 'p', after_full: true }, { 'CF-Connecting-IP': '2.2.2.2' }), env);
    const get = (tok) => summary(new Request('https://logicpacks.io/api/ev/summary', { headers: tok ? { Authorization: 'Bearer ' + tok } : {} }), env);
    const who = { lpw_ownerownerownerownerowner: 'waleed', lpw_otherotherotherotherother: 'someone' };
    vi.stubGlobal('fetch', vi.fn(async (u, init) => { const h = who[JSON.parse(init.body).token]; return new Response(JSON.stringify(h ? { handle: h } : { error: 'no' }), { status: h ? 200 : 401 }); }));
    expect((await get()).status).toBe(401);
    expect((await get('lpw_otherotherotherotherother')).status).toBe(403);
    expect((await get('lpw_nobodynobodynobodynobody')).status).toBe(403);
    const r = await get('lpw_ownerownerownerownerowner');
    expect(r.status).toBe(200);
    const j = await r.json();
    const day = Object.keys(j.by_day)[0];
    expect(j.by_day[day].wp).toMatchObject({ start_click: 1, start_click_after_full: 1, by_orientation: { p: { start_click: 1 } } });
    expect((await summary(new Request('https://logicpacks.io/api/ev/summary', { headers: { Authorization: 'Bearer lpw_ownerownerownerownerowner' } }), {})).status).toBe(503);
  });
});
