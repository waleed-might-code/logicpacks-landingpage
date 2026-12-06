// Lesson 9: Mocks and demo data: building without paid API keys.
// One idea: a stateful mock answers like the real API and remembers, so anyone can build before a paid key is shared.
// Recording (real, 2026-12-05): recB/l7-mocks.mp4 = vhs in a throwaway dir and HOME, logicpacks 1.0.21:
//   `uvx logicpacks@latest add github.com/waleedsworld/ai-seo-tool --clone`, `cd ai-seo-tool && head -14 LOGICPACKS.md`
//   (the lesson says `cat`; head keeps the key table on one screen), `./lp-mock.sh &`, `source .env.lp`, then a POST and
//   a GET on the mock's /generic/customers (output trimmed with cut / grep name so no demo e-mail or phone is shown).
//   The mock was stopped and the clone deleted afterwards. Tape: media/course/tapes/l7-mocks.tape.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 09 · Mocks';
  const win = (id, bar, clip) => `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;${bar}</div>
<video id="${id}" class="clip" muted playsinline src="assets/rec/${clip}.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.${clip}}}" data-track-index="1"></video></div>`;
  const why = [['rocket', 7, 'start in minutes', 'no waiting for access'], ['coin', 8, 'nobody burns your credits', 'while experimenting'], ['check', 7, 'tests run the same every time', 'offline']];
  return {
    slug: 'mocks', title: 'Mocks and demo data: building without paid API keys', kicker,
    clips: {
      mockadd: { src: 'recB/l7-mocks.mp4', cuts: [[0.5, 4.8, 1.6], [4.8, 10.1, 6], [10.1, 14.4, 1], [22.6, 28.25, 2.2], [28.25, 33.6, 1]] },
      mockrun: { src: 'recB/l7-mocks.mp4', cuts: [[33.95, 36.3, 1.3], [36.3, 39.5, 1.2], [43.0, 50.5, 2.6], [50.5, 54.2, 1.2]] },
      // the window is wider than 16:9 and shows the top of a take; the list ends at the bottom, so the last part is cut from the bottom rows
      mockrun2: { src: 'recB/l7-mocks.mp4', crop: '1280:602:0:118', cuts: [[54.2, 60.65, 2.6], [60.65, 65.0, 1.3]] },
      mockfig: { src: 'recB/l7-mocks.mp4', cuts: [[33.95, 36.3, 1.3], [36.3, 39.5, 1.2], [43.0, 50.5, 2.6], [50.5, 54.2, 1.2], [54.2, 60.65, 2.6], [60.65, 65.0, 1.3]] },
    },
    figClips: [{ name: 'fig-mock', clip: 'mockfig', after: 'try', alt: 'Screen recording of a real terminal session: the local LogicPacks mock starts, a POST creates a customer named Test Customer, and a GET then lists the customers with Test Customer at the end.', caption: 'A real session: the local mock starts, a customer is created, and the next request lists it. The mock remembers.' }],
    scenes: [
      {
        id: 's1', label: '01 / 07',
        vo: ['A mock is a fake version of an API, that answers like the real one.', 'With mocks, anyone can run and change an app before a single paid key is shared.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">A mock answers like the real API.</div>
  <div class="h1 l1 amber" style="margin-top:18px">No paid key needed.</div>
</div>
<div class="abs c0" style="left:220px;top:580px">${sprite('code', 14)}</div>
<div class="abs h2 muted ar" style="left:560px;top:610px">→</div>
<div class="abs c1" style="left:760px;top:570px">${sprite('server', 14)}</div>
<div class="abs t40 mint c2" style="left:1030px;top:630px">local mock, demo data</div>`,
        js: `
type('.l0',T[0]+0.1,1.2); pop('.c0',T[0]+1.0);
inn('.ar',T[0]+2.6,{y:0,x:-20}); pop('.c1',T[0]+3.0);
type('.l1',T[1]+0.3,0.8); inn('.c2',T[1]+0.6,{y:0});`,
      },
      {
        id: 's2', label: '02 / 07',
        vo: ['Why mock?', 'New contributors start in minutes, instead of waiting for access.', 'Nobody burns your credits while experimenting.', 'And tests run the same way every time, offline.'],
        html: `
<div class="abs h3 mint hd" style="left:96px;top:170px">why mock</div>
${why.map(([s, px, a, b], i) => `<div class="frame w${i}" style="left:${96 + i * 584}px;top:300px;width:560px;height:500px"><div class="stitch"></div>
  <div class="abs" style="left:0;width:560px;top:80px;display:flex;justify-content:center">${sprite(s, px * 2)}</div>
  <div class="abs t40" style="left:40px;width:480px;top:270px;text-align:center">${a}<br/><span class="t34 muted">${b}</span></div></div>`).join('')}`,
        js: `
inn('.hd',T[0],{y:0}); [1,2,3].forEach((k,i)=>inn('.w'+i,T[k]+0.05,{}));`,
      },
      {
        id: 's3', label: '03 / 07',
        vo: ['Your app normally calls the real API, with a paid key.', 'A stateful mock runs on your computer instead, and it remembers.', 'Create a customer, then list customers, and it is there.', 'That is enough to click through most of an app.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">REAL API OR STATEFUL MOCK (diagram)</div>
<div class="abs app" style="left:130px;top:430px">${sprite('code', 14)}<div class="t34" style="text-align:center;margin-top:18px">your app</div></div>
<div class="frame real" style="left:760px;top:220px;width:1064px;height:210px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:54px">${sprite('globe', 11)}</div>
  <div class="abs t40" style="left:220px;top:44px">the real API</div>
  <div class="abs t34 muted" style="left:220px;top:110px">needs a paid key</div>
  <div class="abs" style="right:70px;top:66px">${sprite('coin', 10)}</div>
</div>
<div class="frame raised mock" style="left:760px;top:470px;width:1064px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:60px">${sprite('server', 9)}</div>
  <div class="abs t40 mint" style="left:220px;top:50px">local stateful mock</div>
  <div class="abs t34 muted" style="left:220px;top:116px">on your computer, demo data</div>
  <div class="abs t30 faint" style="left:60px;top:226px;letter-spacing:.12em">CUSTOMERS</div>
  <div class="abs" style="left:60px;top:280px;display:flex;gap:20px"><span class="chip">demo customer</span><span class="chip">demo customer</span><span class="chip on nw">Test Customer</span></div>
</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
  <path class="a1" d="M380 500 H560 V325 H750" fill="none" stroke="${C.muted}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  <path class="a2" d="M380 560 H560 V670 H750" fill="none" stroke="${C.mint}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
</svg>
<div class="abs t30 mint rq" style="left:400px;top:700px">create, then list</div>`,
        js: `
hide('.nw');
pop('.app',T[0]+0.1); draw('.a1',T[0]+1.0,0.8); inn('.real',T[0]+1.4,{y:0,x:30});
dim('.real',T[1]+0.1,0.35); dim('.a1',T[1]+0.1,0.35); draw('.a2',T[1]+0.4,0.8); inn('.mock',T[1]+0.8,{y:0,x:30});
inn('.rq',T[2]+0.1,{y:0}); tl.to(q('.nw'),{opacity:1,duration:0.3},T[2]+0.9); bump('.nw',T[2]+3.0);
bump('.app',T[3]+0.6);`,
      },
      {
        id: 's4', label: '04 / 07', at: [0, 4.6, 10.6], min: 16.4,
        vo: ['For real: one command clones an open-source app, with its pack.', { text: 'All six of its AI keys are on local mocks, with demo data.', say: 'All six of its ay-eye keys are on local mocks, with demo data.' }, { text: 'LOGICPACKS.md lists the same thing for your agent.', say: 'Logic packs dot M D lists the same thing for your agent.' }],
        html: win('s4-v', 'real session · cloning an app with local mocks', 'mockadd'),
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's5', label: '05 / 07', at: [0, 4.9, 11.3], min: 17.2,
        vo: ['Start the local mock.', 'Create a customer.', 'Now list customers. Test Customer is there. The mock remembered.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · the mock remembers</div>
<video id="s5-v" class="clip" muted playsinline src="assets/rec/mockrun.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.mockrun}}" data-track-index="1"></video>
<video id="s5-v2" class="clip" muted playsinline src="assets/rec/mockrun2.mp4" data-start="{{T0+10.74}}" data-duration="{{CLIP.mockrun2}}" data-track-index="2"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's6', label: '06 / 07',
        vo: ['Know the limits. A mock is not the real service.', { text: 'Before you ship, test the parts that matter against the real API, or its test mode, like Stripe test keys.', say: 'Before you ship, test the parts that matter against the real A P I, or its test mode, like Stripe test keys.' }],
        html: `
<div class="abs h3 rose hd" style="left:96px;top:170px">know the limits</div>
<div class="abs h2 m0" style="left:96px;top:290px">A mock is not the real service.</div>
<div class="frame f" style="left:96px;top:470px;width:1728px;height:340px"><div class="stitch"></div>
  <div class="abs t34 muted" style="left:70px;top:60px;letter-spacing:.12em">BEFORE YOU SHIP</div>
  <div class="abs t40 b0" style="left:70px;top:130px">test the parts that matter against</div>
  <div class="abs b1" style="left:70px;top:214px;display:flex;gap:24px;align-items:center"><span class="chip on">the real API</span><span class="t34 muted">or</span><span class="chip">its test mode</span><span class="t34 muted tm">Stripe test keys</span></div>
</div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.m0',T[0]+1.4,{y:0});
inn('.f',T[1]+0.05,{}); hide('.tm'); tl.to(q('.tm'),{opacity:1,duration:0.3},T[1]+5.6);`,
      },
      {
        id: 's7', label: '07 / 07',
        vo: ['So: build on mocks first, and share real keys later.', { text: 'Try it. Clone the app, read LOGICPACKS.md, and start the mock.', say: 'Try it. Clone the app, read logic packs dot M D, and start the mock.' }],
        html: `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">Build on mocks first.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Share real keys later.</div>
</div>
<div class="abs try" style="left:96px;top:410px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span> <span class="faint">needs uv</span></div>
  <div class="cmd" style="margin-top:22px;font-size:32px"><span class="tc0">uvx logicpacks@latest add github.com/waleedsworld/ai-seo-tool --clone</span></div><br/>
  <div class="cmd" style="margin-top:16px;font-size:32px"><span class="tc1">cd ai-seo-tool &amp;&amp; cat LOGICPACKS.md</span></div><br/>
  <div class="cmd" style="margin-top:16px;font-size:32px"><span class="tc2">./lp-mock.sh &amp;</span></div>
</div>
<div class="abs fin" style="right:120px;top:170px">${sprite('server', 16)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+1.8,{}); pop('.fin',T[0]+1.8);
inn('.try',T[1],{}); type('.tc0',T[1]+0.8,1.0); type('.tc1',T[1]+2.2,0.8); type('.tc2',T[1]+4.2,0.5);`,
      },
    ],
  };
};
