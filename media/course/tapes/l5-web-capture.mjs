// Real browser capture of our own public page (Playwright recordVideo, slow scroll).
import { chromium } from '/Users/hico/Desktop/waleed_codes/lp/lp-landing-media/node_modules/@playwright/test/index.mjs';
import fs from 'node:fs';
const [url, out, secs = '14'] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: './webvid', size: { width: 1280, height: 720 } }, colorScheme: 'dark' });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
const h = await p.evaluate(() => document.documentElement.scrollHeight);
const max = Math.min(h - 720, 2600), steps = Math.round(Number(secs) * 30);
for (let i = 0; i <= steps; i++) { await p.evaluate((y) => window.scrollTo(0, y), Math.round(max * (i / steps))); await p.waitForTimeout(33); }
await p.waitForTimeout(1500);
await p.screenshot({ path: out.replace(/\.\w+$/, '-end.png') });
const v = p.video();
await ctx.close(); await b.close();
fs.renameSync(await v.path(), out);
console.log('height', h);
