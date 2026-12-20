import { describe, expect, it } from 'vitest';
import { onRequest } from '../../functions/_middleware.js';

const ask = (path, init) => onRequest({ request: new Request(`https://logicpacks.io${path}`, init), env: {}, next: async () => new Response('next', { status: 404 }) });

describe('/computer', () => {
  it('goes to the launcher page, not cached, without anything from the address', async () => {
    for (const p of ['/computer', '/computer/', '/computer?code=ABCD-EFGH', '/computer/?code=ABCD-EFGH&x=1']) {
      for (const method of ['GET', 'HEAD']) {
        const r = await ask(p, { method });
        expect([p, r.status, r.headers.get('Location'), r.headers.get('Cache-Control')]).toEqual([p, 302, 'https://machines.techrealm.online/computer', 'no-store']);
      }
    }
  });
  it('is only that address', async () => {
    for (const p of ['/computers', '/ur/computer', '/computer.md']) expect([p, (await ask(p)).headers.get('Location')]).toEqual([p, null]);
  });
});
