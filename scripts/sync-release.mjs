// Pull the shipped Spaces 1.0 pieces into the site from the other builds:
//   core    ../logicpacks-spaces/install/setup.md (install bootstrap) + docs/setup.md (agent phrasebook) -> content/docs/setup.md
//           ../logicpacks-spaces/docs/{spaces,packs,keys,sharing,security}.md                       -> content/docs/
//           ../logicpacks-spaces/install/lp.sh, lp.ps1                                               -> public/
//   content ../spaces/export/spaces.json, outcomes-stats.json                                         -> content/, public/
// Missing sources are reported and left alone. After syncing, flip LIVE flags in
// src/release.js only for parts verified from the site's own URLs.
// The optional "macOS only: install the LogicPacks app" step (app.sh) is dropped from setup.md
// until app.sh is published and verified on this site.
// Usage: node scripts/sync-release.mjs [lpDir=..]
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const lp = process.argv[2] || '..';
const core = join(lp, 'logicpacks-spaces');
const pick = (...c) => c.find((f) => existsSync(f));
const copy = (from, to) => {
  if (!from) return console.log(`missing source for ${to}`);
  copyFileSync(from, to);
  console.log(`${from} -> ${to}`);
};

const boot = pick(join(core, 'install', 'setup.md'));
const phrase = pick(join(core, 'docs', 'setup.md'));
if (boot) {
  let md = readFileSync(boot, 'utf8');
  if (!existsSync('public/app.sh')) {
    md = md.replace(/\n## 3\. macOS only: install the LogicPacks app[\s\S]*?(?=\n## )/, '\n').replace(/\n## 4\. Check and report/, '\n## 3. Check and report');
  }
  if (phrase) md += `\n\n---\n\n${readFileSync(phrase, 'utf8').replace(/^# .*\n/, '# Agent phrasebook: what the user says, what you run\n')}`;
  md = md.replace(/\n## 1\. /, '\n{{STATUS}}\n\nSetting up the LogicPacks workspace app instead (the earlier product, with its own `lp` helper)? Use https://logicpacks.io/workspace-setup.md\n\n## 1. ');
  writeFileSync('content/docs/setup.md', md);
  console.log(`${boot}${phrase ? ` + ${phrase}` : ''} -> content/docs/setup.md`);
} else copy(phrase, 'content/docs/setup.md');
for (const d of ['spaces', 'packs', 'keys', 'sharing', 'security', 'mcp', 'ledgers']) copy(pick(join(core, 'docs', `${d}.md`)), `content/docs/${d}.md`);
// machines.md: drop the internal "For the website" brief.
const machines = pick(join(core, 'docs', 'machines.md'));
if (machines) {
  writeFileSync('content/docs/machines.md', readFileSync(machines, 'utf8').replace(/\n## For the website[\s\S]*?(?=\n## |$)/, '\n'));
  console.log(`${machines} -> content/docs/machines.md`);
}
for (const f of ['lp.sh', 'lp.ps1']) copy(pick(join(core, 'install', f)), `public/${f}`);
copy(pick(join(lp, 'spaces', 'export', 'spaces.json')), 'content/spaces.json');
// Verified-outcome stats from the harvester (only unique L2+ is shown on the site).
copy(pick(join(lp, 'spaces', 'export', 'outcomes-stats.json')), 'public/outcomes-stats.json');
