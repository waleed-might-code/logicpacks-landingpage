// Track 3 (deploy) trailer, 20-30 s. Output: public/learn/media/_tracks/deploy/trailer.*
// Concept only: no commands, no hostnames, no product UI.
export default ({ C, sprite }) => {
  const steps = [['01', 'a machine', 'server'], ['02', 'a small API', 'code'], ['03', 'a deploy', 'rocket'], ['04', 'the stats', 'scroll']];
  return {
    slug: 'deploy', track: 'deploy', outDir: '_tracks/deploy', outKey: '_trailer-deploy', file: 'trailer',
    title: 'Build and deploy with your machine: track trailer', kicker: 'Course track · Build & deploy',
    scenes: [
      {
        id: 't1', label: '',
        vo: ['Building something is half of it. The other half is putting it live.'],
        html: `
<div class="abs" style="left:96px;top:220px;width:1300px">
  <div class="h1 a0">Build it.</div>
  <div class="h1 a1 amber" style="margin-top:14px">Put it live.</div>
  <div class="t40 muted a2" style="margin-top:44px">From a Python machine to a live API you can watch.</div>
</div>
<div class="abs b" style="right:190px;top:240px">${sprite('rocket', 30)}</div>`,
        js: `type('.a0',0.3,0.5); type('.a1',2.4,0.6); pop('.b',2.4); inn('.a2',3.2,{});`,
      },
      {
        id: 't2', label: '',
        vo: ['Four short labs: a machine, a small API, a deploy, and the stats.'],
        html: steps.map(([n, t, s], i) => `
<div class="frame m m${i}" style="left:${96 + i * 438}px;top:290px;width:414px;height:460px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:44px;top:44px;letter-spacing:.14em">LAB ${n}</div>
  <div class="abs" style="left:44px;top:116px">${sprite(s, 12)}</div>
  <div class="abs h3" style="left:44px;top:330px">${t}</div>
</div>`).join(''),
        js: `tl.set(q('.m'),{opacity:0.25},0); inn('.m',0.1,{s:0.1}); [1.3,2.2,3.4,4.5].forEach((o,i)=>{ tl.to(q('.m'+i),{opacity:1,duration:0.3},T[0]+o); bump('.m'+i,T[0]+o); });`,
      },
      {
        id: 't3', label: '',
        vo: ['You finish with a public URL, and your keys set on the app, never in the code.'],
        html: `
<div class="abs gl" style="left:160px;top:300px">${sprite('globe', 26)}</div>
<div class="abs" style="left:760px;top:300px">
  <div class="h2 u0">A public URL.</div>
  <div class="k0" style="margin-top:60px;display:flex;gap:30px;align-items:center">${sprite('check', 8)}<span class="t40 mint">keys set on the app</span></div>
  <div class="k1" style="margin-top:30px;display:flex;gap:30px;align-items:center">${sprite('cross', 8)}<span class="t40 rose">keys in the code</span></div>
</div>`,
        js: `pop('.gl',0.2); inn('.u0',T[0]+0.8,{}); inn('.k0',T[0]+2.2,{y:0,x:-24}); inn('.k1',T[0]+3.8,{y:0,x:-24});`,
      },
      {
        id: 't4', label: '', tail: 1.6,
        vo: ['Then you read the numbers, and fix what they show. Start with lab one.'],
        html: `
<div class="abs" style="left:96px;top:240px">
  <div class="h2 c0">Build. Deploy. Watch.</div>
  <div class="h2 c1 amber" style="margin-top:14px">Then fix what the numbers show.</div>
  <div class="t40 muted c3" style="margin-top:60px">Start with lab one.</div>
</div>
<div class="abs b" style="right:150px;top:420px">${sprite('bot', 24)}</div>`,
        js: `inn('.c0',T[0],{}); inn('.c1',T[0]+1.4,{}); pop('.b',T[0]+1.4); inn('.c3',T[0]+3.6,{});`,
      },
    ],
  };
};
