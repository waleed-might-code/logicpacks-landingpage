// SHA-256 of the one-line installers, shown on /start and served next to them (/install.sh.sha256, /install.ps1.sha256).
// Runs first in `npm run build`, so the page always shows the checksum of the file being served.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const sums = {};
for (const f of ['install.sh', 'install.ps1']) {
  const body = readFileSync(`public/${f}`);
  sums[f] = { sha256: createHash('sha256').update(body).digest('hex'), lines: body.toString('utf8').split('\n').length - 1 };
  writeFileSync(`public/${f}.sha256`, `${sums[f].sha256}  ${f}\n`);
}
for (const [a, b] of [['install.sh', 'lp.sh'], ['install.ps1', 'lp.ps1'], ['install.ps1', 'start.ps1']])
  if (readFileSync(`public/${a}`, 'utf8') !== readFileSync(`public/${b}`, 'utf8')) throw new Error(`public/${b} differs from public/${a}: they must be the same file`);
writeFileSync('src/installSums.json', `${JSON.stringify(sums, null, 2)}\n`);
console.log(`install sums: ${Object.entries(sums).map(([f, s]) => `${f} ${s.sha256.slice(0, 12)}`).join(', ')}`);
