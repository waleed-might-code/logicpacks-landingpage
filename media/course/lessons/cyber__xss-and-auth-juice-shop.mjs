// Cyber 05: XSS and broken login on Juice Shop. Concept video (no commands, no hostnames, no recordings, no payloads).
// One idea: both bugs are untrusted input being treated as code, once in the page (XSS) and once in the query (login).
import { kit } from './_cyber-kit.mjs';
export default (ctx) => {
  const { C, sprite } = ctx;
  const K = kit(ctx);
  return {
    title: 'XSS and broken login on Juice Shop', kicker: 'Cyber 05 · XSS and login',
    css: `.sql{font:500 36px/1 'Geist Mono',monospace;background:#07090b;padding:30px 36px;white-space:nowrap;color:${C.muted};}
.slot{display:inline-block;padding:8px 14px;margin:0 6px;background:${C.raised};color:${C.amber};}
.cut{position:absolute;left:0;top:50%;height:6px;width:100%;background:${C.rose};transform-origin:left center;}`,
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: [{ text: 'Two classic web bugs: XSS, and broken login.', say: 'Two classic web bugs: X S S, and broken login.' }, 'One steals sessions. The other hands over accounts.'],
        html: `${K.title('Two classic web bugs:', 'XSS and broken login.')}
<div class="abs k0" style="left:150px;top:600px;display:flex;gap:30px;align-items:center">${sprite('code', 10)}<span class="t40">XSS <span class="muted">steals sessions</span></span></div>
<div class="abs k1" style="left:150px;top:740px;display:flex;gap:30px;align-items:center">${sprite('lock', 11)}<span class="t40">broken login <span class="muted">hands over accounts</span></span></div>`,
        js: `type('.l0',T[0]+0.1,0.8); type('.l1',T[0]+1.6,0.8); inn('.k0',T[1]+0.1,{y:0,x:-24}); inn('.k1',T[1]+1.6,{y:0,x:-24});`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: [{ text: 'Cross-site scripting, or XSS, happens when a page takes text from a user and puts it into the page without cleaning it.', say: 'Cross-site scripting, or X S S, happens when a page takes text from a user and puts it into the page without cleaning it.' }, 'The browser cannot tell it from the site\'s own code. So it runs it.'],
        html: `${K.label('CROSS-SITE SCRIPTING (diagram)')}
${K.node('f1', 96, 270, 440, 400, 'person', 12, 'text from a user', 'a search, a comment')}
${K.node('f2', 740, 270, 440, 400, 'file', 13, 'the page', 'puts it in, not cleaned', { raised: true })}
${K.node('f3', 1384, 270, 440, 400, 'globe', 14, 'the browser', 'runs it as site code', { color: 'rose' })}
${K.lines([['a1', 'M550 460 H726', C.amber], ['a2', 'M1194 460 H1370', C.rose]])}
<div class="abs" style="left:96px;top:740px;display:flex;gap:30px"><span class="chip on w0">text that is really a script</span><span class="chip w1">runs in someone else's browser</span></div>`,
        js: `
inn('.dl',0.1,{y:0}); inn('.f1',T[0]+0.6,{y:16}); draw('.a1',T[0]+4.8,0.6); inn('.f2',T[0]+5.2,{y:16});
draw('.a2',T[1]+0.2,0.6); inn('.f3',T[1]+0.5,{y:16}); pop('.w0',T[1]+2.4); pop('.w1',T[1]+3.4);`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['A script running in someone\'s page can read their session, and act as them.', { text: 'In DOM XSS, the unsafe step is in the page\'s own JavaScript, so nothing even has to reach the server.', say: 'In dom X S S, the unsafe step is in the page\'s own JavaScript, so nothing even has to reach the server.' }],
        html: `${K.head('why it matters', 'rose')}
${K.panel('p', 96, 290, 1728, 540, `
  ${K.row('r0', 90, 70, 'cross', 'it can read the session cookie')}
  ${K.row('r1', 90, 180, 'cross', 'it can act as the person logged in')}
  ${K.row('r2', 90, 300, 'code', 'DOM XSS', "the unsafe step is in the page's own JavaScript", 5)}
  <div class="abs t34 muted r3" style="left:200px;top:440px">nothing has to reach the server</div>`)}`,
        js: `
inn('.hd',0.1,{y:0}); inn('.p',0.3,{y:20}); inn('.r0',T[0]+2.2,{y:0,x:-24}); inn('.r1',T[0]+3.8,{y:0,x:-24});
inn('.r2',T[1]+0.2,{y:0,x:-24}); inn('.r3',T[1]+4.6,{y:0});`,
      },
      {
        id: 's4', label: '04 / 06',
        vo: ['Broken login is lesson four again.', { text: 'If the login form glues your email into a SQL query, injected SQL can cut off the password check.', say: 'If the login form glues your email into a sequel query, injected sequel can cut off the password check.' }, 'The database returns the first user, often the admin.', 'You are in, without a password.'],
        html: `${K.head('broken login')}
<div class="abs t30 faint" style="left:96px;top:250px;letter-spacing:.12em">THE LOGIN QUERY (teaching example)</div>
<div class="abs sql qq" style="left:96px;top:310px">find the user WHERE email = '<span class="slot">email</span>' <span class="pw" style="position:relative;display:inline-block">AND password = '<span class="slot">password</span>'<span class="cut"></span></span></div>
<div class="abs t34 rose n0" style="left:96px;top:440px">injected input ends the query early: the password check is never read</div>
${K.node('f1', 96, 540, 520, 320, 'server', 9, 'the database', 'returns the first user', { st: 40 })}
${K.node('f2', 760, 540, 520, 320, 'person', 10, 'often the admin', '', { raised: true, color: 'amber', st: 40 })}
${K.lines([['a1', 'M630 700 H746', C.rose]])}
<div class="abs fin2" style="left:1380px;top:650px"><span class="chip on">in, without a password</span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.qq',T[1]+0.4,{y:16}); tl.fromTo(q('.cut'),{scaleX:0},{scaleX:1,duration:0.5,ease:'power2.out'},T[1]+4.6); dim('.pw',T[1]+5.0,0.55); inn('.n0',T[1]+4.8,{y:0});
inn('.f1',T[2],{y:16}); draw('.a1',T[2]+1.4,0.5); inn('.f2',T[2]+1.7,{y:16}); pop('.fin2',T[3]+0.2);`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: [{ text: 'The fixes. For XSS: encode anything a user typed before it goes into a page, and add a content security policy.', say: 'The fixes. For X S S: encode anything a user typed before it goes into a page, and add a content security policy.' }, 'For login: prepared statements, rate limits, and a second factor.'],
        html: `${K.head('the fixes', 'mint')}
${K.panel('g0', 96, 300, 830, 500, `
  <div class="abs h3 amber" style="left:70px;top:60px">XSS</div>
  ${K.row('x0', 70, 180, 'check', 'encode user text', 'before it goes into a page')}
  ${K.row('x1', 70, 340, 'check', 'content security policy')}`)}
${K.panel('g1', 994, 300, 830, 500, `
  <div class="abs h3 amber" style="left:70px;top:60px">login</div>
  ${K.row('y0', 70, 180, 'check', 'prepared statements')}
  ${K.row('y1', 70, 280, 'check', 'rate limits')}
  ${K.row('y2', 70, 380, 'check', 'a second factor')}`)}`,
        js: `
inn('.hd',0.1,{y:0}); inn('.g0',T[0]+0.8,{}); inn('.x0',T[0]+2.4,{y:0,x:-20}); inn('.x1',T[0]+6.2,{y:0,x:-20});
inn('.g1',T[1],{}); inn('.y0',T[1]+0.9,{y:0,x:-20}); inn('.y1',T[1]+2.2,{y:0,x:-20}); inn('.y2',T[1]+3.2,{y:0,x:-20});`,
      },
      {
        id: 's6', label: '06 / 06', tail: 1.6,
        vo: ['So: never trust input. Not in the page, and not in the query.', { text: 'In the lab, on the training app Juice Shop, you solve two challenges: a DOM XSS, and logging in as the admin.', say: 'In the lab, on the training app Juice Shop, you solve two challenges: a dom X S S, and logging in as the admin.' }, 'Only on training apps, or systems you are allowed to test.'],
        html: K.end('Never trust input.', 'In the page, or in the query.', ['Training app: Juice Shop.', 'Solve the DOM XSS challenge.', 'Log in as the admin without the password.'], 'lock', 20) +
          `<div class="abs t34 muted rule" style="left:96px;top:800px">only on training apps, or systems you are allowed to test</div>`,
        js: K.endJs + `inn('.rule',T[2]+0.2,{y:0});`,
      },
    ],
  };
};
