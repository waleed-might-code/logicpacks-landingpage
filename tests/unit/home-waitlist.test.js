import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestPost } from '../../functions/api/deploy.js';

const post = (email, source) => onRequestPost({request:{cf:{ country:'PK' },json:async () => ({email, source})}});
afterEach(() => vi.unstubAllGlobals());

describe('Waitlist requests', () => {
  it.each([['home-invite','home-invite'],['paid','paid-site'],['site','site'],['grant-injected','site']])('handles %s without changing other sources', async (source, expected) => {
    const fetch = vi.fn(async () => Response.json({ok:true, message:'Regional deploy'}));
    vi.stubGlobal('fetch', fetch);
    const res = await post(' person@example.org ', source);
    expect(fetch.mock.calls[0][0]).toBe('https://deploy.logicpacks.io/v1/waitlist');
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({email:'person@example.org',source:expected,country:'PK'});
    expect(await res.json()).toEqual(source==='home-invite' ? {ok:true} : {ok:true,message:'Regional deploy'});
  });
  it('rejects invalid addresses and never truncates a long address', async () => {
    vi.stubGlobal('fetch', vi.fn());
    for (const bad of ['','a@b', ['name@example.com'], 'a'.repeat(247)+'@example.org']) {
      expect((await post(bad, 'home-invite')).status).toBe(400);
    }
    expect(fetch).not.toHaveBeenCalled();
  });
  it('propagates throttles and upstream failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json({error:'slow down'}, {status:429})).mockRejectedValueOnce(new Error()));
    expect((await post('a@example.org','home-invite')).status).toBe(429);
    expect((await post('a@example.org','home-invite')).status).toBe(502);
  });
});
