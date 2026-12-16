import { describe, expect, it } from 'vitest';
import { problems, scan } from '../../scripts/check-lineup.mjs';
import { LAUNCH_TOOLS } from '../../src/machines';

describe('launch line-up', () => {
  it('catches a demo host and a route outside the line-up', () => {
    expect(problems('src="https://apps-8101-demo.techrealm.online/home"')).toHaveLength(1);
    expect(problems('https://machines.techrealm.online/?run=n8n https://logicpacks.io/m?run=claude')).toHaveLength(2);
    expect(problems('https://logicpacks.io/m?image=ai&amp;run=codex')).toHaveLength(1);
    expect(problems('https://machines.techrealm.online/?run=excalidraw https://logicpacks.io/m?run=opencode')).toEqual([]);
  });
  it('the landing and the static files have neither', () => expect([...scan('landing'), ...scan('public')]).toEqual([]));
  it('the old home offers only the line-up', () => expect(LAUNCH_TOOLS.flatMap((t) => (t.browserUrl ? problems(t.browserUrl) : []))).toEqual([]));
});
