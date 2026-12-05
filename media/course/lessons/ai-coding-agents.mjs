// Lesson 1: What is an AI coding agent?  One idea: a chat assistant answers, a coding agent acts (in a loop), you check.
// Recordings (real, 2026-12-05): rec/a-explain.mp4 and rec/b-worktree.mp4 = Claude Code 2.1.337 in a throwaway
// project (/tmp/notes-api), recorded with vhs. Tapes: media/course/tapes/.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 01 · What is an AI coding agent?';
  // Loop ring geometry.
  const cx = 960, cy = 520, rad = 270;
  const steps = ['READ', 'PLAN', 'EDIT', 'RUN', 'CHECK'];
  const pts = steps.map((_, i) => { const a = (-90 + i * 72) * Math.PI / 180; return [Math.round(cx + rad * Math.cos(a)), Math.round(cy + rad * Math.sin(a))]; });
  const arcs = pts.map((p, i) => { const n = pts[(i + 1) % 5]; return `<line class="arc a${i}" x1="${p[0]}" y1="${p[1]}" x2="${n[0]}" y2="${n[1]}" stroke="${C.amber}" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`; }).join('');
  const good = ['boilerplate', 'reading unfamiliar code', 'wiring up an API from its docs', 'writing tests'];
  const bad = ['knowing what you actually want', 'remembering last week\'s decisions', 'telling "it runs" from "it is right"'];
  return {
    slug: 'ai-coding-agents', title: 'What is an AI coding agent?', kicker, posterAt: 4.2,
    clips: {
      explain: { src: 'rec/a-explain.mp4', cuts: [[8.6, 13.4, 1], [13.4, 19.2, 1.1], [19.2, 25.4, 1]] },
      ask: { src: 'rec/b-worktree.mp4', cuts: [[14.6, 18.3, 1.2], [18.3, 22.9, 1.5], [22.9, 28.6, 1], [52.9, 58.9, 1]] },
    },
    figClips: [{ name: 'fig-real', clip: 'explain', after: 'try', alt: 'Screen recording of a real terminal session: Claude Code is asked to explain a small project without changing any files. It searches the folder, reads four files, then answers with what the project does and how to run it.', caption: 'A real session (Claude Code, waiting sped up): asked to explain a project, the agent reads the files itself, then answers.' }],
    scenes: [
      {
        id: 's1', label: '01 / 07',
        vo: ['A chat assistant answers. A coding agent acts.', 'In a chat app, you paste code in and copy answers out. You do the work in between.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0 muted">A chat assistant answers.</div>
  <div class="h1 l1 amber" style="margin-top:18px">A coding agent acts.</div>
</div>
<div class="abs dia" style="left:0;top:500px;width:1920px;height:380px">
  <div class="abs you" style="left:330px;top:60px">${sprite('person', 16)}<div class="t34 muted" style="margin-top:22px;text-align:center">you</div></div>
  <div class="abs bot" style="left:1340px;top:76px">${sprite('chat', 16)}<div class="t34 muted" style="margin-top:22px;text-align:center">chat app</div></div>
  <div class="abs ar1" style="left:560px;top:110px;width:720px;height:8px;background:${C.line}"></div>
  <div class="abs ar2" style="left:560px;top:230px;width:720px;height:8px;background:${C.line}"></div>
  <div class="abs lb1 t34" style="left:560px;top:52px;width:720px;text-align:center">paste code <span class="amber">&gt;&gt;</span></div>
  <div class="abs lb2 t34" style="left:560px;top:256px;width:720px;text-align:center"><span class="amber">&lt;&lt;</span> copy answer</div>
  <div class="abs pk1" style="left:560px;top:74px">${sprite('file', 8)}</div>
  <div class="abs pk2" style="left:1200px;top:194px">${sprite('file', 8)}</div>
</div>`,
        js: `
type('.l0',T[0]+0.05,1.1); type('.l1',T[0]+1.75,1.0);
inn('.you',T[1],{}); inn('.bot',T[1]+0.25,{});
inn('.ar1,.lb1',T[1]+0.9,{y:0}); pop('.pk1',T[1]+1.0); move('.pk1',T[1]+1.1,{x:640},0.9);
out('.pk1',T[1]+2.0);
inn('.ar2,.lb2',T[1]+2.3,{y:0}); pop('.pk2',T[1]+2.4); move('.pk2',T[1]+2.5,{x:-640},0.9);
out('.pk2',T[1]+3.4);
bump('.you',T[1]+4.0);`,
      },
      {
        id: 's2', label: '02 / 07',
        vo: ['A coding agent works inside your project folder.', 'You give it a task in plain words, and it does the work itself.', 'Claude Code, Codex, Cursor, Gemini CLI and others differ in price and style. The idea is the same.'],
        html: `
<div class="frame fold" style="left:96px;top:170px;width:820px;height:700px"><div class="stitch"></div>
  <div class="abs" style="left:56px;top:50px;display:flex;gap:24px;align-items:center">${sprite('folder', 7)}<span class="t40">notes-api/</span></div>
  ${['notes.js', 'server.js', 'notes.test.js', 'package.json', 'README.md'].map((f, i) => `<div class="abs fl f${i} t34" style="left:110px;top:${170 + i * 72}px;display:flex;gap:20px;align-items:center">${sprite('file', 4)}<span>${f}</span></div>`).join('')}
  <div class="abs agent" style="left:560px;top:420px">${sprite('bot', 16)}</div>
</div>
<div class="abs rt" style="left:990px;top:200px;width:840px">
  <div class="t34 muted task0">your task, in plain words</div>
  <div class="cmd task" style="margin-top:26px"><span class="tt">add a dark mode toggle</span></div>
  <div class="t34 muted names0" style="margin-top:150px">works with any of them</div>
  <div class="names" style="margin-top:26px;display:flex;flex-wrap:wrap;gap:18px">
    ${['Claude Code', 'Codex', 'Cursor', 'Gemini CLI', 'OpenCode', 'GitHub Copilot'].map((n) => `<span class="chip nm">${n}</span>`).join('')}
  </div>
</div>`,
        css: `.cmd.task::before{content:'> ';}`,
        js: `
inn('.fold',T[0],{}); inn('.fl',T[0]+0.5,{s:0.1,y:0,x:-20}); pop('.agent',T[0]+1.4);
inn('.task0',T[1],{y:0}); inn('.task',T[1]+0.2,{y:0}); type('.tt',T[1]+0.4,1.2);
[1,0,2].forEach((f,k)=>{color('.f'+f+' span',T[1]+2.2+k*0.5,'${C.amber}');});
bump('.agent',T[1]+2.2);
inn('.names0',T[2],{y:0}); pop('.nm',T[2]+0.2,{s:0.42});`,
      },
      {
        id: 's3', label: '03 / 07',
        vo: ['It works in a loop.', 'Read the files.', 'Make a plan.', 'Edit.', 'Run the app or the tests.', 'Look at the result.', 'Then fix, and repeat, until the job is done.'],
        gap: 0.22,
        html: `
<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">${arcs}</svg>
${steps.map((s, i) => `<div class="abs nd n${i}" style="left:${pts[i][0] - 130}px;top:${pts[i][1] - 44}px;width:260px;text-align:center"><span class="chip c${i}" style="font-size:40px;padding:22px 30px">${s}</span></div>`).join('')}
<div class="abs mid" style="left:${cx - 200}px;top:${cy - 70}px;width:400px;text-align:center"><div class="h3 loopw">the loop</div><div class="t34 mint donew" style="margin-top:14px">task done</div></div>
<div class="abs tok" style="left:${pts[0][0] - 48}px;top:${pts[0][1] - 170}px">${sprite('bot', 8)}</div>
<div class="abs sub t34 muted" style="left:96px;top:170px;width:520px">${['reads your files', 'plans the change', 'edits the code', 'runs it', 'checks the result'].map((t, i) => `<div class="sb s${i}" style="margin-top:14px"><span class="amber">${String(i + 1).padStart(2, '0')}</span> ${t}</div>`).join('')}</div>`,
        js: `
const P=${JSON.stringify(pts)};
inn('.mid .loopw',T[0],{}); hide('.donew');
for(let i=0;i<5;i++){ pop('.n'+i,T[i+1]); inn('.s'+i,T[i+1],{y:0,x:-16}); if(i<4) draw('.a'+i,T[i+1]+0.35,0.45); }
pop('.tok',T[1]);
for(let i=1;i<5;i++){ move('.tok',T[i+1]-0.05,{x:P[i][0]-P[0][0],y:P[i][1]-P[0][1]},0.4); bg('.c'+(i-1),T[i+1],'${C.raised}'); }
for(let i=0;i<5;i++){ bg('.c'+i,T[i+1]+0.02,'${C.amber}'); color('.c'+i,T[i+1]+0.02,'${C.bg}'); if(i<4){ bg('.c'+i,T[i+2],'${C.raised}'); color('.c'+i,T[i+2],'${C.text}'); } }
draw('.a4',T[6],0.45);
// "fix, and repeat": the token runs the ring again, faster.
const lap=[0,1,2,3,4,0]; let t=T[6]+0.2;
lap.forEach((n,k)=>{ move('.tok',t,{x:P[n][0]-P[0][0],y:P[n][1]-P[0][1]},0.32,'power1.inOut'); t+=0.36; });
bg('.c4',T[6]+0.3,'${C.raised}'); color('.c4',T[6]+0.3,'${C.text}');
tl.to(q('.donew'),{opacity:1,duration:0.3},t); bump('.mid',t);`,
      },
      {
        id: 's4', label: '04 / 07', tail: 2.6,
        vo: ['Here is a real one. We ask Claude Code to explain a small project, without changing any files.', 'It searches the folder and reads four files by itself.', 'Then it answers: what the project does, and how to run it.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · Claude Code in a terminal · waiting sped up</div>
<video id="s4-v" class="clip" muted playsinline src="assets/rec/explain.mp4" data-start="{{T0+0.6}}" data-duration="{{CLIP.explain}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's5', label: '05 / 07', min: 19.1,
        vo: ['Now a task that changes code: add a health check.', 'Before it edits a file, it stops and asks. A good agent asks before anything risky, so you stay in charge.', 'Then it runs the tests, and checks its own work.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · it asks before it edits</div>
<video id="s5-v" class="clip" muted playsinline src="assets/rec/ask.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.ask}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's6', label: '06 / 07',
        vo: ['Agents are good at boilerplate, reading unfamiliar code, wiring up an API from its docs, and writing tests.', 'They are bad at knowing what you actually want, remembering last week\'s decisions, and noticing when "it runs" is not the same as "it is right".'],
        html: `
<div class="frame g" style="left:96px;top:180px;width:840px;height:660px"><div class="stitch"></div>
  <div class="abs h3 mint" style="left:60px;top:54px">good at</div>
  ${good.map((t, i) => `<div class="abs gi g${i} t34" style="left:60px;top:${170 + i * 100}px;display:flex;gap:24px;align-items:center">${sprite('check', 5)}<span>${t}</span></div>`).join('')}
</div>
<div class="frame b" style="left:984px;top:180px;width:840px;height:660px"><div class="stitch"></div>
  <div class="abs h3 rose" style="left:60px;top:54px">bad at</div>
  ${bad.map((t, i) => `<div class="abs bi b${i} t34" style="left:60px;top:${170 + i * 100}px;display:flex;gap:24px;align-items:center">${sprite('cross', 5)}<span>${t}</span></div>`).join('')}
</div>`,
        js: `
inn('.g',T[0],{}); [1.4,2.8,4.6,7.0].forEach((o,i)=>inn('.g'+i,T[0]+o,{y:0,x:-20}));
inn('.b',T[1],{}); [1.1,3.0,5.5].forEach((o,i)=>inn('.b'+i,T[1]+o,{y:0,x:-20}));`,
      },
      {
        id: 's7', label: '07 / 07',
        vo: ['So: a chat assistant answers. A coding agent acts. And you check the work.', 'Try it. Install one agent, and ask it to explain a project without changing any files.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h2 e0 muted">Chat answers.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Agents act.</div>
  <div class="h2 e2" style="margin-top:14px">You check the work.</div>
</div>
<div class="abs try" style="left:96px;top:590px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span></div>
  <div class="cmd" style="margin-top:24px"><span class="tc">npx @google/gemini-cli</span></div>
  <div class="t30 muted" style="margin-top:26px">"Explain what this project does and how to run it. Do not change any files."</div>
</div>
<div class="abs fin" style="right:120px;top:250px">${sprite('bot', 22)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.0,{}); inn('.e2',T[0]+3.6,{}); pop('.fin',T[0]+3.6);
inn('.try',T[1],{}); type('.tc',T[1]+0.6,1.0);`,
      },
    ],
  };
};
