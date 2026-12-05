// Cyber 09: Defending: patch the bug you found. Concept video only (no commands, no hostnames, no recordings).
// One idea: injection happens when input is glued into the query; send the query and the values separately, then
// prove the fix by running the same test again.
export default ({ C, sprite }) => {
  const kicker = 'Cyber 09 · Patch the bug';
  const arrow = (cls, d, col = C.amber) => `<path class="${cls}" d="${d}" fill="none" stroke="${col}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  const blk = (cls, x, y, w, col, label, fg = C.bg) => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:96px;background:${col};color:${fg};font:500 34px/96px 'Geist Mono',monospace;text-align:center">${label}</div>`;
  return {
    title: 'Defending: patch the bug you found', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['Finding a bug is half the job.', 'Knowing the fix makes your reports better, and your own code safer.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">You found the bug.</div>
  <div class="h1 l1 amber" style="margin-top:18px">Now fix it.</div>
</div>
<div class="abs i0" style="left:150px;top:610px">${sprite('cross', 14)}</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a0', 'M310 660 H520')}</svg>
<div class="abs i1" style="left:570px;top:610px">${sprite('check', 14)}</div>`,
        js: `
type('.l0',T[0]+0.1,0.8); type('.l1',T[0]+1.4,0.6); pop('.i0',T[0]+0.5); draw('.a0',T[1]+0.3,0.6); pop('.i1',T[1]+0.9);`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: [{ text: 'Why does SQL injection happen?', say: 'Why does sequel injection happen?' }, 'The app builds its database query by gluing the user\'s input into the query text.', 'The database receives one string, and cannot tell which part is your query and which part is their input.', 'So input can change what the query does.'],
        html: `
<div class="abs h3 rose hd" style="left:96px;top:160px">the bug: input glued into the query</div>
<div class="abs t30 faint q0" style="left:200px;top:300px;letter-spacing:.12em">WHAT THE APP SENDS (diagram)</div>
${blk('b0', 200, 360, 640, C.raised, 'the query text', C.text)}
${blk('b1', 840, 360, 420, C.rose, "the user's input")}
${blk('b2', 1260, 360, 200, C.raised, '...', C.text)}
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a1', 'M830 470 V600')}</svg>
<div class="frame f" style="left:480px;top:610px;width:700px;height:230px"><div class="stitch"></div>
  <div class="abs" style="left:50px;top:50px">${sprite('server', 9)}</div>
  <div class="abs t34" style="left:210px;top:50px">the database sees<br/><span class="amber">one string</span></div>
</div>
<div class="abs wr" style="left:1240px;top:650px;display:flex;gap:26px;align-items:center">${sprite('cross', 7)}<span class="t34">input can change<br/>what the query does</span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.q0',T[1],{y:0}); inn('.b0',T[1]+0.2,{y:0}); inn('.b2',T[1]+0.2,{y:0}); inn('.b1',T[1]+2.6,{y:-40});
draw('.a1',T[2]+0.2,0.5); inn('.f',T[2]+0.5,{}); tl.to(q('.b1'),{backgroundColor:'${C.raised}',color:'${C.text}',duration:0.4},T[2]+3.0);
tl.to(q('.b1'),{backgroundColor:'${C.rose}',color:'${C.bg}',duration:0.3},T[3]+0.2); inn('.wr',T[3]+0.3,{y:0,x:-20});`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['The fix is a prepared statement.', 'The app sends the shape of the query first, with a placeholder where the value goes.', 'Then it sends the value separately.', 'The database treats it as data, and never as part of the query.'],
        html: `
<div class="abs h3 mint hd" style="left:96px;top:160px">the fix: a prepared statement</div>
<div class="abs t30 faint n1" style="left:96px;top:300px;letter-spacing:.12em">1 · THE QUERY SHAPE</div>
${blk('b0', 96, 350, 560, C.raised, 'the query text', C.text)}
${blk('b1', 656, 350, 120, C.amber, '?')}
<div class="abs t30 faint n2" style="left:96px;top:540px;letter-spacing:.12em">2 · THE VALUE, SEPARATELY</div>
${blk('b3', 96, 590, 420, C.sky, "the user's input")}
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a1', 'M790 398 H1090')}${arrow('a2', 'M530 638 H1090', C.sky)}</svg>
<div class="frame raised f" style="left:1104px;top:300px;width:720px;height:440px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:60px">${sprite('server', 11)}</div>
  <div class="abs t34 amber" style="left:250px;top:74px">the database</div>
  <div class="abs d0" style="left:60px;top:250px;display:flex;gap:24px;align-items:center">${sprite('check', 6)}<span class="t34">input stays data</span></div>
  <div class="abs d1" style="left:60px;top:330px;display:flex;gap:24px;align-items:center">${sprite('check', 6)}<span class="t34">the query cannot change</span></div>
</div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.n1',T[1],{y:0}); inn('.b0',T[1]+0.3,{y:0}); pop('.b1',T[1]+3.0); draw('.a1',T[1]+1.4,0.6); inn('.f',T[1]+1.6,{y:0,x:30});
inn('.n2',T[2],{y:0}); inn('.b3',T[2]+0.3,{y:0}); draw('.a2',T[2]+0.9,0.6);
inn('.d0',T[3]+0.3,{y:0,x:-20}); inn('.d1',T[3]+2.0,{y:0,x:-20});`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['A fix is not done until you prove it.', 'Run the same attack again: it should fail.', 'Run the scanner again: it should find nothing.', 'And check the page still works for a normal user.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">patch, then prove</div>
<div class="frame f" style="left:96px;top:290px;width:1160px;height:480px"><div class="stitch"></div>
  <div class="abs t30 faint" style="left:60px;top:50px;letter-spacing:.12em">RE-TEST</div>
  <div class="abs r r0" style="left:60px;top:120px;display:flex;gap:30px;align-items:center">${sprite('check', 7)}<span class="t40">the same attack <span class="mint">now fails</span></span></div>
  <div class="abs r r1" style="left:60px;top:230px;display:flex;gap:30px;align-items:center">${sprite('check', 7)}<span class="t40">the scanner <span class="mint">finds nothing</span></span></div>
  <div class="abs r r2" style="left:60px;top:340px;display:flex;gap:30px;align-items:center">${sprite('check', 7)}<span class="t40">normal use <span class="mint">still works</span></span></div>
</div>
<div class="abs bt" style="left:1400px;top:380px">${sprite('bot', 20)}</div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.f',T[0]+0.4,{}); pop('.bt',T[0]+0.8);
inn('.r0',T[1]+0.2,{y:0,x:-24}); inn('.r1',T[2]+0.2,{y:0,x:-24}); inn('.r2',T[3]+0.2,{y:0,x:-24});`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: keep input out of the query, then prove the fix.', 'In the lab, you will fix the injection in the training app\'s source, and show that the scanner no longer finds it.'],
        html: `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">Keep input out of the query.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Then prove the fix.</div>
</div>
<div class="abs try" style="left:96px;top:420px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40" style="margin-top:24px">Fix the injection in the training app's source,<br/>and show the scanner no longer finds it.</div>
</div>
<div class="abs fin" style="right:140px;top:420px">${sprite('check', 20)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.2,{}); inn('.try',T[1],{}); pop('.fin',T[1]+0.4);`,
      },
    ],
  };
};
