// The agent docs (content/docs/*.md): served as /<slug>.md for agents and rendered
// at /docs/<slug> for people. Until the core build's docs are synced in
// (scripts/sync-release.mjs), these are the interim docs written from the release
// spec, and each carries the "coming in this release" banner while its part is not live.
import { marked } from 'marked';
import { DOCS, LIVE } from './release';
import { leadMarkdown, trustMarkdown } from './spacesMd';

const raw = import.meta.glob('../content/docs/*.md', { query: '?raw', import: 'default', eager: true });
const file = (name) => raw[`../content/docs/${name}.md`] ?? '';

// Which release part each doc depends on.
const DOC_FLAG = { setup: 'cli', spaces: 'cli', packs: 'cli', keys: 'keys', sharing: 'sharing', security: 'keys', mcp: 'access', machines: 'compute', ledgers: 'cli' };

export function docMarkdown(slug) {
  const status = LIVE[DOC_FLAG[slug]] ? '' : file('_status').trim();
  let md = file(slug);
  // Synced core docs carry no marker: put the banner right after the title.
  if (!md.includes('{{STATUS}}')) md = md.replace(/^(# [^\n]*\n)/, '$1\n{{STATUS}}\n');
  // setup.md opens with the definition, usage and no-onboarding lead (agents often read only the top).
  const lead = slug === 'setup' ? `${leadMarkdown()}\n` : '';
  if (slug === 'security') md = `${md.trimEnd()}\n\n${trustMarkdown()}`;
  return md
    .replace('{{STATUS}}', `${lead}${status}`)
    .replace(/\n{3,}/g, '\n\n');
}

export const docHtml = (slug) => marked.parse(docMarkdown(slug), { gfm: true });
export const docBySlug = (slug) => DOCS.find((d) => d.slug === slug);
export { DOCS };
