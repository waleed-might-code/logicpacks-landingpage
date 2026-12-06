import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { TEMPLATES, startPrompt, templatesMarkdownList, runInLpUrl, RUN_AGENTS } from '../../src/templates';
import { RESERVED } from '../../functions/_converter.js';

describe('starter templates', () => {
  it('lists our own public starter repos, each with a real capture', () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(4);
    for (const t of TEMPLATES) {
      expect(t.repo).toMatch(/^Tech-Realm\/starter-[a-z-]+$/);
      expect(existsSync(`public/shots/templates/${t.slug}.webp`)).toBe(true);
      expect(t.run).toBeTruthy();
      expect(startPrompt(t)).toContain(`https://logicpacks.io/${t.repo}/edit.md`);
    }
  });
  it('builds the Run in LogicPacks launcher link (OpenCode first) and only links demos on our own hosts', () => {
    expect(RUN_AGENTS[0][0]).toBe('opencode');
    expect(runInLpUrl(TEMPLATES[0])).toBe(`https://logicpacks.io/m?run=agent&repo=github.com/${TEMPLATES[0].repo}&agent=opencode&task=deploy`);
    for (const t of TEMPLATES) if (t.demo) expect(t.demo).toMatch(/^https:\/\/[a-z-]+\.demo\.logicpacks\.io\/$/);
  });
  it('is in llms.txt form and its path is reserved from the converter routing', () => {
    expect(templatesMarkdownList()).toContain('Tech-Realm/starter-saas');
    expect(RESERVED.has('templates')).toBe(true);
  });
});
