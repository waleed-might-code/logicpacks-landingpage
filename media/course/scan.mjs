#!/usr/bin/env node
// Privacy scan for recordings before they are published: OCR one frame per second (macOS Vision) and flag
// anything that looks like an email, an IP address, a token/key, a home path or a personal name.
//   node media/course/scan.mjs <video-or-image> [...]     exit 1 when something is flagged
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = process.env.COURSE_WORK || path.resolve(HERE, '../../../course-media-work');
const bin = path.join(WORK, 'ocr');
if (!fs.existsSync(bin)) execFileSync('swiftc', ['-O', path.join(HERE, 'lib/ocr.swift'), '-o', bin], { stdio: 'inherit' });
const RULES = [
  ['email', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ['ipv4', /\b(?!127\.0\.0\.1\b)(?:\d{1,3}\.){3}\d{1,3}\b/],
  ['token', /\b(sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{10,}|gho_[A-Za-z0-9]{10,}|github_pat_\w{10,}|AKIA[0-9A-Z]{12,}|xox[bap]-[A-Za-z0-9-]{10,}|eyJ[A-Za-z0-9_-]{15,}|lp_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{20,})/],
  ['long-secret', /\b[A-Za-z0-9+/_-]{40,}\b/],
  ['home-path', /\/Users\/[a-z]/i],
  ['personal', /\b(waleed|hico|majboor|ajmal)\b/i],
];
// Things that are fine to show (documented in the Cherry note): placeholders and our own public names.
const ALLOW = [/@friend\b/, /@google\/gemini-cli/, /@latest\b/, /waleedsworld\/ai-seo-tool/, /git@github\.com/];
let bad = 0;
for (const f of process.argv.slice(2)) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lpscan-'));
  if (/\.(png|jpe?g|webp)$/i.test(f)) fs.copyFileSync(f, path.join(tmp, path.basename(f)));
  else execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'fps=1', path.join(tmp, 'f%04d.png')]);
  const frames = fs.readdirSync(tmp).map((x) => path.join(tmp, x));
  const seen = new Set(); let lines = 0;
  for (let i = 0; i < frames.length; i += 40) {
    const out = execFileSync(bin, frames.slice(i, i + 40), { maxBuffer: 1 << 28 }).toString();
    for (const row of out.split('\n')) {
      const [frame, text] = row.split('\t'); if (!text) continue; lines++;
      for (const [name, re] of RULES) { const m = text.match(re); if (m && !ALLOW.some((a) => a.test(text)) && !seen.has(name + m[0])) { seen.add(name + m[0]); bad++; console.log(`FLAG ${name.padEnd(11)} ${path.basename(f)} ${frame}: ${text}`); } }
    }
  }
  console.log(`${path.basename(f)}: ${frames.length} frames, ${lines} text lines, ${seen.size} flags`);
  fs.rmSync(tmp, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
