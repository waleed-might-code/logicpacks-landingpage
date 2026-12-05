// OG images (1200x630) in the home hero style: dot-matrix waves, Fraunces title, the definition.
// Run: node scripts/og/make-og.mjs  (writes public/og/<name>.png). Fonts from public/fonts.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const font = (f) => `data:font/woff2;base64,${readFileSync(`public/fonts/${f}`).toString('base64')}`;
const CARDS = {
  home: ["Your agent can explain your code. It can't hand over the keys.", 'Keys it can use but never see, access you can revoke, guardrails every agent follows.'],
  packs: ['Packs.', 'Public packs with their level, the keys they need and real usage.'],
  learn: ['Give your agent capabilities, not just tools.', 'No sign-up. Packs, verified outcomes, your own machines.'],
  protocol: ['An open protocol for agent capabilities.', 'Pack Protocol 1.0 · Discover · Execute · Create · Share · Verify'],
  thesis: ['An answer is not an outcome.', 'Why agents need verified, reusable capabilities.'],
  spaces: ['Spaces any agent can use.', 'Public packs by category, free, no sign-up.'],
  docs: ['Docs, written for agents first.', 'Setup, packs, keys, sharing, MCP, machines.'],
  trust: ['Why trust it.', 'Verified by LogicPacks. Signed. Only what it declares.'],
  pricing: ['Free to access.', 'Your own machines: free. Optional rented GPUs: provider price.'],
};
const html = (title, sub) => `<!doctype html><html><head><style>
@font-face{font-family:F;src:url(${font('fraunces-opsz.woff2')})}@font-face{font-family:G;src:url(${font('geist.woff2')})}@font-face{font-family:M;src:url(${font('geist-mono.woff2')})}
*{margin:0}body{width:1200px;height:630px;background:#0f0f0e;color:#ececea;position:relative;overflow:hidden;font-family:G}
canvas{position:absolute;inset:0}.w{position:absolute;left:84px;right:84px;top:92px}
.k{font:500 17px M;letter-spacing:.18em;text-transform:uppercase;color:#a3a3a1}
h1{font:380 ${title.length > 40 ? 64 : 78}px/1.04 F;letter-spacing:-.02em;margin-top:34px;max-width:${title.length > 40 ? 20 : 15}ch}
p{font:400 26px/1.35 G;color:#a3a3a1;margin-top:26px;max-width:30ch}
.f{position:absolute;left:84px;bottom:56px;font:500 18px M;color:#6f6f6d;letter-spacing:.06em}
</style></head><body><canvas id=c width=1200 height=630></canvas><div class=w><div class=k>LogicPacks · deterministic sharing for agentic codebases</div><h1>${title}</h1><p>${sub}</p></div>
<div class=f>logicpacks.io · use logicpacks.io to …</div>
<script>const c=document.getElementById('c').getContext('2d');const W=[[.11,1.6,0,.34],[.08,2.3,1.7,.58],[.14,1.1,3.1,.8]];
for(let y=9;y<630;y+=18)for(let x=9;x<1200;x+=18){const u=x/1200;let g=0;for(const[a,k,p,yy]of W){const ly=(yy+a*Math.sin(u*6.283*k+p+2))*630;const d=Math.abs(y-ly)/29;g=Math.max(g,Math.exp(-d*d))}
const calm=Math.min(1,.15+.85*Math.min(1,Math.hypot((x-380)/520,(y-280)/260)));const al=(.05+.5*g)*calm;const r=.7+.9*g;c.fillStyle='rgba(236,236,234,'+al+')';c.fillRect(x-r,y-r,2*r,2*r)}</script></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, [t, s]] of Object.entries(CARDS)) {
  await p.setContent(html(t, s)); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `public/og/${name}.png` });
  console.log('og', name);
}
await b.close();
