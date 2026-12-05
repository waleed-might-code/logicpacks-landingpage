// Cyber 04: SQL injection on DVWA, by hand and with sqlmap. Concept video (no commands, no hostnames, no recordings).
// One idea: SQL injection is user input being read as code; the fix is to keep input as data (prepared statements).
// The query shown is a generic teaching example, not taken from any tool or lab output; no working payload is shown.
import { kit } from './_cyber-kit.mjs';
export default (ctx) => {
  const { C, sprite } = ctx;
  const K = kit(ctx);
  const q = (cls, y, slot, slotCls) => `<div class="abs sql ${cls}" style="left:96px;top:${y}px">SELECT name FROM users WHERE id = <span class="qt">&#39;</span><span class="slot ${slotCls}">${slot}</span><span class="qt">&#39;</span></div>`;
  const bars = (cls, n, color) => Array.from({ length: n }, (_, i) => `<div class="abs ${cls} ${cls}${i}" style="left:70px;top:${150 + i * 52}px;width:${560 - (i % 3) * 60}px;height:32px;background:${color}"></div>`).join('');
  return {
    title: 'SQL injection on DVWA, by hand and with sqlmap', kicker: 'Cyber 04 · SQL injection',
    css: `.sql{font:500 40px/1 'Geist Mono',monospace;background:#07090b;padding:34px 40px;white-space:nowrap;color:${C.muted};}
.qt{display:inline-block;}
.slot{display:inline-block;padding:8px 16px;margin:0 6px;background:${C.raised};color:${C.amber};}
.slot.bad{color:${C.bg};background:${C.rose};}.slot.safe{color:${C.bg};background:${C.mint};}`,
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: [{ text: 'SQL injection is still one of the most common serious web bugs.', say: 'Sequel injection is still one of the most common serious web bugs.' }, 'It happens when something a user typed is read as code.'],
        html: `${K.title('SQL injection:', 'when input becomes code.')}
<div class="abs k" style="left:150px;top:590px">${sprite('server', 16)}</div>
<div class="abs n0" style="left:470px;top:650px"><span class="chip">what you typed</span></div>
<div class="abs n1 t40 amber" style="left:830px;top:654px">&gt;&gt;</div>
<div class="abs n2" style="left:930px;top:650px"><span class="chip on">runs as a database command</span></div>`,
        js: `type('.l0',T[0]+0.1,0.6); pop('.k',T[0]+1.2); type('.l1',T[1]+0.4,0.9); pop('.n0',T[1]+1.2); inn('.n1',T[1]+2.4,{y:0}); pop('.n2',T[1]+2.8);`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: [{ text: 'Many apps build a database query by gluing your input into a sentence of SQL.', say: 'Many apps build a database query by gluing your input into a sentence of sequel.' }, { text: 'Type a normal ID, and the database gets a normal question.', say: 'Type a normal I D, and the database gets a normal question.' }, 'One row comes back.'],
        html: `${K.label('HOW THE QUERY IS BUILT (teaching example)')}
${K.node('f1', 96, 240, 400, 330, 'person', 10, 'you type an ID')}
${K.node('f2', 760, 240, 400, 330, 'code', 10, 'the app', 'glues it in', { raised: true })}
${K.node('f3', 1424, 240, 400, 330, 'server', 9, 'the database')}
${K.lines([['a1', 'M510 400 H746', C.amber], ['a2', 'M1174 400 H1410', C.amber]])}
${q('qq', 640, 'your input', '')}
<div class="abs t34 mint ok" style="left:96px;top:790px">one row back: the user you asked for</div>`,
        js: `
inn('.dl',0.1,{y:0}); inn('.f1',0.2,{y:16}); inn('.f2',T[0]+0.8,{y:16}); draw('.a1',T[0]+0.6,0.6);
inn('.qq',T[0]+2.6,{y:16}); bump('.slot',T[0]+3.6);
inn('.f3',T[1]+1.6,{y:16}); draw('.a2',T[1]+1.4,0.6); inn('.ok',T[2],{y:0});`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['But if the input contains a quote, the data part ends early.', { text: 'Whatever follows is read as SQL, not as data.', say: 'Whatever follows is read as sequel, not as data.' }, 'Now the user is writing part of the query.', 'And the database answers: every row, not just one.'],
        html: `${K.head('the bug', 'rose')}
${q('qq', 270, 'a quote, then more SQL', 'bad')}
<div class="abs t34 rose n0" style="left:96px;top:400px">the quote ends the data early &nbsp;·&nbsp; the rest is read as SQL</div>
${K.panel('g0', 96, 490, 700, 370, `<div class="abs t34 muted" style="left:70px;top:56px">normal input</div>${bars('b', 1, C.mint)}<div class="abs t30 muted" style="left:70px;top:220px">one row</div>`)}
${K.panel('g1', 880, 490, 944, 370, `<div class="abs t34 rose" style="left:70px;top:56px">injected input</div>${bars('r', 4, C.rose)}<div class="abs t34 rose rr" style="left:680px;top:190px">every row</div>`, true)}`,
        js: `
inn('.hd',0.1,{y:0}); inn('.qq',0.3,{y:16}); bump('.slot',T[0]+1.6); inn('.n0',T[1]+0.2,{y:0});
inn('.g0',T[2]+0.2,{}); inn('.g1',T[3]-0.2,{}); hide('.r'); inn('.r',T[3]+0.8,{y:0,x:-20,s:0.22}); inn('.rr',T[3]+1.0,{y:0});`,
      },
      {
        id: 's4', label: '04 / 06',
        vo: ['In the lab, you do it by hand first, to see exactly what breaks, and why.', { text: 'Then a tool like sqlmap repeats the same idea automatically.', say: 'Then a tool like sequel map repeats the same idea automatically.' }, 'Understanding first. Tools second.'],
        html: `${K.head('by hand, then with a tool')}
${K.panel('g0', 96, 300, 830, 480, `
  <div class="abs" style="left:70px;top:60px">${sprite('person', 10)}</div>
  <div class="abs h3 amber" style="left:210px;top:84px">by hand</div>
  ${K.row('x0', 70, 230, 'check', 'you see what breaks')}
  ${K.row('x1', 70, 340, 'check', 'you learn what to fix')}`, true)}
${K.panel('g1', 994, 300, 830, 480, `
  <div class="abs" style="left:70px;top:60px">${sprite('bot', 9)}</div>
  <div class="abs h3" style="left:210px;top:84px">with sqlmap</div>
  ${K.row('y0', 70, 230, 'check', 'the same idea, automated')}
  ${K.row('y1', 70, 340, 'check', 'faster, once you get it')}`)}`,
        js: `
inn('.hd',0.1,{y:0}); inn('.g0',T[0]+0.2,{}); inn('.x0',T[0]+2.6,{y:0,x:-20}); inn('.x1',T[0]+4.0,{y:0,x:-20});
inn('.g1',T[1],{}); inn('.y0',T[1]+1.6,{y:0,x:-20}); inn('.y1',T[2]+0.2,{y:0,x:-20});`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: ['The fix is a prepared statement.', 'The shape of the query is fixed first.', 'Your input is sent separately, and can only ever be data.', 'Also check input, and give the app\'s database user as little access as it needs.'],
        html: `${K.head('the fix', 'mint')}
<div class="abs sql qq" style="left:96px;top:270px">SELECT name FROM users WHERE id = <span class="slot safe">?</span></div>
<div class="abs lk" style="left:1120px;top:268px">${sprite('lock', 10)}</div>
<div class="abs t34 mint n0" style="left:1250px;top:300px">the shape is fixed</div>
<div class="abs n1" style="left:96px;top:430px;display:flex;gap:26px;align-items:center"><span class="chip">your input</span><span class="t40 mint">&gt;&gt;</span><span class="t40">sent separately, <span class="mint">only ever data</span></span></div>
${K.panel('p', 96, 560, 1728, 300, `
  ${K.row('r0', 70, 44, 'check', 'prepared statements')}
  ${K.row('r1', 70, 128, 'check', 'check the input')}
  ${K.row('r2', 70, 212, 'check', 'least access for the database user')}`)}`,
        js: `
inn('.hd',T[0],{y:0}); inn('.qq',T[0]+0.6,{y:16}); pop('.lk',T[1]+0.4); inn('.n0',T[1]+0.6,{y:0});
inn('.n1',T[2]+0.3,{y:0,x:-24}); inn('.p',T[3]-0.2,{y:16}); hide('.r1'); hide('.r2'); lit('.r1',T[3]+0.6); lit('.r2',T[3]+2.0);`,
      },
      {
        id: 's6', label: '06 / 06', tail: 1.6,
        vo: ['So: input is data. Never let it become code.', { text: 'In the lab, on the training app DVWA, set to its easiest level, you pull out the users table by hand, then with sqlmap.', say: 'In the lab, on the training app D V W A, set to its easiest level, you pull out the users table by hand, then with sequel map.' }, 'Only on training apps, or systems you are allowed to test.'],
        html: K.end('Input is data.', 'Never let it become code.', ['Training app: DVWA, easiest level.', 'Pull out the users table by hand.', 'Then do it again with sqlmap.'], 'lock', 20) +
          `<div class="abs t34 muted rule" style="left:96px;top:800px">only on training apps, or systems you are allowed to test</div>`,
        js: K.endJs + `inn('.rule',T[2]+0.2,{y:0});`,
      },
    ],
  };
};
