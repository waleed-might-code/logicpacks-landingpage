import { describe, it, expect } from 'vitest';
import { converterRoute, RESERVED } from '../../functions/_converter.js';

// /lpc/llms.txt and /lpc/AGENTS.md are static files for agents, not the GitHub repo "lpc/llms.txt" (live 404 on 1 Jan 2027).
describe('lpc docs are site paths', () => {
  it('reserves lpc', () => expect(RESERVED.has('lpc')).toBe(true));
  for (const p of ['/lpc/llms.txt', '/lpc/AGENTS.md', '/lpc/llms-full.md']) {
    it(p + ' is not sent to the converter', async () => {
      expect(await converterRoute(new Request('https://logicpacks.io' + p))).toBeNull();
    });
  }
});
