// Track 1 trailer (20-30 s) for the top of /learn. Output: public/learn/media/_tracks/agents/trailer.*
// The recording is the same real session as lesson 1 (rec/a-explain.mp4).
export default ({ C, sprite }) => {
  const mods = [['01', 'Agents & tools', 'bot', 'agents, ADEs, skills, MCP'], ['02', 'Packs & sharing', 'box', 'packs, keys, mocks, contributors'], ['03', 'Build & ship', 'rocket', 'remix, go live, review, costs']];
  return {
    slug: 'agents', track: 'agents', outDir: '_tracks/agents', outKey: '_trailer-agents', file: 'trailer',
    title: 'Learn to build with AI agents: course trailer', kicker: 'Free course · Learn to build with AI agents',
    clips: { real: { src: 'rec/a-explain.mp4', cuts: [[13.4, 19.2, 4], [19.2, 22, 1]] } },
    scenes: [
      {
        id: 't1', label: '',
        vo: ['AI agents can build real things, if you know how to work with them.'],
        html: `
<div class="abs" style="left:96px;top:220px;width:1300px">
  <div class="h1 a0">Learn to build</div>
  <div class="h1 a1 amber" style="margin-top:14px">with AI agents.</div>
  <div class="t40 muted a2" style="margin-top:44px">A free course in fourteen short lessons.</div>
</div>
<div class="abs b" style="right:150px;top:250px">${sprite('bot', 30)}</div>`,
        js: `type('.a0',0.3,0.7); type('.a1',1.0,0.8); pop('.b',1.2); inn('.a2',2.6,{});`,
      },
      {
        id: 't2', label: '',
        vo: ['Fourteen short lessons: agents and tools, packs and sharing, build and ship.'],
        html: mods.map(([n, t, s, d], i) => `
<div class="frame m m${i}" style="left:${96 + i * 584}px;top:230px;width:560px;height:560px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:50px;top:46px;letter-spacing:.14em">MODULE ${n}</div>
  <div class="abs" style="left:50px;top:120px">${sprite(s, 14)}</div>
  <div class="abs h3" style="left:50px;top:350px">${t}</div>
  <div class="abs t30 muted" style="left:50px;top:430px;width:460px">${d}</div>
</div>`).join(''),
        js: `tl.set(q('.m'),{opacity:0.25},0); inn('.m',0.1,{s:0.12}); [1.6,3.0,4.3].forEach((o,i)=>{ tl.to(q('.m'+i),{opacity:1,duration:0.3},T[0]+o); bump('.m'+i,T[0]+o); });`,
      },
      {
        id: 't3', label: '',
        vo: ['Short videos, real sessions, and a step you can try today.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · from lesson 1</div>
<video id="t3-v" class="clip" muted playsinline src="assets/rec/real.mp4" data-start="0.2" data-duration="{{CLIP.real}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.02,{y:16,d:0.3});`,
      },
      {
        id: 't4', label: '', tail: 1.6,
        vo: ['Free, no account needed, about five minutes each. Start with lesson one.'],
        html: `
<div class="abs" style="left:96px;top:240px">
  <div class="h2 c0">Free. No account.</div>
  <div class="h2 c1" style="margin-top:14px">Five minutes a lesson.</div>
  <div class="cmd c2" style="margin-top:70px;font-size:46px"><span class="u">logicpacks.io/learn</span></div>
</div>
<div class="abs b" style="right:150px;top:280px">${sprite('bot', 26)}</div>`,
        css: `.cmd.c2::before{content:'> ';}`,
        js: `inn('.c0',T[0],{}); inn('.c1',T[0]+1.6,{}); pop('.b',T[0]+1.6); inn('.c2',T[0]+3.3,{}); type('.u',T[0]+3.5,0.9);`,
      },
    ],
  };
};
