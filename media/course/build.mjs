#!/usr/bin/env node
// Course video builder: one lesson spec -> Kokoro voiceover -> HyperFrames project -> render -> small web files.
//   node media/course/build.mjs <slug> [--no-render] [--only-encode] [--draft]
// Work files (TTS cache, HyperFrames projects, raw renders) live OUTSIDE the repo in $COURSE_WORK
// (default ../course-media-work). Outputs land in public/learn/media/<slug>/ and media/course/out/<slug>.json.
// See the Cherry note logicpacks-course-media.md.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { C, sprite, corners, addSprite } from './lib/theme.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const WORK = process.env.COURSE_WORK || path.resolve(REPO, '../course-media-work');
const PY = process.env.HYPERFRAMES_PYTHON || path.join(WORK, '.venv/bin/python');
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const flag = (f) => args.includes(f);
if (!slug) { console.error('usage: build.mjs <slug> [--no-render] [--only-encode] [--draft]'); process.exit(2); }

const VOICE = 'am_michael', SPEED = 1.0;
const LEAD = 0.45, GAP = 0.32, TAIL = 0.55; // seconds: before the first line, between lines, after the last
const W = 1920, H = 1080, FPS = 30;
const sh = (cmd, a, o = {}) => execFileSync(cmd, a, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, ...o }).toString();
const r2 = (n) => Math.round(n * 100) / 100;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const specMod = await import(pathToFileURL(path.join(HERE, 'lessons', `${slug}.mjs`)).href + `?t=${Date.now()}`);
const spec = specMod.default({ C, sprite, corners, esc, addSprite });
const proj = path.join(WORK, 'hf', slug);
const outDir = path.join(REPO, 'public/learn/media', spec.outDir || slug.replace('__', '/'));
fs.mkdirSync(path.join(proj, 'compositions'), { recursive: true });
fs.mkdirSync(path.join(proj, 'assets/rec'), { recursive: true });
fs.mkdirSync(path.join(WORK, 'tts'), { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(HERE, 'out'), { recursive: true });

// ---------- 1. voiceover (cached per line) ----------
// `say` overrides what Kokoro reads when the caption spelling is mispronounced (e.g. "MCP" -> "M C P").
const lines = [];
for (const sc of spec.scenes) for (const [i, l] of (sc.vo || []).entries()) {
  const o = typeof l === 'string' ? { text: l } : l;
  const say = o.say || o.text;
  const file = path.join(WORK, 'tts', createHash('sha1').update(`${VOICE}|${SPEED}|${say}`).digest('hex').slice(0, 16) + '.wav');
  lines.push({ scene: sc.id, i, text: o.text, say, file });
}
const jobs = path.join(proj, 'tts-jobs.json');
fs.writeFileSync(jobs, JSON.stringify({ voice: VOICE, speed: SPEED, items: lines.map((l) => ({ text: l.say, out: l.file })) }));
const durs = JSON.parse(sh(PY, [path.join(HERE, 'lib/tts.py'), jobs]).trim().split('\n').pop());
for (const l of lines) l.dur = durs[l.file];

// ---------- 2. timeline ----------
let at = 0;
for (const sc of spec.scenes) {
  let t = sc.lead ?? LEAD;
  sc.T = [];
  for (const l of lines.filter((x) => x.scene === sc.id)) {
    t = Math.max(t, sc.at?.[l.i] ?? 0); // `at`: earliest start per line, to sit a line on a moment of a recording
    l.local = t; sc.T.push(r2(t)); t += l.dur + (sc.gap ?? GAP);
  }
  sc.D = r2(Math.max(t - (sc.gap ?? GAP) + (sc.tail ?? TAIL), sc.min || 0));
  sc.start = r2(at);
  for (const l of lines.filter((x) => x.scene === sc.id)) { l.start = sc.start + l.local; l.end = l.start + l.dur; }
  at = r2(at + sc.D);
}
const TOTAL = r2(at);

// ---------- 3. narration track ----------
const vo = path.join(proj, 'assets/vo.wav');
{
  const inputs = lines.flatMap((l) => ['-i', l.file]);
  const f = lines.map((l, i) => `[${i}]aresample=48000,adelay=${Math.round(l.start * 1000)}:all=1[a${i}]`).join(';') +
    `;${lines.map((_, i) => `[a${i}]`).join('')}amix=inputs=${lines.length}:normalize=0,apad=whole_dur=${TOTAL},loudnorm=I=-16:TP=-1.5:LRA=11[m]`;
  sh('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', f, '-map', '[m]', '-ar', '48000', '-ac', '1', '-t', String(TOTAL), vo]);
}

