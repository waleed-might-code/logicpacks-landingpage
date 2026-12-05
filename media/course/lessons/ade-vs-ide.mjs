// Lesson 2: What is an ADE, and how is it different from an IDE?
// One idea: an IDE is where you type; an ADE is where you direct agents and review. The habit: one task, one agent,
// one isolated copy, one review. Recordings (real, 2026-12-05): rec/b-worktree.mp4 + rec/c-review.mp4 (git worktree,
// Claude Code 2.1.337 in /tmp/notes-agent, then git diff main). The IDE/ADE pictures are diagrams, not screenshots.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 02 · ADE vs IDE';
  const bar = (x, y, w, c, cls = '') => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:14px;background:${c}"></div>`;
  const code = (x, y, cls) => [320, 460, 380, 520, 260, 420].map((w, i) => bar(x + (i % 3 === 1 ? 40 : 0), y + i * 44, w, i === 4 ? C.amber : C.line, `${cls} ${cls}${i}`)).join('');
  const branches = [['agent/login', 470], ['agent/dark-mode', 610], ['agent/tests', 750]];
  return {
    slug: 'ade-vs-ide', title: 'What is an ADE, and how is it different from an IDE?', kicker, posterAt: 7.5,
    clips: {
      wt: { src: 'rec/b-worktree.mp4', cuts: [[0.3, 8.2, 1.6], [14.6, 18.3, 2], [18.3, 22.9, 2], [22.9, 26.6, 1], [53.0, 57.6, 1], [0.8, 11.2, 1.3, 'rec/c-review.mp4']] },
    },
    figClips: [{ name: 'fig-worktree', clip: 'wt', after: 'try', alt: 'Screen recording of a real terminal session: git worktree add creates a separate copy on a new branch, Claude Code adds one endpoint there and asks before editing, then git diff main shows the single added line for review.', caption: 'A real session (waiting sped up): a worktree for the agent, one small task, then the diff against main to review.' }],
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: ['An IDE is where you write code.', { text: 'An ADE is where you hand tasks to agents, and review what they did.', say: 'An A D E is where you hand tasks to agents, and review what they did.' }],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0 muted">IDE: you type.</div>
  <div class="h1 l1 amber" style="margin-top:18px">ADE: you direct.</div>
</div>
<div class="abs a" style="left:200px;top:560px;display:flex;align-items:flex-end;gap:40px">${sprite('person', 16)}<div style="padding-bottom:30px">${sprite('code', 12)}</div></div>
<div class="abs b" style="left:1000px;top:560px;display:flex;align-items:flex-end;gap:36px">${sprite('person', 16)}<div class="t40 amber" style="padding-bottom:70px">&gt;&gt;</div>${[0, 1, 2].map((i) => `<div class="bt bt${i}">${sprite('bot', 11)}</div>`).join('')}</div>`,
        js: `
type('.l0',T[0]+0.1,0.9); inn('.a',T[0]+0.5,{});
type('.l1',T[1]+0.1,0.9); inn('.b',T[1]+0.6,{}); pop('.bt',T[1]+1.2,{s:0.25});`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: ['An integrated development environment, like VS Code, JetBrains or Xcode, puts an editor, a terminal, a debugger and git in one window.', 'It assumes a person types every line.'],
        html: `
<div class="frame w" style="left:96px;top:160px;width:1260px;height:720px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:50px;top:40px;letter-spacing:.12em">IDE · ONE WINDOW <span class="faint">(diagram)</span></div>
  <div class="abs pane p0" style="left:50px;top:100px;width:760px;height:380px;background:${C.raised}"><div class="t30 amber" style="padding:22px 28px">EDITOR</div>${code(30, 100, 'cl')}<div class="abs car caret" style="left:30px;top:98px;width:14px;height:22px;margin:0"></div></div>
  <div class="abs pane p1" style="left:50px;top:500px;width:760px;height:170px;background:${C.raised}"><div class="t30 amber" style="padding:22px 28px">TERMINAL</div><div class="abs t30 muted" style="left:28px;top:84px"><span class="amber">$</span> npm test</div></div>
  <div class="abs pane p2" style="left:830px;top:100px;width:380px;height:275px;background:${C.raised}"><div class="t30 amber" style="padding:22px 28px">DEBUGGER</div>${bar(28, 110, 220, C.line)}${bar(28, 154, 300, C.rose)}${bar(28, 198, 180, C.line)}</div>
  <div class="abs pane p3" style="left:830px;top:395px;width:380px;height:275px;background:${C.raised}"><div class="t30 amber" style="padding:22px 28px">GIT</div>${bar(28, 110, 260, C.mint)}${bar(28, 154, 200, C.rose)}${bar(28, 198, 240, C.mint)}</div>
</div>
<div class="abs who" style="left:1470px;top:330px;text-align:center">${sprite('person', 22)}<div class="t34" style="margin-top:28px;width:300px;margin-left:-40px">a person types<br/>every line</div></div>`,
        js: `
inn('.w',0.1,{});
tl.set(q('.pane'),{opacity:0.22},0); [5.7,6.4,8.0,8.6].forEach((o,i)=>{lit('.p'+i,T[0]+o); bump('.p'+i,T[0]+o);});
hide('.cl');
inn('.who',T[1],{});
for(let i=0;i<6;i++){ tl.fromTo(q('.cl'+i),{opacity:1,clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:0.3,ease:'steps(8)'},T[1]+0.2+i*0.32); tl.set(q('.car'),{y:(i+1)*44},T[1]+0.5+i*0.32); }`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['An agentic development environment assumes agents do most of the typing.', 'The centre of the screen is the task list and the changes, the diffs, not the file you are editing.'],
        html: `
<div class="frame w" style="left:96px;top:160px;width:1728px;height:720px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:50px;top:40px;letter-spacing:.12em">ADE · TASKS AND CHANGES <span class="faint">(diagram)</span></div>
  <div class="abs" style="left:50px;top:100px;width:760px;height:570px;background:${C.raised}"><div class="t30 amber" style="padding:22px 28px">TASKS</div>
    ${['add login form', 'dark mode toggle', 'tests for /notes'].map((t, i) => `<div class="abs tk tk${i}" style="left:28px;top:${96 + i * 150}px;width:704px;height:126px;background:${C.surface};display:flex;align-items:center;gap:26px;padding:0 26px">${sprite('bot', 6)}<div><div class="t34">${t}</div><div class="t30 st st${i} muted" style="margin-top:6px">working…</div></div></div>`).join('')}
  </div>
  <div class="abs ch" style="left:830px;top:100px;width:848px;height:570px;background:${C.raised}"><div class="t30 amber" style="padding:22px 28px">CHANGES</div>
    <div class="abs t30 muted" style="left:28px;top:92px">src/theme.js</div>
    ${[['+', 520, C.mint], ['+', 400, C.mint], ['-', 460, C.rose], ['+', 600, C.mint], [' ', 380, C.line], ['-', 300, C.rose], ['+', 440, C.mint]].map(([s, w, c], i) => `<div class="abs df df${i}" style="left:28px;top:${150 + i * 50}px;display:flex;align-items:center;gap:18px"><span class="t34" style="width:24px;color:${c}">${s}</span><span style="display:block;width:${w}px;height:16px;background:${c}"></span></div>`).join('')}
    <div class="abs rv" style="left:28px;top:506px;display:flex;gap:18px"><span class="chip on">approve</span><span class="chip">ask for fixes</span><span class="chip">discard</span></div>
  </div>
</div>`,
        js: `
inn('.w',0.1,{}); hide('.ch');
inn('.tk',T[0]+0.8,{s:0.5,y:0,x:-24});
inn('.ch',T[1]+0.2,{y:0}); inn('.df',T[1]+3.0,{s:0.12,y:0,x:-16}); pop('.rv .chip',T[1]+4.6,{s:0.18});
color('.st0',T[1]+1.4,'${C.mint}'); tl.set(q('.st0'),{textContent:'ready to review'},T[1]+1.4);`,
      },
      {
        id: 's4', label: '04 / 06',
        vo: ['Run several agents at once, each on its own copy of the code: a git branch or a worktree. That way they do not collide.', 'Then review each change before it lands. Approve it, ask for fixes, or throw it away.'],
        html: `
<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">
  <line class="main" x1="160" y1="300" x2="1760" y2="300" stroke="${C.text}" stroke-width="8" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
  ${branches.map(([, y], i) => `<polyline class="br br${i}" points="420,300 420,${y} 1240,${y}" stroke="${C.amber}" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>`).join('')}
  <polyline class="mg" points="1240,470 1500,470 1500,300" stroke="${C.mint}" stroke-width="8" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
  <polyline class="fx" points="1240,610 1300,610 1300,680 900,680 900,610" stroke="${C.amber}" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/>
</svg>
<div class="abs t34 mlab" style="left:160px;top:230px">main <span class="muted">· your copy</span></div>
${branches.map(([n, y], i) => `<div class="abs t30 bl bl${i} amber" style="left:450px;top:${y - 52}px">${n}</div><div class="abs ag ag${i}" style="left:760px;top:${y - 106}px">${sprite('bot', 6)}</div>`).join('')}
<div class="abs o0" style="left:1540px;top:440px;display:flex;gap:18px;align-items:center">${sprite('check', 6)}<span class="t34 mint">approve</span></div>
<div class="abs o1" style="left:1340px;top:590px"><span class="t34 amber">ask for fixes</span></div>
<div class="abs o2" style="left:1280px;top:722px;display:flex;gap:18px;align-items:center">${sprite('cross', 6)}<span class="t34 rose">throw it away</span></div>`,
        js: `
draw('.main',0.15,0.7); inn('.mlab',0.3,{y:0});
[0,1,2].forEach((i)=>{ draw('.br'+i,T[0]+1.0+i*0.5,0.9); inn('.bl'+i,T[0]+1.2+i*0.5,{y:0}); pop('.ag'+i,T[0]+1.4+i*0.5); move('.ag'+i,T[0]+3.2+i*0.3,{x:400},3.2,'none'); });
inn('.o0',T[1]+3.4,{y:0}); draw('.mg',T[1]+3.4,0.6);
inn('.o1',T[1]+4.1,{y:0}); draw('.fx',T[1]+4.1,0.6); move('.ag1',T[1]+4.3,{x:120},0.7);
inn('.o2',T[1]+5.4,{y:0}); dim('.br2,.bl2,.ag2',T[1]+5.6,0.22);`,
      },
      {
        id: 's5', label: '05 / 06', at: [0, 6.3, 12.6, 17.9], min: 26.7,
        vo: ['Here it is with plain git. One command gives the agent its own copy, on a new branch.', 'The agent does one small task there. It shows the edit, and asks first.', 'We approve, and it runs the tests.', 'Then you read the diff against main, and decide: keep it, or throw it away.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · git worktree + Claude Code · waiting sped up</div>
<video id="s5-v" class="clip" muted playsinline src="assets/rec/wt.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.wt}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's6', label: '06 / 06',
        vo: [{ text: 'LogicPacks is not an ADE or an IDE. It works with whichever one you use.', say: 'LogicPacks is not an A D E or an I D E. It works with whichever one you use.' }, 'The label matters less than the habit. One task. One agent. One isolated copy. One review.', 'Try it: give an agent its own worktree and one small task, then review the diff.'],
        html: `
<div class="abs fit" style="left:96px;top:230px;width:1500px">
  <div class="h2">Not an IDE. Not an ADE.</div>
  <div class="t40 muted" style="margin-top:28px">LogicPacks works with whichever one you use.</div>
  <div style="margin-top:56px;display:flex;gap:22px;align-items:center">${sprite('box', 9)}<span class="t40 amber" style="margin:0 10px">+</span>${['your editor', 'your terminal', 'your agent'].map((t) => `<span class="chip fc">${t}</span>`).join('')}</div>
</div>
<div class="abs habit" style="left:96px;top:200px">
  <div class="t34 muted"><span class="amber">[</span> THE HABIT <span class="amber">]</span></div>
  ${['One task.', 'One agent.', 'One isolated copy.', 'One review.'].map((t, i) => `<div class="h2 hb hb${i}${i === 3 ? ' amber' : ''}" style="margin-top:${i ? 10 : 34}px">${t}</div>`).join('')}
</div>
<div class="abs try" style="left:96px;top:690px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span></div>
  <div class="cmd" style="margin-top:22px;font-size:34px"><span class="tc">git worktree add ../myapp-agent -b agent/first-task</span></div>
</div>
<div class="abs fin" style="right:130px;top:300px">${sprite('bot', 22)}</div>`,
        js: `
inn('.fit',T[0]+0.2,{}); pop('.fc',T[0]+3.6,{s:0.3}); out('.fit',T[1]-0.1); hide('.habit'); tl.to(q('.habit'),{opacity:1,duration:0.3},T[1]+0.25);
[2.2,3.1,4.2,5.9].forEach((o,i)=>inn('.hb'+i,T[1]+o,{y:20})); pop('.fin',T[1]+2.2);
inn('.try',T[2],{}); type('.tc',T[2]+0.5,1.6);`,
      },
    ],
  };
};
