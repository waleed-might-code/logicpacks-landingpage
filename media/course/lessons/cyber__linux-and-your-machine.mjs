// Cyber 01: Linux and your own machine. Concept video (no commands, no hostnames, no recordings).
// One idea: security tools live on Linux; learn the folder tree on a machine that keeps your work.
import { kit } from './_cyber-kit.mjs';
export default (ctx) => {
  const { C, sprite } = ctx;
  const K = kit(ctx);
  const xs = [96, 532, 968, 1404];
  const dirs = [['home', 'your own files'], ['etc', 'settings'], ['var', 'logs and data'], ['tmp', 'scratch space']];
  return {
    title: 'Linux and your own machine', kicker: 'Cyber 01 · Linux',
    // Real first run of LogicPacks Machines, recorded by the Machines agent from the live ssh front door (throwaway handle).
    clips: { firstrun: { src: 'recM/take-cyber-lab1.mp4', cuts: [[0, 22.8, 1]] } },
    figClips: [{ name: 'fig-first-run', clip: 'firstrun', after: 'try', alt: 'Screen recording of a real first run of LogicPacks Machines over ssh: a handle is picked, the terms are accepted, "Learn (the cybersecurity course machine)" and "No AI tool, a shell" are chosen, the machine learn-cyber is ready in 13 seconds, and the shell prompt shows a lab folder.', caption: 'A real first run over plain ssh, with no command: pick a handle, choose the cybersecurity course machine, and you land at a shell with your lab folder. The command in this lesson makes the same machine without the menu.' }],
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: ['Every security tool runs on Linux.', 'So the first skill is finding your way around it, on a machine that is yours.'],
        html: `${K.title('Security tools live on Linux.', 'Learn it on your own machine.')}
<div class="abs k" style="left:150px;top:570px">${sprite('server', 16)}</div>
<div class="abs n0" style="left:470px;top:600px"><span class="chip">scanners</span></div>
<div class="abs n0" style="left:740px;top:600px"><span class="chip">proxies</span></div>
<div class="abs n0" style="left:990px;top:600px"><span class="chip">password tools</span></div>
<div class="abs n0" style="left:470px;top:690px"><span class="chip">frameworks</span></div>
<div class="abs n0" style="left:780px;top:690px"><span class="chip">your notes</span></div>`,
        js: `type('.l0',T[0]+0.1,0.9); pop('.k',T[0]+0.9); inn('.n0',T[0]+1.2,{y:0,x:-16,s:0.18}); type('.l1',T[1]+0.6,0.9);`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: ['Linux keeps everything in one tree of folders.', 'It starts at the root.', 'Your own files live in your home folder.', { text: 'Settings live in etc, logs in var, and scratch files in tmp.', say: 'Settings live in et-see, logs in var, and scratch files in temp.' }],
        html: `${K.label('ONE TREE OF FOLDERS (diagram)')}
<div class="abs rt" style="left:810px;top:240px;width:300px;text-align:center"><span class="chip on" style="font-size:44px;padding:18px 40px">/</span><div class="t30 muted" style="margin-top:14px">the root</div></div>
${K.lines(xs.map((x, i) => [`a${i}`, `M960 372 V420 H${x + 190} V472`, C.faint]))}
${dirs.map(([d, s], i) => K.node(`f${i}`, xs[i], 480, 380, 310, 'folder', 10, d, s, { color: i === 0 ? 'amber' : '' })).join('')}`,
        js: `
inn('.dl',0.1,{y:0}); hide('.rt'); pop('.rt',T[0]+0.8);
[0,1,2,3].forEach((i)=>{ draw('.a'+i,T[0]+1.6+i*0.25,0.5); inn('.f'+i,T[0]+1.9+i*0.25,{y:16}); });
dim('.f0',T[1],0.3); dim('.f1',T[1],0.3); dim('.f2',T[1],0.3); dim('.f3',T[1],0.3); bump('.rt',T[1]+0.6);
lit('.f0',T[2]+1.2); lit('.f1',T[3]+0.9); lit('.f2',T[3]+2.0); lit('.f3',T[3]+3.4);`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['You work in a terminal.', 'You type a short command, and the machine answers in text.', 'Three questions get you started: where am I, what is here, and who am I?'],
        html: `${K.head('the terminal is a conversation')}
${K.node('f1', 196, 280, 440, 380, 'person', 14, 'you')}
${K.node('f2', 1284, 280, 440, 380, 'server', 12, 'your machine', '', { raised: true, color: 'amber', st: 52 })}
${K.lines([['a1', 'M650 410 H1270', C.amber], ['a2', 'M1270 540 H650', C.mint]])}
${K.note('c1', 650, 352, 620, 'a short command')}
${K.note('c2', 650, 562, 620, 'an answer, in text', 'mint')}
<div class="abs" style="left:196px;top:740px;display:flex;gap:34px"><span class="chip q0">where am I?</span><span class="chip q1">what is here?</span><span class="chip q2">who am I?</span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.f1',T[0]+0.2,{y:0,x:-30}); inn('.f2',T[0]+0.5,{y:0,x:30});
draw('.a1',T[1]+0.3,0.7); inn('.c1',T[1]+0.4,{y:0}); draw('.a2',T[1]+2.0,0.7); inn('.c2',T[1]+2.1,{y:0});
pop('.q0',T[2]+2.0); pop('.q1',T[2]+3.0); pop('.q2',T[2]+4.2);`,
      },
      {
        id: 's4', label: '04 / 06',
        vo: ['Every file has an owner, and rules for who may read it, change it, or run it.', 'One user, called root, can do anything.', 'Use it only when you must.'],
        html: `${K.head('who may touch a file')}
${K.panel('p', 96, 280, 1728, 560, `
  <div class="abs" style="left:120px;top:120px">${sprite('file', 18)}</div>
  <div class="abs t34 muted" style="left:120px;top:340px;width:180px;text-align:center">a file</div>
  ${K.row('r0', 470, 70, 'person', 'it has an owner', '', 6)}
  <div class="abs r1" style="left:470px;top:210px;display:flex;gap:26px;align-items:center"><span class="chip c0">read</span><span class="chip c1">change</span><span class="chip c2">run</span></div>
  ${K.row('r2', 470, 350, 'lock', 'root can do anything', 'use it only when you must', 7)}`)}`,
        js: `
inn('.hd',0.1,{y:0}); inn('.p',0.2,{y:20}); inn('.r0',T[0]+0.8,{y:0,x:-24});
hide('.c0'); hide('.c1'); hide('.c2'); pop('.c0',T[0]+3.0); pop('.c1',T[0]+3.8); pop('.c2',T[0]+4.6);
inn('.r2',T[1]+0.3,{y:0,x:-24});`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: ['A throwaway sandbox forgets everything when it closes.', 'A machine you own remembers.', 'Your notes, wordlists and reports build up as you learn.'],
        html: `${K.head('why your own machine')}
${K.panel('g0', 96, 300, 830, 500, `
  <div class="abs h3 muted" style="left:70px;top:60px">a throwaway sandbox</div>
  ${K.row('x0', 70, 190, 'cross', 'closes, and forgets')}
  ${K.row('x1', 70, 310, 'cross', 'you start from zero', 'every single time')}`)}
${K.panel('g1', 994, 300, 830, 500, `
  <div class="abs h3 amber" style="left:70px;top:60px">a machine you own</div>
  ${K.row('y0', 70, 190, 'check', 'it remembers')}
  ${K.row('y1', 70, 290, 'check', 'notes and wordlists stay')}
  ${K.row('y2', 70, 390, 'check', 'reports build up')}`, true)}`,
        js: `
inn('.hd',0.1,{y:0}); inn('.g0',T[0]+0.1,{}); inn('.x0',T[0]+1.4,{y:0,x:-20}); inn('.x1',T[0]+2.4,{y:0,x:-20});
inn('.g1',T[1],{}); inn('.y0',T[1]+0.8,{y:0,x:-20}); dim('.g0',T[1]+0.4,0.45);
inn('.y1',T[2]+0.3,{y:0,x:-20}); inn('.y2',T[2]+1.8,{y:0,x:-20});`,
      },
      {
        id: 's6', label: '06 / 06', tail: 1.6,
        vo: ['So: know the tree, and keep your notes.', 'In the lab, you start your machine, look around, and leave a note that is still there next time.'],
        html: K.end('Know the tree.', 'Keep your notes.', ['Start your machine.', 'Find your way around Linux.', 'Leave a note that is still there next time.'], 'folder', 18),
        js: K.endJs,
      },
    ],
  };
};