// ---------- 4. captions (groups of a few words, timed inside each line by character count) ----------
function groupsOf(text) {
  const words = text.split(/\s+/); const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push(cur.join(' ')); cur = []; };
  for (const w of words) {
    cur.push(w);
    const len = cur.join(' ').length;
    if (/[.?!]$/.test(w) || (/[,;:]$/.test(w) && len > 22) || len > 34 || cur.length >= 7) flush();
  }
  flush();
  // Never leave a one-word orphan group.
  for (let i = out.length - 1; i > 0; i--) if (out[i].split(' ').length === 1 && (out[i - 1] + ' ' + out[i]).length < 46) { out[i - 1] += ' ' + out[i]; out.splice(i, 1); }
  return out;
}
const cues = [];
for (const l of lines) {
  const gs = groupsOf(l.text); const total = gs.reduce((n, g) => n + g.length, 0); let t = l.start;
  gs.forEach((g, k) => {
    const d = l.dur * (g.length / total);
    cues.push({ text: g, start: r2(Math.max(0.1, t)), end: r2(k === gs.length - 1 ? l.end + 0.15 : t + d) });
    t += d;
  });
}
for (let i = 0; i < cues.length - 1; i++) if (cues[i].end > cues[i + 1].start) cues[i].end = cues[i + 1].start;
const ts = (s) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = (s % 60).toFixed(3).padStart(6, '0'); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x}`; };
const vtt = 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n');
const transcript = spec.scenes.filter((s) => (s.vo || []).length).map((s) => lines.filter((l) => l.scene === s.id).map((l) => l.text).join(' '));

// ---------- 5. recordings: trim / speed up real captures into clips ----------
// spec.clips = { name: { src: 'rec/file.mp4' (under $WORK), cuts: [[from, to, speed], ...], crop?: 'w:h:x:y' } }
const clipDur = {};
const HOLD = 4; // every clip file ends with its last frame held this long, so a window never goes empty before its scene ends
for (const [name, c] of Object.entries(spec.clips || {})) {
  const out = path.join(proj, 'assets/rec', `${name}.mp4`);
  // A cut is [from, to, speed, src?]: cuts may come from different takes.
  const srcs = [...new Set(c.cuts.map((x) => x[3] || c.src))];
  const key = `hold${HOLD}` + JSON.stringify(c) + srcs.map((x) => fs.statSync(path.join(WORK, x)).mtimeMs).join(','); const stamp = out + '.key';
  const parts = c.cuts.map(([a, b, sp = 1, x], i) => `[${srcs.indexOf(x || c.src)}:v]trim=${a}:${b},setpts=(PTS-STARTPTS)/${sp}${c.crop ? `,crop=${c.crop}` : ''},fps=${FPS}[v${i}]`);
  if (!fs.existsSync(out) || !fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== key) {
    sh('ffmpeg', ['-v', 'error', '-y', ...srcs.flatMap((x) => ['-i', path.join(WORK, x)]), '-filter_complex', `${parts.join(';')};${c.cuts.map((_, i) => `[v${i}]`).join('')}concat=n=${c.cuts.length}:v=1,tpad=stop_mode=clone:stop_duration=${HOLD}[o]`, '-map', '[o]', '-c:v', 'libx264', '-crf', '14', '-g', '15', '-pix_fmt', 'yuv420p', '-an', out]);
    fs.writeFileSync(stamp, key);
  }
  clipDur[name] = r2(c.cuts.reduce((n, [a, b, sp = 1]) => n + (b - a) / sp, 0));
}

// ---------- 6. HyperFrames project ----------
for (const f of ['geist-mono.woff2', 'geist.woff2']) fs.cpSync(path.join(REPO, 'public/fonts', f), path.join(proj, 'assets/fonts', f), { recursive: true });
const pix = [path.join(REPO, 'public/fonts/pixelify-sans.woff2'), path.join(HERE, 'lib/pixelify-sans.woff2')].find((p) => fs.existsSync(p));
fs.cpSync(pix, path.join(proj, 'assets/fonts/pixelify-sans.woff2'));
for (const a of spec.assets || []) fs.cpSync(path.join(HERE, a), path.join(proj, 'assets', path.basename(a)));

const FONTS = `
@font-face{font-family:'Pixelify Sans';font-weight:400 700;src:url('assets/fonts/pixelify-sans.woff2') format('woff2');}
@font-face{font-family:'Geist Mono';font-weight:100 900;src:url('assets/fonts/geist-mono.woff2') format('woff2');}
@font-face{font-family:'Geist';font-weight:100 900;src:url('assets/fonts/geist.woff2') format('woff2');}`;
// Shared scene styles: the pixel/developer look. Sizes are for a 1920x1080 canvas delivered at 720p,
// so nothing meant to be read is under 30px.
const BASE = `${FONTS}
#root{position:absolute;inset:0;overflow:hidden;background:${C.bg};color:${C.text};font-family:'Geist Mono',monospace;}
#root *{box-sizing:border-box;margin:0;padding:0;}
.grid{position:absolute;inset:0;background:repeating-conic-gradient(rgb(255 255 255/.022) 0 25%,transparent 0 50%) 0 0/8px 8px;}
.kick{position:absolute;left:96px;top:70px;font:500 30px/1 'Geist Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:${C.muted};white-space:nowrap;}
.kick b{color:${C.amber};font-weight:500;}
.num{position:absolute;right:96px;top:70px;font:500 30px/1 'Geist Mono',monospace;letter-spacing:.1em;color:${C.faint};}
.px{font-family:'Pixelify Sans','Geist Mono',monospace;letter-spacing:.01em;}
.h1{font:600 104px/1.04 'Pixelify Sans',monospace;color:${C.text};}
.h2{font:600 72px/1.08 'Pixelify Sans',monospace;color:${C.text};}
.h3{font:600 52px/1.1 'Pixelify Sans',monospace;color:${C.text};}
.px,.h1,.h2,.h3{font-variant-ligatures:none;font-feature-settings:'liga' 0,'clig' 0;}
.mono{font-family:'Geist Mono',monospace;}
.t40{font-size:40px;line-height:1.3}.t34{font-size:34px;line-height:1.35}.t30{font-size:30px;line-height:1.35}
.amber{color:${C.amber}}.mint{color:${C.mint}}.sky{color:${C.sky}}.rose{color:${C.rose}}.muted{color:${C.muted}}.faint{color:${C.faint}}
.abs{position:absolute}
.frame{position:absolute;background:${C.surface};clip-path:${corners(8)};}
.frame.raised{background:${C.raised};}
.frame .stitch{position:absolute;inset:14px;border:3px dashed ${C.line};pointer-events:none;}
.chip{display:inline-block;padding:14px 24px;background:${C.raised};clip-path:${corners(4)};font:500 32px/1 'Geist Mono',monospace;color:${C.text};white-space:nowrap;}
.chip.on{background:${C.amber};color:${C.bg};}
.cmd{display:inline-block;padding:22px 34px;background:#07090b;clip-path:${corners(4)};font:500 38px/1.2 'Geist Mono',monospace;color:${C.text};white-space:nowrap;}
.cmd::before{content:'$ ';color:${C.amber};}
.caret{display:inline-block;width:.6em;height:1.05em;background:${C.amber};vertical-align:-.16em;margin-left:.1em;}
.win{position:absolute;background:#141413;clip-path:${corners(8)};}
.win .bar{position:absolute;left:0;right:0;top:0;height:64px;background:${C.raised};font:500 28px/64px 'Geist Mono',monospace;color:${C.muted};padding-left:36px;letter-spacing:.08em;}
.win .bar b{color:${C.mint};font-weight:500;}
.win video{position:absolute;left:0;top:64px;width:100%;height:calc(100% - 64px);object-fit:cover;object-position:left top;background:#141413;}
.tag{position:absolute;font:500 28px/1 'Geist Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:${C.bg};background:${C.mint};padding:10px 16px;}
svg text{font-family:'Geist Mono',monospace;}
${spec.css || ''}`;

// Helpers available inside a scene's `js`: T[i] = when voice line i starts (scene seconds), D = scene length.
const HELPERS = `
const q=(s)=>Array.from(R.querySelectorAll(s));
const inn=(s,t,o={})=>tl.fromTo(q(s),{opacity:0,y:o.y??28,x:o.x??0,scale:o.scale??1},{opacity:1,y:0,x:0,scale:1,duration:o.d??0.5,ease:o.ease??'power3.out',stagger:o.s??0},t);
const pop=(s,t,o={})=>tl.fromTo(q(s),{opacity:0,scale:0.6},{opacity:1,scale:1,duration:o.d??0.4,ease:'back.out(2)',stagger:o.s??0},t);
const out=(s,t,o={})=>tl.to(q(s),{opacity:0,y:o.y??0,duration:o.d??0.3,ease:'power2.in',stagger:o.s??0},t);
const dim=(s,t,v=0.28)=>tl.to(q(s),{opacity:v,duration:0.35,ease:'power2.out'},t);
const lit=(s,t)=>tl.to(q(s),{opacity:1,duration:0.3,ease:'power2.out'},t);
const type=(s,t,d=1)=>q(s).forEach((el)=>{const n=Math.max(1,(el.textContent||'').length);tl.fromTo(el,{clipPath:'inset(0 100% 0 0)',opacity:1},{clipPath:'inset(0 0% 0 0)',duration:d,ease:'steps('+n+')'},t);});
const draw=(s,t,d=0.7)=>q(s).forEach((el)=>{tl.fromTo(el,{strokeDashoffset:1,opacity:1},{strokeDashoffset:0,duration:d,ease:'power2.inOut'},t);});
const move=(s,t,to,d=0.8,ease='power2.inOut')=>tl.to(q(s),{...to,duration:d,ease},t);
const color=(s,t,c)=>tl.to(q(s),{color:c,duration:0.25},t);
const bg=(s,t,c)=>tl.to(q(s),{backgroundColor:c,duration:0.25},t);
const fill=(s,t,c)=>tl.to(q(s),{fill:c,duration:0.25},t);
const bump=(s,t)=>tl.fromTo(q(s),{scale:1},{scale:1.12,duration:0.16,ease:'power2.out',yoyo:true,repeat:1,immediateRender:false},t);
const hide=(s)=>tl.set(q(s),{opacity:0},0);
`;

const sceneFile = (sc) => `<template>
<style>${BASE}${sc.css || ''}</style>
<div id="root" data-composition-id="${sc.id}" data-width="${W}" data-height="${H}">
<div class="grid"></div>
${sc.bare ? '' : `<div class="kick"><b>[</b> ${esc(spec.kicker)} <b>]</b></div><div class="num">${esc(sc.label || '')}</div>`}
${sc.html}
</div>
<script>
(function(){
const R=document.querySelector('[data-composition-id="${sc.id}"]');
const tl=gsap.timeline({paused:true});
const T=${JSON.stringify(sc.T)},D=${sc.D},CLIP=${JSON.stringify(clipDur)};
${HELPERS}
${sc.js || ''}
tl.to({},{duration:0.01},D-0.01);
window.__timelines["${sc.id}"]=tl;
})();
</script>
</template>
`;
for (const sc of spec.scenes) {
  // {{T0}} / {{D}} / {{CLIP.name}} in html (used for a <video> clip's data-start / data-duration).
  sc.html = sc.html.replace(/\{\{T(\d+)([+-][\d.]+)?\}\}/g, (_, i, off) => r2(sc.T[+i] + (off ? parseFloat(off) : 0)))
    .replace(/\{\{D([+-][\d.]+)?\}\}/g, (_, off) => r2(sc.D + (off ? parseFloat(off) : 0)))
    .replace(/data-start="([\d.]+)" data-duration="\{\{CLIP\.(\w+)\}\}"/g, (_, st, n) => `data-start="${st}" data-duration="${r2(Math.min(clipDur[n] + HOLD, sc.D - parseFloat(st)))}"`)
    .replace(/\{\{CLIP\.(\w+)\}\}/g, (_, n) => clipDur[n]);
  fs.writeFileSync(path.join(proj, 'compositions', `${sc.id}.html`), sceneFile(sc));
}
const capFile = `<template>
<style>${FONTS}
#root{position:absolute;inset:0;pointer-events:none;}
.cap{position:absolute;left:0;right:0;bottom:84px;text-align:center;}
.cap span{display:inline-block;padding:14px 28px;background:rgb(7 9 11/.88);color:${C.text};font:500 44px/1.2 'Geist Mono',monospace;box-shadow:0 0 0 3px ${C.line};}
</style>
<div id="root" data-composition-id="captions" data-width="${W}" data-height="${H}">
${cues.map((c, i) => `<div id="cap-${i}" class="cap clip" data-start="${c.start}" data-duration="${r2(c.end - c.start)}" data-track-index="1"><span>${esc(c.text)}</span></div>`).join('\n')}
</div>
<script>window.__timelines["captions"]=gsap.timeline({paused:true});window.__timelines["captions"].to({},{duration:${TOTAL}},0);</script>
</template>
`;
fs.writeFileSync(path.join(proj, 'compositions/captions.html'), capFile);
const index = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${W}, height=${H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:${C.bg}}</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
${spec.scenes.map((sc, i) => `<div id="${sc.id}" data-composition-id="${sc.id}" data-composition-src="compositions/${sc.id}.html" data-start="${sc.start}" data-duration="${sc.D}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:${i + 1}"></div>`).join('\n')}
<div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${TOTAL}" data-track-index="2" data-track-kind="captions" data-width="${W}" data-height="${H}" style="z-index:50"></div>
<audio id="vo" class="clip" src="assets/vo.wav" data-start="0" data-duration="${TOTAL}" data-track-index="3" data-volume="1"></audio>
</div>
<script>
const tl = gsap.timeline({ paused: true });
tl.to({}, { duration: ${TOTAL} }, 0);
window.__timelines["main"] = tl;
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(proj, 'index.html'), index);
fs.writeFileSync(path.join(proj, 'hyperframes.json'), JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, authoringSkill: 'hyperframes' }, null, 2));
fs.writeFileSync(path.join(proj, 'meta.json'), JSON.stringify({ id: `lp-course-${slug}`, name: `lp-course-${slug}` }));
fs.writeFileSync(path.join(proj, 'timing.json'), JSON.stringify({ total: TOTAL, scenes: spec.scenes.map((s) => ({ id: s.id, start: s.start, D: s.D, T: s.T })), cues }, null, 2));
console.log(`[${slug}] ${TOTAL}s, ${spec.scenes.length} scenes, ${lines.length} lines, ${transcript.join(' ').split(/\s+/).length} words -> ${proj}`);
for (const s of spec.scenes) console.log(`  ${String(s.start).padStart(6)}  ${s.id.padEnd(10)} D=${s.D}  T=${s.T.join(',')}`);
if (flag('--no-render')) process.exit(0);

// ---------- 7. render (1080p master) ----------
const master = path.join(WORK, 'renders', `${slug}.mp4`);
fs.mkdirSync(path.dirname(master), { recursive: true });
if (!flag('--only-encode')) {
  // Parallel workers store every frame on disk (about 1.5 GB for a lesson); one worker streams frames into the
  // encoder instead. Use one worker when the disk is tight, and as the retry when a parallel render fails.
  const freeGb = Number(sh('df', ['-k', WORK]).trim().split('\n').pop().split(/\s+/)[3]) / 1048576;
  const run = (workers) => spawnSync('npx', ['hyperframes', 'render', proj, '-o', master, '--fps', String(FPS), '--quality', flag('--draft') ? 'draft' : 'looks', '--video-frame-format', 'png', '--skill', 'hyperframes', '--quiet', ...(workers ? ['--workers', String(workers)] : [])], { stdio: 'inherit', env: { ...process.env, HYPERFRAMES_PYTHON: PY } });
  let r = run(freeGb < 4 ? 1 : 0);
  if (r.status !== 0 && freeGb >= 4) { console.error('parallel render failed, retrying on one worker'); r = run(1); }
  if (r.status !== 0) { console.error('render failed'); process.exit(1); }
}

// ---------- 8. encode for the web: 720p WebM (VP9) + MP4 (H.264), poster, card ----------
const name = spec.file || 'lesson';
const o = (f) => path.join(outDir, f);
const size = (f) => fs.statSync(o(f)).size;
const webp = (src, at, w, h, q, out) => { const png = out + '.png'; sh('ffmpeg', ['-v', 'error', '-y', '-ss', String(at), '-i', src, '-frames:v', '1', '-vf', `scale=${w}:${h}:flags=lanczos`, png]); sh('cwebp', ['-quiet', '-q', String(q), png, '-o', out]); fs.rmSync(png); };
sh('ffmpeg', ['-v', 'error', '-y', '-i', master, '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '90', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', o(`${name}.mp4`)]);
sh('ffmpeg', ['-v', 'error', '-y', '-i', master, '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libvpx-vp9', '-crf', '38', '-b:v', '0', '-row-mt', '1', '-cpu-used', '2', '-g', '90', '-c:a', 'libopus', '-b:a', '40k', '-ac', '1', o(`${name}.webm`)]);
// Poster: the last frame of the first scene (its picture is complete and no caption is on screen).
const pAt = spec.posterAt ?? r2(spec.scenes[0].start + spec.scenes[0].D - 0.06);
webp(master, pAt, 1280, 720, 78, o(`${name === 'lesson' ? 'poster' : name + '-poster'}.webp`));
webp(master, pAt, 640, 360, 72, o(`${name === 'lesson' ? 'card' : name + '-card'}.webp`));
fs.writeFileSync(o(`${name}.vtt`), vtt);
// Inline looping clips cut from the same real recordings (silent, 960x540): spec.figClips = [{ name, clip, after, alt, caption }].
const figClips = [];
for (const fc of spec.figClips || []) {
  const src = path.join(proj, 'assets/rec', `${fc.clip}.mp4`);
  sh('ffmpeg', ['-v', 'error', '-y', '-t', String(clipDur[fc.clip] + 1.2), '-i', src, '-vf', 'scale=960:540:flags=lanczos', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-g', '60', '-movflags', '+faststart', o(`${fc.name}.mp4`)]);
  sh('ffmpeg', ['-v', 'error', '-y', '-t', String(clipDur[fc.clip] + 1.2), '-i', src, '-vf', 'scale=960:540:flags=lanczos', '-an', '-c:v', 'libvpx-vp9', '-crf', '42', '-b:v', '0', '-row-mt', '1', '-cpu-used', '2', '-g', '60', o(`${fc.name}.webm`)]);
  webp(src, fc.posterAt ?? clipDur[fc.clip] - 0.2, 960, 540, 75, o(`${fc.name}.webp`));
  figClips.push({ after: fc.after, kind: 'clip', mp4: `${fc.name}.mp4`, webm: `${fc.name}.webm`, poster: `${fc.name}.webp`, width: 960, height: 540, seconds: clipDur[fc.clip], alt: fc.alt, caption: fc.caption });
}
const meta = {
  slug: spec.slug || slug.replace('__', '/'), track: spec.track, file: name, title: spec.title, duration: TOTAL, width: 1280, height: 720, transcript,
  files: Object.fromEntries(fs.readdirSync(outDir).filter((f) => name === 'lesson' ? !f.endsWith('.svg') : f.startsWith(name)).map((f) => [f, size(f)])),
  figClips, recordings: Object.keys(spec.clips || {}), built: new Date().toISOString().slice(0, 10),
};
fs.writeFileSync(path.join(HERE, 'out', `${spec.outKey || slug}.json`), JSON.stringify(meta, null, 2) + '\n');
console.log(`[${slug}] mp4 ${(size(`${name}.mp4`) / 1e6).toFixed(2)} MB, webm ${(size(`${name}.webm`) / 1e6).toFixed(2)} MB`);
