// Deploy track, lab 3: Deploy it. Concept video only: no commands, no hostnames, no product UI.
// One idea: deploying means a host runs your code on a public URL; keys are set on the app, never in the code.
export default ({ C, sprite }) => {
  const kicker = 'Deploy 03 · Go live';
  const need = (i, left, s, t, sub) => `<div class="frame n n${i}" style="left:${left}px;top:300px;width:552px;height:480px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:50px;top:46px;letter-spacing:.14em">0${i + 1}</div>
  <div class="abs" style="left:50px;top:110px">${sprite(s, 12)}</div>
  <div class="abs h3" style="left:50px;top:290px">${t}</div>
  <div class="abs t30 muted" style="left:50px;top:366px;width:460px">${sub}</div>
</div>`;
  return {
    title: 'Deploy it', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['Your API runs on your machine. So far, only you can reach it.', 'Deploying puts it where anyone can.', 'Shipping is where learning turns into something people can use.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">It runs for you.</div>
  <div class="h1 l1 amber" style="margin-top:18px">Deploy it for everyone.</div>
</div>
<div class="abs sv" style="left:150px;top:580px">${sprite('server', 14)}</div>
<div class="abs t40 amber ar" style="left:470px;top:640px">&gt;&gt;&gt;</div>
<div class="abs gl" style="left:680px;top:580px">${sprite('globe', 14)}</div>
<div class="abs pp" style="left:980px;top:610px;display:flex;gap:40px">${sprite('person', 9)}${sprite('bot', 9)}${sprite('person', 9)}</div>`,
        js: `
type('.l0',T[0]+0.1,0.7); pop('.sv',T[0]+0.5); type('.l1',T[1]+0.1,0.9); inn('.ar',T[1]+0.6,{y:0,x:-20}); pop('.gl',T[1]+0.9); pop('.pp',T[1]+1.5);`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['A host needs three things from you.', 'Your code.', 'The way to start it, on the port the host gives it.', 'And the keys and settings the app needs to run.', 'The host builds it, starts it, and keeps it running.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">what a host needs</div>
${need(0, 96, 'code', 'your code', 'the project folder')}
${need(1, 684, 'rocket', 'how to start it', 'one start line, on the port the host gives')}
${need(2, 1272, 'key', 'keys and settings', 'what the app needs to run')}
<div class="abs kr" style="left:96px;top:810px"><span class="chip">the host builds it, starts it, keeps it running</span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.n0',T[1]-0.1,{}); inn('.n1',T[2],{}); inn('.n2',T[3]+0.1,{}); pop('.kr',T[4]+0.3);`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['Keys never go in the code.', 'Code gets copied, shared and pushed.', 'Set each key on the app, at the host. Only the running app reads it there.', 'And if a key ever leaks, you change it in one place.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">WHERE KEYS LIVE (diagram)</div>
<div class="frame f0" style="left:96px;top:250px;width:800px;height:560px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:60px;top:50px;letter-spacing:.14em">IN THE CODE</div>
  <div class="abs" style="left:60px;top:120px">${sprite('file', 12)}</div>
  <div class="abs kk" style="left:250px;top:150px">${sprite('key', 9)}</div>
  <div class="abs xx" style="left:520px;top:140px">${sprite('cross', 12)}</div>
  <div class="abs c0" style="left:60px;top:340px;display:flex;gap:18px"><span class="chip">copied</span><span class="chip">shared</span><span class="chip">pushed</span></div>
  <div class="abs t34 rose c1" style="left:60px;top:440px">the key goes wherever the code goes</div>
</div>
<div class="frame raised f1" style="left:1024px;top:250px;width:800px;height:560px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:60px;top:50px;letter-spacing:.14em">ON THE APP, AT THE HOST</div>
  <div class="abs" style="left:60px;top:120px">${sprite('lock', 12)}</div>
  <div class="abs k2" style="left:270px;top:150px">${sprite('key', 9)}</div>
  <div class="abs ck" style="left:520px;top:150px">${sprite('check', 12)}</div>
  <div class="abs t34 mint c2" style="left:60px;top:360px">set once, as a setting</div>
  <div class="abs t34 muted c3" style="left:60px;top:440px">only the running app reads it</div>
</div>`,
        js: `
inn('.f0',T[0]+0.1,{y:0,x:-30}); pop('.kk',T[0]+0.5); pop('.xx',T[0]+1.2);
pop('.c0 .chip',T[1]+0.5,{s:0.55}); inn('.c1',T[1]+2.4,{y:0});
inn('.f1',T[2]+0.1,{y:0,x:30}); pop('.k2',T[2]+0.5); inn('.c2',T[2]+0.9,{y:0}); pop('.ck',T[2]+2.2); inn('.c3',T[2]+3.4,{y:0}); bump('.k2',T[3]+1.2);`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['The result is a public URL.', 'Anyone you give it to can call your API: from a browser, an app, or an agent.', 'Change the code, deploy again, and the URL stays the same.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">one public URL</div>
<div class="abs gl" style="left:820px;top:330px">${sprite('globe', 20)}</div>
<div class="abs ur" style="left:660px;width:600px;top:650px;text-align:center"><span class="chip on" style="font-size:38px">your app's public URL</span></div>
<div class="abs w0" style="left:160px;top:330px;text-align:center;width:300px">${sprite('globe', 8)}<div class="t34" style="margin-top:16px">a browser</div></div>
<div class="abs w1" style="left:160px;top:590px;text-align:center;width:300px">${sprite('chip', 8)}<div class="t34" style="margin-top:16px">an app</div></div>
<div class="abs w2" style="left:1460px;top:330px;text-align:center;width:300px">${sprite('bot', 8)}<div class="t34" style="margin-top:16px">an agent</div></div>
<div class="abs w3" style="left:1400px;top:600px;width:460px;white-space:nowrap"><div class="t34 mint">deploy again:</div><div class="t30 muted">the URL stays the same</div></div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
  <path class="a0" d="M470 400 H800" fill="none" stroke="${C.amber}" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  <path class="a1" d="M470 660 H640" fill="none" stroke="${C.amber}" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  <path class="a2" d="M1450 400 H1130" fill="none" stroke="${C.amber}" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
</svg>`,
        js: `
inn('.hd',0.1,{y:0}); pop('.gl',T[0]+0.2); pop('.ur',T[0]+1.0);
inn('.w0',T[1]+2.6,{y:0}); draw('.a0',T[1]+2.8,0.5); inn('.w1',T[1]+3.6,{y:0}); draw('.a1',T[1]+3.8,0.5); inn('.w2',T[1]+4.6,{y:0}); draw('.a2',T[1]+4.8,0.5);
inn('.w3',T[2]+1.2,{y:0}); bump('.ur',T[2]+2.6);`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: code, a start line, and keys set on the app. That is a deploy.', 'In the lab, deploy your API, and call it on its public URL.'],
        html: `
<div class="abs" style="left:96px;top:170px">
  <div class="h2 e0">Code. A start line. Keys on the app.</div>
  <div class="h2 e1 amber" style="margin-top:14px">That is a deploy.</div>
</div>
<div class="abs lab" style="left:96px;top:470px;width:1300px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40 lb0" style="margin-top:26px">Deploy your API from your machine.</div>
  <div class="t40 lb1" style="margin-top:14px">Call it on its public URL.</div>
</div>
<div class="abs fin" style="right:130px;top:400px">${sprite('rocket', 18)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+4.0,{}); pop('.fin',T[0]+4.0);
inn('.lab',T[1],{}); hide('.lb1'); inn('.lb1',T[1]+2.2,{y:0,x:-20});`,
      },
    ],
  };
};
