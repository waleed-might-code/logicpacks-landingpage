// Renders scripts/scene/converter-demo.html to the home page loop (public/shots/converter-demo.{mp4,webm,webp}).
// Runs on our global compute server, not on the Mac:
//   rsync -a scripts/scene/ public/fonts root@164.68.117.31:/root/lp-render/   (fonts/ next to the html)
//   ssh root@164.68.117.31 'cd /root/lp-render && PW=/root/dsm-verify/node_modules/playwright node render.mjs'
//   scp root@164.68.117.31:/root/lp-render/out/converter-demo.* public/shots/
// 30 fps, 2x device pixels (1920x1080), deterministic: each frame is window.render(t), no wall clock.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || 'playwright');
const here = path.dirname(new URL(import.meta.url).pathname);
const frames = path.join(here, 'frames');
const out = path.join(here, 'out');
rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });
mkdirSync(out, { recursive: true });

const FPS = 30;
const POSTER_T = 6.9; // the real converter page, scrolled to "Run it locally with your agent"
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 });
await page.goto(`file://${path.join(here, 'converter-demo.html')}`);
await page.evaluate(() => document.fonts.ready);
const duration = await page.evaluate(() => window.DURATION);
const n = Math.round(duration * FPS);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.render(t), i / FPS);
  await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, '0')}.png`) });
}
await page.evaluate((t) => window.render(t), POSTER_T);
await page.screenshot({ path: path.join(frames, 'poster.png') });
await browser.close();

const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const seq = ['-framerate', String(FPS), '-i', path.join(frames, 'f%04d.png')];
ff([...seq, '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '30', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(out, 'converter-demo.mp4')]);
ff([...seq, '-c:v', 'libvpx-vp9', '-crf', '42', '-b:v', '0', '-row-mt', '1', '-pix_fmt', 'yuv420p', '-an', path.join(out, 'converter-demo.webm')]);
ff(['-i', path.join(frames, 'poster.png'), '-c:v', 'libwebp', '-quality', '80', path.join(out, 'converter-demo.webp')]);
for (const f of ['converter-demo.mp4', 'converter-demo.webm', 'converter-demo.webp']) console.log(f, Math.round(statSync(path.join(out, f)).size / 1024), 'KB');
rmSync(frames, { recursive: true, force: true });
