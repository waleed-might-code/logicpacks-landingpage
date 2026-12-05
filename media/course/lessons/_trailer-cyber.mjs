// Track 2 (cyber) trailer, 20-30 s. Output: public/learn/media/_tracks/cyber/trailer.*
// Concept only: no commands, no hostnames, no product UI.
export default ({ C, sprite }) => {
  const mods = [['01', 'Your machine & recon', 'server', 'Linux, networks, web traffic'], ['02', 'Attack the lab', 'lock', 'web bugs, passwords, known flaws'], ['03', 'Report, fix, automate', 'scroll', 'the report, the patch, an agent with a scope']];
  return {
    slug: 'cyber', track: 'cyber', outDir: '_tracks/cyber', outKey: '_trailer-cyber', file: 'trailer',
    title: 'Cybersecurity hands-on: track trailer', kicker: 'Course track · Cybersecurity hands-on',
    scenes: [
      {
        id: 't1', label: '',
        vo: ['You learn security by doing it, on a machine you own.'],
        html: `
<div class="abs" style="left:96px;top:220px;width:1300px">
  <div class="h1 a0">Cybersecurity,</div>
  <div class="h1 a1 amber" style="margin-top:14px">hands-on.</div>
  <div class="t40 muted a2" style="margin-top:44px">Ten labs on a machine you own.</div>
</div>
<div class="abs b" style="right:170px;top:260px">${sprite('lock', 30)}</div>`,
        js: `type('.a0',0.3,0.7); type('.a1',1.0,0.6); pop('.b',1.2); inn('.a2',2.4,{});`,
      },
      {
        id: 't2', label: '',
        vo: ['Ten labs: find what is there, break the practice targets, then report and fix what you found.'],
        html: mods.map(([n, t, s, d], i) => `
<div class="frame m m${i}" style="left:${96 + i * 584}px;top:220px;width:560px;height:610px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:50px;top:46px;letter-spacing:.14em">MODULE ${n}</div>
  <div class="abs" style="left:50px;top:120px">${sprite(s, 14)}</div>
  <div class="abs h3" style="left:50px;top:350px;width:470px">${t}</div>
  <div class="abs t30 muted" style="left:50px;top:486px;width:460px">${d}</div>
</div>`).join(''),
        js: `tl.set(q('.m'),{opacity:0.25},0); inn('.m',0.1,{s:0.12}); [0.9,2.4,4.6].forEach((o,i)=>{ tl.to(q('.m'+i),{opacity:1,duration:0.3},T[0]+o); bump('.m'+i,T[0]+o); });`,
      },
      {
        id: 't3', label: '',
        vo: ['The targets are built to be attacked, and they stay inside the lab.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:190px">practice only on what you are allowed to test</div>
<div class="frame raised f" style="left:96px;top:320px;width:1728px;height:480px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:60px;top:50px;letter-spacing:.14em">THE LAB (diagram)</div>
  <div class="abs" style="left:120px;top:150px">${sprite('server', 14)}</div>
  <div class="abs t34 amber" style="left:100px;top:370px">your machine</div>
  <div class="abs t40 amber ar" style="left:470px;top:220px">&gt;&gt;&gt;</div>
  <div class="abs tg" style="left:720px;top:150px;display:flex;gap:70px">${sprite('globe', 14)}${sprite('globe', 14)}</div>
  <div class="abs t34 mint tl2" style="left:720px;top:370px">practice targets, built to be attacked</div>
  <div class="abs lk" style="right:90px;top:150px">${sprite('lock', 14)}</div>
</div>`,
        js: `inn('.hd',0.1,{y:0}); inn('.f',0.3,{y:16}); inn('.ar',T[0]+0.6,{y:0,x:-20}); pop('.tg',T[0]+0.9); inn('.tl2',T[0]+1.2,{y:0}); pop('.lk',T[0]+2.8);`,
      },
      {
        id: 't4', label: '', tail: 1.6,
        vo: ['Find it. Report it. Fix it. Start with lab one.'],
        html: `
<div class="abs" style="left:96px;top:240px">
  <div class="h1 c0">Find it.</div>
  <div class="h1 c1" style="margin-top:10px">Report it.</div>
  <div class="h1 c2 amber" style="margin-top:10px">Fix it.</div>
  <div class="t40 muted c3" style="margin-top:50px">Start with lab one.</div>
</div>
<div class="abs b" style="right:150px;top:280px">${sprite('bot', 26)}</div>`,
        js: `inn('.c0',T[0],{}); inn('.c1',T[0]+0.8,{}); inn('.c2',T[0]+1.7,{}); pop('.b',T[0]+1.7); inn('.c3',T[0]+2.7,{});`,
      },
    ],
  };
};
