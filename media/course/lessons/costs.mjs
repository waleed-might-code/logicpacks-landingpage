// Lesson 12: Costs: free tiers, student options, staying within budget.
// One idea: you can learn and build a lot for free; the money goes to model use and paid APIs, so watch those two.
// Recording (real, 2026-12-05): rec/e-ollama.mp4 = `ollama run llama3.2:3b` on this Mac (the lesson's command is
// `ollama run llama3.2`; the bare tag was not installed here and would have downloaded 2 GB, so the take uses the
// installed 3b tag, which is the same model). Tape: media/course/tapes/e-ollama.tape.
// The GPU row is in the lesson only while GPU_GRANTS_LIVE is true in src/release.js (true on 2026-12-05).
export default ({ C, sprite }) => {
  const kicker = 'Lesson 12 · Costs';
  const free = [
    ['LogicPacks', 'free, no account for public packs,', 'the URL swap or local mocks'],
    ['agents', 'Gemini CLI free tier, Copilot free plan,', 'OpenCode is open source'],
    ['local models', 'Ollama runs open models', 'on your own computer'],
    ['hosting', 'Vercel, Netlify and Cloudflare Pages', 'have free plans'],
    ['GPUs', 'apply for a GPU grant,', 'or bring your own provider account'],
  ];
  const budget = ['build on mocks', 'set a monthly spending limit', 'share per-person, rate-limited keys', 'smaller model for simple or bulk tasks', 'free tiers change: check pricing'];
  return {
    slug: 'costs', title: 'Costs: free tiers, student options, staying within budget', kicker,
    clips: {
      ollama: { src: 'rec/e-ollama.mp4', cuts: [[0.5, 3.2, 0.8], [3.2, 7.3, 1.6], [7.3, 16.0, 1.15], [16.0, 19.0, 3]] },
    },
    figClips: [{ name: 'fig-ollama', clip: 'ollama', after: 'try', alt: 'Screen recording of a real terminal session: ollama run starts the open model llama3.2 on this computer, a one-sentence question is typed, and the model answers locally.', caption: 'A real session: Ollama runs an open model on your own computer and answers a question, with no API bill.' }],
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: ['You can learn and build a lot for free.', 'The money goes to two things: model use, and paid APIs. Watch those two.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Learning: mostly free.</div>
  <div class="h1 l1 amber" style="margin-top:18px">Watch two costs.</div>
</div>
<div class="abs c0" style="left:240px;top:560px;display:flex;align-items:center;gap:40px">${sprite('coin', 20)}<span class="h3">model use</span></div>
<div class="abs c1" style="left:1040px;top:560px;display:flex;align-items:center;gap:40px">${sprite('coin', 20)}<span class="h3">paid APIs</span></div>`,
        js: `
type('.l0',T[0]+0.1,1.0);
type('.l1',T[1]+0.1,0.9); pop('.c0',T[1]+1.9); pop('.c1',T[1]+3.1); bump('.c0',T[1]+4.6); bump('.c1',T[1]+4.8);`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: [{ text: 'Free to start. LogicPacks is free, and needs no account for public packs, the URL swap or local mocks.', say: 'Free to start. LogicPacks is free, and needs no account for public packs, the U R L swap or local mocks.' },
          { text: 'Agents: Gemini CLI has a free tier with a Google account, GitHub Copilot has a free plan, and OpenCode is open source.', say: 'Agents: Gemini C L I has a free tier with a Google account, GitHub Copilot has a free plan, and OpenCode is open source.' },
          'Local models: tools like Ollama run open models on your own computer.',
          'Hosting: Vercel, Netlify and Cloudflare Pages have free plans.',
          { text: 'And GPUs are free to start: apply for a GPU grant, or bring your own provider account.', say: 'And G P Us are free to start: apply for a G P U grant, or bring your own provider account.' }],
        html: `
<div class="abs h3 mint hd" style="left:96px;top:160px">free to start</div>
${free.map(([k, a, b], i) => `<div class="abs rw rw${i}" style="left:96px;top:${250 + i * 128}px;display:flex;gap:36px;align-items:center"><span class="chip on" style="width:330px;text-align:center">${k}</span><span class="t34"><span class="ra${i}">${a}</span><br/><span class="muted rb${i}">${b}</span></span></div>`).join('')}`,
        js: `
inn('.hd',T[0],{y:0});
[1.3,0.05,0.05,0.05,0.2].forEach((o,i)=>inn('.rw'+i,T[i]+o,{y:0,x:-24}));
[5.6,6.6,2.6,2.6,3.6].forEach((o,i)=>{ hide('.rb'+i); tl.to(q('.rb'+i),{opacity:1,duration:0.3},T[i]+o); });`,
      },
      {
        id: 's3', label: '03 / 06', at: [0, 6.2], min: 15.2,
        vo: [{ text: 'Here is a local model, for real. One command starts llama3.2 with Ollama.', say: 'Here is a local model, for real. One command starts llama three point two with Ollama.' }, 'We ask a question, and the answer comes from this computer. No API bill.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · Ollama running an open model on this computer</div>
<video id="s3-v" class="clip" muted playsinline src="assets/rec/ollama.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.ollama}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's4', label: '04 / 06',
        vo: ['Students: the GitHub Student Developer Pack gives verified students free access to GitHub Copilot, and offers from other developer tools.', 'Check the current list there.'],
        html: `
<div class="frame f" style="left:96px;top:190px;width:1728px;height:620px"><div class="stitch"></div>
  <div class="abs sc" style="left:90px;top:120px">${sprite('scroll', 22)}</div>
  <div class="abs" style="left:520px;top:90px;width:1150px">
    <div class="t34 muted"><span class="amber">[</span> STUDENTS <span class="amber">]</span></div>
    <div class="h2 st0" style="margin-top:22px">GitHub Student Developer Pack</div>
    <div class="t40 st1" style="margin-top:36px;display:flex;gap:24px;align-items:center">${sprite('check', 6)}<span>free GitHub Copilot for verified students</span></div>
    <div class="t40 st2" style="margin-top:22px;display:flex;gap:24px;align-items:center">${sprite('check', 6)}<span>offers from other developer tools</span></div>
    <div class="chip st3" style="margin-top:44px;font-size:36px;padding:18px 26px">education.github.com/pack</div>
  </div>
</div>`,
        js: `
inn('.f',0.1,{}); inn('.st0',T[0]+0.6,{y:0}); inn('.st1',T[0]+3.2,{y:0,x:-20}); inn('.st2',T[0]+6.0,{y:0,x:-20});
pop('.st3',T[1]+0.1);`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: ['To stay within budget:', 'Build on mocks, so experiments cost nothing.', 'Set a monthly spending limit in every provider\'s dashboard.', 'Share per-person, rate-limited keys instead of your main key.', 'Use a smaller, cheaper model for simple or bulk tasks.', 'And free tiers change, so check the pricing page before you rely on one.'],
        gap: 0.26,
        html: `
<div class="frame f" style="left:96px;top:170px;width:980px;height:700px"><div class="stitch"></div>
  <div class="abs h3 amber" style="left:60px;top:54px">stay within budget</div>
  ${budget.map((t, i) => `<div class="abs bi bi${i} t34" style="left:60px;top:${170 + i * 100}px;display:flex;gap:24px;align-items:center">${sprite('check', 5)}<span>${t}</span></div>`).join('')}
</div>
<div class="abs mt" style="left:1150px;top:230px;width:680px">
  <div class="t30 muted" style="letter-spacing:.12em">THIS MONTH <span class="faint">(diagram)</span></div>
  <div style="position:relative;margin-top:40px;width:640px;height:72px;background:${C.raised}">
    <div class="fill" style="position:absolute;left:0;top:0;height:72px;width:440px;background:${C.amber};transform-origin:left center"></div>
    <div style="position:absolute;left:440px;top:-22px;width:8px;height:116px;background:${C.rose}"></div>
  </div>
  <div class="t34 rose lim" style="margin-top:46px;margin-left:270px">your limit</div>
  <div class="t34 muted sp" style="margin-top:64px">spend stops here,<br/>not at a surprise bill</div>
</div>`,
        js: `
inn('.f',T[0],{}); inn('.mt',T[0]+0.4,{});
hide('.lim'); hide('.sp');
for(let i=0;i<5;i++) inn('.bi'+i,T[i+1]+0.05,{y:0,x:-24});
tl.fromTo(q('.fill'),{scaleX:0.08},{scaleX:0.5,duration:T[2]-T[0]-0.6,ease:'none'},T[0]+0.6);
tl.to(q('.lim'),{opacity:1,duration:0.3},T[2]+0.8);
tl.to(q('.fill'),{scaleX:1,duration:2.2,ease:'power1.out'},T[2]+1.0);
tl.to(q('.sp'),{opacity:1,duration:0.3},T[2]+3.0);`,
      },
      {
        id: 's6', label: '06 / 06',
        vo: ['So: learning is mostly free. Watch model use and paid APIs.', 'Try it. Run a small model on your own computer, then set a spending limit today, before you need it.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h2 e0">Learning is mostly free.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Watch model use and paid APIs.</div>
</div>
<div class="abs try" style="left:96px;top:540px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span></div>
  <div class="cmd" style="margin-top:24px"><span class="tc">ollama run llama3.2</span></div>
  <div class="t30 muted" style="margin-top:26px">Then set a spending limit in your provider dashboards.</div>
</div>
<div class="abs fin" style="right:120px;top:330px">${sprite('bot', 22)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.2,{}); pop('.fin',T[0]+2.2);
inn('.try',T[1],{}); type('.tc',T[1]+0.6,0.9);`,
      },
    ],
  };
};
