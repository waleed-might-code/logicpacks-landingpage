// Deploy track, lab 2: Build a small API. Concept video only: no commands, no hostnames, no product UI.
// One idea: an API is a program that answers requests on routes, listening on the port the host gives it.
export default ({ C, sprite }) => {
  const kicker = 'Deploy 02 · A small API';
  return {
    title: 'Build a small API', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['Most apps start as a small API.', 'An API is a program that waits for requests, and answers them.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Most apps start</div>
  <div class="h1 l1 amber" style="margin-top:18px">as a small API.</div>
</div>
<div class="abs p" style="left:150px;top:600px">${sprite('person', 12)}</div>
<div class="abs b" style="left:330px;top:600px">${sprite('bot', 12)}</div>
<div class="abs t40 amber rq" style="left:640px;top:610px">request &gt;&gt;</div>
<div class="abs t40 mint rs" style="left:640px;top:690px">&lt;&lt; answer</div>
<div class="abs sv" style="left:1040px;top:580px">${sprite('server', 14)}</div>
<div class="abs t40 an" style="left:1290px;top:640px">your API</div>`,
        js: `
type('.l0',T[0]+0.1,0.6); type('.l1',T[0]+0.9,0.7); pop('.sv',T[1]+0.3); inn('.an',T[1]+0.5,{y:0});
pop('.p',T[1]+1.4); pop('.b',T[1]+1.6); inn('.rq',T[1]+2.0,{y:0,x:-30}); inn('.rs',T[1]+3.4,{y:0,x:30});`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['A route is one address the API answers.', { text: 'Ours has two. /health says the app is alive.', say: 'Ours has two. Slash health says the app is alive.' }, { text: 'And /hello greets whoever asks, by name.', say: 'And slash hello greets whoever asks, by name.' }, 'The answers come back as JSON: plain text that any program can read.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">TWO ROUTES (diagram)</div>
<div class="frame f0" style="left:96px;top:250px;width:1728px;height:250px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:86px"><span class="chip on" style="font-size:40px">/health</span></div>
  <div class="abs t40 amber a0" style="left:400px;top:92px">&gt;&gt;</div>
  <div class="abs j0" style="left:520px;top:80px;font:500 44px/1.2 'Geist Mono',monospace;color:${C.mint}">{ "ok": true }</div>
  <div class="abs t34 muted n0" style="left:1100px;top:92px">is the app alive?</div>
</div>
<div class="frame f1" style="left:96px;top:540px;width:1728px;height:250px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:86px"><span class="chip on" style="font-size:40px">/hello</span></div>
  <div class="abs t40 amber a1" style="left:400px;top:92px">&gt;&gt;</div>
  <div class="abs j1" style="left:520px;top:80px;font:500 44px/1.2 'Geist Mono',monospace;color:${C.mint}">{ "hello": "you" }</div>
  <div class="abs t34 muted n1" style="left:1100px;top:92px">greets whoever asks</div>
</div>
<div class="abs js" style="left:96px;top:820px"><span class="chip">JSON: text any program can read</span></div>`,
        js: `
inn('.f0',T[1]+0.1,{y:0,x:-30}); inn('.n0',T[1]+1.6,{y:0}); inn('.a0',T[1]+2.2,{y:0}); type('.j0',T[1]+2.4,0.5);
inn('.f1',T[2]+0.1,{y:0,x:-30}); inn('.n1',T[2]+1.2,{y:0}); inn('.a1',T[2]+2.0,{y:0}); type('.j1',T[2]+2.2,0.5);
pop('.js',T[3]+1.4); bump('.j0',T[3]+1.6); bump('.j1',T[3]+1.8);`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: [{ text: 'We build it with FastAPI, a Python framework.', say: 'We build it with Fast A P I, a Python framework.' }, 'You write a small function. The framework turns it into a route.', 'Your agent can write it with you. You read it, and you run it.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">a function becomes a route</div>
<div class="frame g0" style="left:96px;top:300px;width:700px;height:420px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:60px">${sprite('code', 12)}</div>
  <div class="abs h3 amber" style="left:60px;top:240px">a small function</div>
  <div class="abs t34 muted" style="left:60px;top:316px">a few lines of Python</div>
</div>
<div class="abs fw" style="left:820px;top:440px;width:280px;text-align:center"><span class="chip on">FastAPI</span></div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
  <path class="ar" d="M806 540 H1114" fill="none" stroke="${C.amber}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
</svg>
<div class="frame g1" style="left:1124px;top:300px;width:700px;height:420px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:60px">${sprite('globe', 12)}</div>
  <div class="abs h3 mint" style="left:60px;top:240px">a route</div>
  <div class="abs t34 muted" style="left:60px;top:316px">an address that answers</div>
</div>
<div class="abs ag" style="left:96px;top:760px;display:flex;gap:26px;align-items:center">${sprite('bot', 7)}<span class="t40">your agent writes it with you <span class="t34 muted">you read it, you run it</span></span></div>`,
        js: `
inn('.hd',0.1,{y:0}); pop('.fw',T[0]+1.0);
inn('.g0',T[1]+0.1,{y:0,x:-30}); draw('.ar',T[1]+2.2,0.7); inn('.g1',T[1]+2.8,{y:0,x:30});
inn('.ag',T[2]+0.2,{y:0,x:-24});`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['One more idea: the port.', 'A port is the door your app listens on.', { text: 'A host picks the door, and tells your app through a variable called PORT.', say: 'A host picks the door, and tells your app through a variable called port.' }, 'So read it from there. Never hard-code the number.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">THE PORT (diagram)</div>
<div class="frame raised f" style="left:96px;top:250px;width:1040px;height:560px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:60px;top:50px;letter-spacing:.14em">THE HOST</div>
  <div class="abs" style="left:60px;top:150px;display:flex;gap:40px">
    ${[0, 1, 2, 3].map((i) => `<div class="door d${i}" style="width:190px;height:270px;background:${C.bg};clip-path:polygon(0 12px,12px 12px,12px 0,calc(100% - 12px) 0,calc(100% - 12px) 12px,100% 12px,100% 100%,0 100%);position:relative"><div class="dl" style="position:absolute;left:0;right:0;top:110px;text-align:center;font:500 34px/1 'Geist Mono',monospace;color:${C.faint}">door</div></div>`).join('')}
  </div>
  <div class="abs t34 muted pk" style="left:60px;top:456px">the host picks one</div>
</div>
<div class="abs pv" style="left:1220px;top:330px"><span class="chip on" style="font-size:44px">$PORT</span></div>
<div class="abs t34 muted pv2" style="left:1220px;top:430px;width:600px">a variable the host sets:<br/>"listen on this door"</div>
<div class="abs rd" style="left:1220px;top:600px;display:flex;gap:24px;align-items:center">${sprite('check', 7)}<span class="t40 mint">read $PORT</span></div>
<div class="abs hc" style="left:1220px;top:700px;display:flex;gap:24px;align-items:center">${sprite('cross', 7)}<span class="t40 rose">hard-coded number</span></div>`,
        js: `
inn('.f',T[1]+0.05,{y:0,x:-30}); inn('.pk',T[2]+0.3,{y:0});
tl.to(q('.d2'),{backgroundColor:'${C.amber}',duration:0.3},T[2]+0.9); tl.to(q('.d2 .dl'),{color:'${C.bg}',duration:0.3},T[2]+0.9); bump('.d2',T[2]+0.9);
pop('.pv',T[2]+3.4); inn('.pv2',T[2]+3.8,{y:0});
inn('.rd',T[3]+0.2,{y:0,x:-24}); inn('.hc',T[3]+1.9,{y:0,x:-24});`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: a small API, two routes, listening on the port it is given.', 'In the lab, build it on your machine, run it, and call both routes.'],
        html: `
<div class="abs" style="left:96px;top:170px">
  <div class="h2 e0">A small API. Two routes.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Listening on the port it is given.</div>
</div>
<div class="abs lab" style="left:96px;top:470px;width:1300px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40 lb0" style="margin-top:26px">Build the API on your machine and run it.</div>
  <div class="t40 lb1" style="margin-top:14px">Call both routes and read the answers.</div>
</div>
<div class="abs fin" style="right:130px;top:330px">${sprite('code', 18)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.4,{}); pop('.fin',T[0]+2.4);
inn('.lab',T[1],{}); hide('.lb1'); inn('.lb1',T[1]+2.6,{y:0,x:-20});`,
      },
    ],
  };
};
