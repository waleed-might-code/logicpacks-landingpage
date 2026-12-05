// Deploy track, lab 1: Start a Python machine. Concept video only: no commands, no hostnames, no product UI.
// One idea: build on a real machine, so what works there works when you deploy.
export default ({ C, sprite }) => {
  const kicker = 'Deploy 01 · Your machine';
  const row = (cls, top, t, sub) => `<div class="abs ${cls}" style="left:70px;top:${top}px;display:flex;gap:30px;align-items:center">${sprite('check', 7)}<span class="t40">${t} <span class="t34 muted">${sub}</span></span></div>`;
  return {
    title: 'Start a Python machine', kicker,
    // Real first run of LogicPacks Machines, recorded by the Machines agent from the live ssh front door (throwaway handle).
    clips: { firstrun: { src: 'recM/take-python.mp4', cuts: [[0, 24, 1]] } },
    figClips: [{ name: 'fig-first-run', clip: 'firstrun', after: 'try', alt: 'Screen recording of a real first run of LogicPacks Machines over ssh: a handle is picked, the terms are accepted, "Data and notebooks (Python, Jupyter, DuckDB)" and "No AI tool, a shell" are chosen, the machine my-python is ready in 13 seconds on the python image, and the shell prompt appears.', caption: 'A real first run: pick a handle, choose the Python option, and about 13 seconds later you are at a shell on a machine with Python ready.' }],
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['This track takes you from an empty machine to a live API you can watch.', 'Four short labs. It starts with a machine that is yours.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Build on a real machine.</div>
  <div class="h1 l1 amber" style="margin-top:18px">One that is yours.</div>
</div>
<div class="abs sv" style="left:150px;top:560px">${sprite('server', 16)}</div>
<div class="abs st" style="left:520px;top:600px;display:flex;gap:26px;align-items:center"><span class="chip c0">empty machine</span><span class="t40 amber c1">&gt;&gt;</span><span class="chip c2">live API</span><span class="t40 amber c3">&gt;&gt;</span><span class="chip c4">stats you can read</span></div>`,
        js: `
type('.l0',T[0]+0.1,0.9); pop('.sv',T[0]+0.6);
pop('.c0',T[0]+1.6); inn('.c1',T[0]+2.3,{y:0}); pop('.c2',T[0]+2.6); inn('.c3',T[0]+3.2,{y:0}); pop('.c4',T[0]+3.5);
type('.l1',T[1]+0.6,0.8); bump('.sv',T[1]+1.0);`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['It works on my laptop. That is the oldest excuse in software.', 'Every laptop is set up differently.', 'A different Python version, or one missing tool, and code that ran for you fails somewhere else.'],
        html: `
<div class="abs h3 rose hd" style="left:96px;top:160px">"it works on my laptop"</div>
<div class="frame f0" style="left:96px;top:290px;width:800px;height:540px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:60px;top:50px;letter-spacing:.14em">YOUR LAPTOP</div>
  <div class="abs" style="left:60px;top:120px">${sprite('code', 12)}</div>
  <div class="abs a0" style="left:60px;top:330px"><span class="chip">one Python version</span></div>
  <div class="abs a1" style="left:60px;top:420px"><span class="chip">your own tools</span></div>
  <div class="abs ok" style="right:60px;top:120px;display:flex;gap:20px;align-items:center">${sprite('check', 8)}<span class="t40 mint">runs</span></div>
</div>
<div class="frame f1" style="left:1024px;top:290px;width:800px;height:540px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:60px;top:50px;letter-spacing:.14em">SOMEWHERE ELSE</div>
  <div class="abs" style="left:60px;top:120px">${sprite('code', 12)}</div>
  <div class="abs b0" style="left:60px;top:330px"><span class="chip">another Python version</span></div>
  <div class="abs b1" style="left:60px;top:420px"><span class="chip">a tool is missing</span></div>
  <div class="abs no" style="right:60px;top:120px;display:flex;gap:20px;align-items:center">${sprite('cross', 8)}<span class="t40 rose">fails</span></div>
</div>`,
        js: `
type('.hd',T[0]+0.1,0.9); inn('.f0',T[1]+0.1,{y:0,x:-30}); pop('.a0',T[1]+0.8); pop('.a1',T[1]+1.2); pop('.ok',T[1]+1.6);
inn('.f1',T[2]+0.1,{y:0,x:30}); pop('.b0',T[2]+0.6); pop('.b1',T[2]+2.4); pop('.no',T[2]+4.6);`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['A Python machine has the basics ready.', 'Python, to run your code.', { text: 'pip, to install packages.', say: 'Pip, to install packages.' }, { text: 'And git, to track every change.', say: 'And git, to track every change.' }, 'It is yours to keep: your files and tools are still there next time.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">A PYTHON MACHINE (diagram)</div>
<div class="abs sv" style="left:140px;top:330px">${sprite('server', 22)}</div>
<div class="frame raised f" style="left:640px;top:240px;width:1184px;height:600px"><div class="stitch"></div>
  <div class="abs h3 amber hh" style="left:70px;top:56px">ready when it starts</div>
  ${row('r0', 160, 'Python', 'runs your code')}
  ${row('r1', 260, 'pip', 'installs packages')}
  ${row('r2', 360, 'git', 'tracks every change')}
  <div class="abs kp" style="left:70px;top:470px;display:flex;gap:30px;align-items:center">${sprite('folder', 7)}<span class="t40 mint">yours to keep <span class="t34 muted">files stay between sessions</span></span></div>
</div>`,
        js: `
pop('.sv',T[0]+0.1); inn('.f',T[0]+0.5,{y:0,x:30}); inn('.hh',T[0]+0.9,{y:0});
inn('.r0',T[1]+0.1,{y:0,x:-24}); inn('.r1',T[2]+0.1,{y:0,x:-24}); inn('.r2',T[3]+0.3,{y:0,x:-24});
inn('.kp',T[4]+0.4,{y:0,x:-24}); bump('.sv',T[4]+0.6);`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['You build on the same kind of system your app will run on.', 'So what works on your machine will work when you deploy.', 'No surprises on launch day.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">same setup, from first line to live</div>
<div class="frame g0" style="left:96px;top:330px;width:620px;height:440px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:60px">${sprite('server', 12)}</div>
  <div class="abs h3 amber" style="left:60px;top:250px">your machine</div>
  <div class="abs t34 muted" style="left:60px;top:326px">where you build</div>
</div>
<div class="frame g1" style="left:1204px;top:330px;width:620px;height:440px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:60px">${sprite('globe', 12)}</div>
  <div class="abs h3 mint" style="left:60px;top:250px">live</div>
  <div class="abs t34 muted" style="left:60px;top:326px">where it runs for others</div>
</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
  <path class="ar" d="M736 550 H1184" fill="none" stroke="${C.amber}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
</svg>
<div class="abs t30 amber sm" style="left:736px;width:448px;top:484px;text-align:center;white-space:nowrap">same Python, same tools</div>
<div class="abs wk" style="left:736px;width:448px;top:590px;display:flex;justify-content:center;gap:20px;align-items:center">${sprite('check', 7)}<span class="t34 mint">works there too</span></div>`,
        js: `
inn('.hd',0.1,{y:0}); inn('.g0',T[0]+0.2,{y:0,x:-30}); inn('.g1',T[0]+2.2,{y:0,x:30}); inn('.sm',T[0]+1.2,{y:0});
draw('.ar',T[1]+0.3,0.9); pop('.wk',T[1]+2.0);`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: one machine, the same setup every time.', 'In the lab, start your Python machine and check that its tools answer.', 'Next, you build a small API on it.'],
        html: `
<div class="abs" style="left:96px;top:170px">
  <div class="h2 e0">One machine.</div>
  <div class="h2 e1 amber" style="margin-top:14px">The same setup, every time.</div>
</div>
<div class="abs lab" style="left:96px;top:470px;width:1300px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40 lb0" style="margin-top:26px">Start your Python machine.</div>
  <div class="t40 lb1" style="margin-top:14px">Check that Python, pip and git answer.</div>
</div>
<div class="abs fin" style="right:130px;top:190px">${sprite('server', 20)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+1.2,{}); pop('.fin',T[0]+1.2);
inn('.lab',T[1],{}); hide('.lb1'); inn('.lb1',T[1]+2.4,{y:0,x:-20});`,
      },
    ],
  };
};
