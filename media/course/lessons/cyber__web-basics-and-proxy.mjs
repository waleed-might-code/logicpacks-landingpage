// Cyber 03: Web app basics and an intercepting proxy. Concept video (no commands, no hostnames, no recordings, no tool UI).
// One idea: every click is a request you can read and change; the server must never trust what the browser sends.
import { kit } from './_cyber-kit.mjs';
export default (ctx) => {
  const { C, sprite } = ctx;
  const K = kit(ctx);
  const li = (cls, y, t, color = '') => `<div class="abs t34 ${color} ${cls}" style="left:60px;top:${y}px">${t}</div>`;
  return {
    title: 'Web app basics and an intercepting proxy', kicker: 'Cyber 03 · Web and proxy',
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: ['Every click in a web app is a request.', 'Most real bugs live in how the app handles those requests. A proxy lets you read them.'],
        html: `${K.title('Every click is a request.', 'A proxy lets you read it.')}
<div class="abs k" style="left:150px;top:590px">${sprite('globe', 18)}</div>
<div class="abs n0" style="left:440px;top:650px"><span class="chip">request</span></div>
<div class="abs n1" style="left:700px;top:650px"><span class="chip">response</span></div>
<div class="abs n2" style="left:980px;top:650px"><span class="chip on">proxy</span></div>`,
        js: `type('.l0',T[0]+0.1,0.8); pop('.k',T[0]+1.0); pop('.n0',T[0]+2.0); pop('.n1',T[1]+1.0); type('.l1',T[1]+4.2,0.8); pop('.n2',T[1]+4.4);`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: ['When you click, your browser sends a request: a method, a path, and some headers.', 'The server sends back a response: a status code, headers, and the page.'],
        html: `${K.label('ONE HTTP EXCHANGE (diagram)')}
${K.node('f1', 96, 260, 360, 340, 'person', 12, 'your browser')}
${K.node('f2', 1464, 260, 360, 340, 'server', 11, 'the server', '', { raised: true, st: 52 })}
${K.lines([['a1', 'M470 370 H1450', C.amber], ['a2', 'M1450 500 H470', C.mint]])}
${K.note('c1', 470, 312, 980, 'request')}
${K.note('c2', 470, 520, 980, 'response', 'mint')}
${K.panel('rq', 96, 640, 830, 240, li('q0', 50, '<span class="amber">method</span> &nbsp;what to do: get, post') + li('q1', 106, '<span class="amber">path</span> &nbsp;which page or action') + li('q2', 162, '<span class="amber">headers</span> &nbsp;extra details, cookies'))}
${K.panel('rs', 994, 640, 830, 240, li('p0', 50, '<span class="mint">status code</span> &nbsp;did it work?') + li('p1', 106, '<span class="mint">headers</span> &nbsp;extra details') + li('p2', 162, '<span class="mint">body</span> &nbsp;the page itself'))}`,
        js: `
inn('.dl',0.1,{y:0}); inn('.f1',0.2,{y:0,x:-30}); inn('.f2',0.4,{y:0,x:30});
draw('.a1',T[0]+1.4,0.7); inn('.c1',T[0]+1.5,{y:0}); inn('.rq',T[0]+2.2,{y:16});
hide('.q0'); hide('.q1'); hide('.q2'); lit('.q0',T[0]+3.2); lit('.q1',T[0]+4.2); lit('.q2',T[0]+5.2);
draw('.a2',T[1]+0.6,0.7); inn('.c2',T[1]+0.7,{y:0}); inn('.rs',T[1]+1.2,{y:16});
hide('.p0'); hide('.p1'); hide('.p2'); lit('.p0',T[1]+2.4); lit('.p1',T[1]+3.6); lit('.p2',T[1]+4.4);`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['After you log in, the server hands your browser a session cookie.', 'The browser sends it back with every request.', 'To the server, whoever holds that cookie is you.', 'That is why attackers want it.'],
        html: `${K.head('the session cookie')}
${K.node('f1', 196, 300, 440, 400, 'person', 14, 'your browser')}
${K.node('f2', 1284, 300, 440, 400, 'server', 12, 'the server', '', { raised: true, st: 52 })}
${K.lines([['a1', 'M1270 420 H650', C.mint], ['a2', 'M650 560 H1270', C.amber]])}
${K.note('c1', 650, 362, 620, 'here is your session cookie', 'mint')}
${K.note('c2', 650, 582, 620, 'sent back with every request')}
<div class="abs ck" style="left:900px;top:452px">${sprite('key', 7)}</div>
<div class="abs" style="left:196px;top:760px;display:flex;gap:30px"><span class="chip on w0">whoever holds the cookie is you</span><span class="chip w1">so attackers want it</span></div>`,
        js: `
inn('.hd',0.1,{y:0}); inn('.f1',0.2,{y:0,x:-30}); inn('.f2',0.4,{y:0,x:30});
draw('.a1',T[0]+1.4,0.7); inn('.c1',T[0]+1.5,{y:0}); pop('.ck',T[0]+2.6);
draw('.a2',T[1]+0.2,0.7); inn('.c2',T[1]+0.3,{y:0}); bump('.ck',T[1]+1.2);
pop('.w0',T[2]+0.8); pop('.w1',T[3]+0.2);`,
      },
      {
        id: 's4', label: '04 / 06',
        vo: [{ text: 'An intercepting proxy, like ZAP or Burp, sits between your browser and the server.', say: 'An intercepting proxy, like Zap or Burp, sits between your browser and the server.' }, 'Every request stops there first.', 'You can read it, pause it, change it, and send it again.'],
        html: `${K.label('AN INTERCEPTING PROXY (diagram)')}
${K.node('f1', 96, 280, 400, 380, 'person', 12, 'your browser')}
${K.node('f2', 760, 240, 400, 460, 'code', 12, 'the proxy', 'on your machine', { raised: true, color: 'amber', st: 70 })}
${K.node('f3', 1424, 280, 400, 380, 'server', 11, 'the server', '', { st: 52 })}
${K.lines([['a1', 'M510 470 H746', C.amber], ['a2', 'M1174 470 H1410', C.amber]])}
<div class="abs" style="left:420px;top:760px;display:flex;gap:30px"><span class="chip v0">read</span><span class="chip v1">pause</span><span class="chip v2">change</span><span class="chip v3">send again</span></div>`,
        js: `
inn('.dl',0.1,{y:0}); inn('.f1',0.2,{y:0,x:-30}); inn('.f3',0.4,{y:0,x:30}); inn('.f2',T[0]+2.6,{y:24});
draw('.a1',T[1]+0.1,0.6); bump('.f2',T[1]+0.8);
pop('.v0',T[2]+0.5); pop('.v1',T[2]+1.3); pop('.v2',T[2]+2.1); pop('.v3',T[2]+2.9); draw('.a2',T[2]+3.1,0.6);`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: ['The lesson for builders: anything the browser sends can be changed.', 'Hidden fields. Prices. Account numbers.', 'A check that only runs in the page can be skipped.', 'So the server must check everything itself.'],
        html: `${K.head('never trust the browser')}
${K.panel('p', 96, 290, 1728, 540, `
  ${K.row('r0', 90, 70, 'cross', 'hidden fields can be changed')}
  ${K.row('r1', 90, 180, 'cross', 'prices and account numbers can be changed')}
  ${K.row('r2', 90, 290, 'cross', 'checks in the page can be skipped')}
  ${K.row('r3', 90, 410, 'check', '<span class="amber">the server checks everything itself</span>')}`)}`,
        js: `
inn('.hd',T[0],{y:0}); inn('.p',T[0]+0.3,{y:20}); inn('.r0',T[0]+2.4,{y:0,x:-24}); inn('.r1',T[1]+1.2,{y:0,x:-24});
inn('.r2',T[2]+0.4,{y:0,x:-24}); inn('.r3',T[3]+0.4,{y:0,x:-24});`,
      },
      {
        id: 's6', label: '06 / 06', tail: 1.6,
        vo: ['So: read the request, then question it.', 'In the lab, you read a raw exchange, find the session cookie, and send a request through the proxy.', 'Only intercept traffic to apps you own, or are allowed to test.'],
        html: K.end('Read the request.', 'Then question it.', ['Read a raw HTTP exchange.', 'Find the session cookie.', 'Send one request through the proxy.'], 'code', 18) +
          `<div class="abs t34 muted rule" style="left:96px;top:800px">only on apps you own, or are allowed to test</div>`,
        js: K.endJs + `inn('.rule',T[2]+0.2,{y:0});`,
      },
    ],
  };
};
