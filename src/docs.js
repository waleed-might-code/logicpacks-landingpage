// The agent docs (content/docs/*.md): served as /<slug>.md for agents and rendered
// at /docs/<slug> for people. Until the core build's docs are synced in
// (scripts/sync-release.mjs), these are the interim docs written from the release
// spec, and each carries the "coming in this release" banner while its part is not live.
import { marked } from 'marked';
import { DOCS, LIVE } from './release';

const raw = import.meta.glob('../content/docs/*.md', { query: '?raw', import: 'default', eager: true });
const file = (name) => raw[`../content/docs/${name}.md`] ?? '';

// Which release part each doc depends on.
const DOC_FLAG = { setup: 'cli', spaces: 'registry', packs: 'cli', keys: 'keys', sharing: 'sharing', security: 'keys' };

export function docMarkdown(slug) {
  const status = LIVE[DOC_FLAG[slug]] ? '' : file('_status').trim();
  return file(slug)
    .replace('{{STATUS}}', status)
    .replace(/\n{3,}/g, '\n\n');
}

export const docHtml = (slug) => marked.parse(docMarkdown(slug), { gfm: true });
export const docBySlug = (slug) => DOCS.find((d) => d.slug === slug);
export { DOCS };
