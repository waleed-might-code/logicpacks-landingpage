#!/usr/bin/env node
// Page checks for course media: screenshots at 1440 and 390, and LCP / CLS / transfer on a throttled phone.
//   node media/course/qa/pages.mjs <base url> <out dir> <path> [...]
import { chromium, devices } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const [base, out, ...paths] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const rows = [];
for (const p of paths) {
  const name = p.replace(/^\//, '').replace(/\//g, '_') || 'home';
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w === 390 ? 2 : 1 });
    const page = await ctx.newPage();
    await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(out, `${name}-${w}.png`), fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) console.log(`OVERFLOW ${p} @${w}: ${overflow}px`);
    await ctx.close();
  }
  // Phone, slow: Moto G-class CPU (4x slowdown), ~Fast 3G/slow 4G network.
  const ctx = await browser.newContext({ ...devices['Pixel 5'] });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let bytes = 0; const media = [];
  cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
  page.on('request', (r) => { if (/\.(mp4|webm)(\?|$)/.test(r.url())) media.push(r.url().split('/').pop()); });
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0; window.__lcpEl = '';
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__lcp = e.startTime; window.__lcpEl = (e.element?.tagName || '') + ' ' + (e.url || '').split('/').pop(); } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(base + p, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const m = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), el: window.__lcpEl, cls: +window.__cls.toFixed(4) }));
  rows.push({ path: p, ...m, kb: Math.round(bytes / 1024), videoRequestsBeforeTap: media.length });
  await ctx.close();
}
await browser.close();
console.table(rows);
fs.writeFileSync(path.join(out, 'perf.json'), JSON.stringify(rows, null, 2));
