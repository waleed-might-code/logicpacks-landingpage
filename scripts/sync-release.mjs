// Pull the shipped Spaces 1.0 pieces into the site once the other builds produce them:
//   core    ../logicpacks-spaces/docs/{setup,spaces,packs,keys,sharing,security}.md -> content/docs/
//           ../logicpacks-spaces/install/lp.sh, lp.ps1 (or the repo root)       -> public/
//   content ../spaces/export/spaces.json (or ../spaces/spaces.json)              -> content/spaces.json
// Missing sources are reported and left alone. After syncing, flip LIVE flags in
// src/release.js only for parts verified from the site's own URLs.
// Usage: node scripts/sync-release.mjs [lpDir=..]
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const lp = process.argv[2] || '..';
const core = join(lp, 'logicpacks-spaces');
const pick = (...c) => c.find((f) => existsSync(f));
const copy = (from, to) => {
  if (!from) return console.log(`missing source for ${to}`);
  copyFileSync(from, to);
  console.log(`${from} -> ${to}`);
};
for (const d of ['setup', 'spaces', 'packs', 'keys', 'sharing', 'security']) copy(pick(join(core, 'docs', `${d}.md`)), `content/docs/${d}.md`);
for (const f of ['lp.sh', 'lp.ps1']) copy(pick(join(core, 'install', f), join(core, 'scripts', f), join(core, f)), `public/${f}`);
copy(pick(join(lp, 'spaces', 'export', 'spaces.json'), join(lp, 'spaces', 'spaces.json')), 'content/spaces.json');
// Verified-outcome stats from the harvester (only outcomes_verified is shown on the site).
copy(pick(join(lp, 'spaces', 'export', 'outcomes-stats.json')), 'public/outcomes-stats.json');
