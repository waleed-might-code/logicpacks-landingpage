// Cyber 10: Using an AI agent safely in security work. Concept video only (no commands, no hostnames, no recordings,
// no drawn product UI). One idea: give the agent a written scope, and approve anything intrusive yourself.
export default ({ C, sprite }) => {
  const kicker = 'Cyber 10 · AI agent, safely';
  const arrow = (cls, d, col = C.amber) => `<path class="${cls}" d="${d}" fill="none" stroke="${col}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  return {
    title: 'Using an AI agent safely in security work', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['An AI agent runs commands fast, and confidently.', 'In security work, that is a risk, unless the scope is explicit and you approve anything intrusive.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Fast and confident.</div>
  <div class="h1 l1 amber" style="margin-top:18px">So set the limits.</div>
</div>
<div class="abs bt" style="left:150px;top:580px">${sprite('bot', 16)}</div>
<div class="abs c0" style="left:460px;top:620px"><span class="chip">a written scope</span></div>
<div class="abs c1" style="left:880px;top:620px"><span class="chip">you approve</span></div>`,
        js: `
type('.l0',T[0]+0.1,0.8); pop('.bt',T[0]+0.4); type('.l1',T[1]+0.3,0.8); pop('.c0',T[1]+3.0); pop('.c1',T[1]+4.6);`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['Start with what an agent is good at.', 'Summarising long scan output.', 'Explaining a finding you do not understand yet.', 'Keeping your notes in order, and drafting the report.', 'All of that is reading and writing. None of it touches a target.'],
        html: `
<div class="abs h3 mint hd" style="left:96px;top:170px">good jobs for an agent</div>
<div class="abs bt" style="left:130px;top:400px">${sprite('bot', 20)}</div>
<div class="frame f" style="left:560px;top:270px;width:1264px;height:560px"><div class="stitch"></div>
  <div class="abs r r0" style="left:70px;top:64px;display:flex;gap:32px;align-items:center">${sprite('check', 7)}<span class="t40">summarise scan output</span></div>
  <div class="abs r r1" style="left:70px;top:174px;display:flex;gap:32px;align-items:center">${sprite('check', 7)}<span class="t40">explain a finding</span></div>
  <div class="abs r r2" style="left:70px;top:284px;display:flex;gap:32px;align-items:center">${sprite('check', 7)}<span class="t40">keep notes, draft the report</span></div>
  <div class="abs r3" style="left:70px;top:420px"><span class="chip on">reading and writing: nothing touches a target</span></div>
</div>`,
        js: `
inn('.hd',T[0],{y:0}); pop('.bt',T[0]+0.2); inn('.f',T[0]+0.4,{y:0,x:30});
inn('.r0',T[1]+0.1,{y:0,x:-24}); inn('.r1',T[2]+0.1,{y:0,x:-24}); inn('.r2',T[3]+0.1,{y:0,x:-24}); pop('.r3',T[4]+0.3);`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['Before it does anything else, give it a scope file.', 'It says, in writing, what is in scope: only the practice lab.', 'What is off limits: everything else.', 'And what it must ask you first: anything intrusive.', 'The agent reads this file before every task.'],
        html: `
<div class="abs t30 faint hd" style="left:96px;top:150px;letter-spacing:.12em">A SCOPE FILE (example)</div>
<div class="frame f" style="left:96px;top:230px;width:1180px;height:620px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:56px">${sprite('file', 8)}</div><div class="abs h3" style="left:180px;top:70px">scope</div>
  <div class="abs s s0" style="left:60px;top:190px"><span class="t34 mint">in scope</span><br/><span class="t40">only the practice lab</span></div>
  <div class="abs s s1" style="left:60px;top:320px"><span class="t34 rose">off limits</span><br/><span class="t40">everything else</span></div>
  <div class="abs s s2" style="left:60px;top:450px"><span class="t34 amber">ask me first</span><br/><span class="t40">anything intrusive</span></div>
</div>
<div class="abs bt" style="left:1470px;top:330px">${sprite('bot', 18)}</div>
<div class="abs t34 muted rd" style="left:1340px;top:620px;width:480px;text-align:center">reads it before<br/>every task</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a1', 'M1460 460 H1290')}</svg>`,
        js: `
inn('.hd',0.1,{y:0}); inn('.f',T[0]+0.6,{y:0,x:-30});
inn('.s0',T[1]+0.6,{y:0,x:-20}); inn('.s1',T[2]+0.1,{y:0,x:-20}); inn('.s2',T[3]+0.1,{y:0,x:-20});
pop('.bt',T[4]+0.1); draw('.a1',T[4]+0.5,0.6); inn('.rd',T[4]+0.8,{y:0});`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['Then keep yourself in the loop.', 'The agent proposes a step. You read it. You approve it, or you say no.', 'And check its claims against the raw output, because an agent can invent a finding that is not there.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">you approve, you verify</div>
<div class="frame f1" style="left:96px;top:300px;width:440px;height:380px"><div class="stitch"></div>
  <div class="abs" style="left:136px;top:50px">${sprite('bot', 12)}</div>
  <div class="abs t34" style="left:0;width:440px;top:250px;text-align:center">agent proposes<br/>a step</div>
</div>
<div class="frame raised f2" style="left:740px;top:300px;width:440px;height:380px"><div class="stitch"></div>
  <div class="abs" style="left:160px;top:50px">${sprite('person', 12)}</div>
  <div class="abs t34 amber" style="left:0;width:440px;top:250px;text-align:center">you read it</div>
</div>
<div class="abs y0" style="left:1384px;top:320px;display:flex;gap:28px;align-items:center">${sprite('check', 8)}<span class="t40 mint">approve</span></div>
<div class="abs y1" style="left:1384px;top:560px;display:flex;gap:28px;align-items:center">${sprite('cross', 8)}<span class="t40 rose">say no</span></div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a1', 'M546 490 H730')}${arrow('a2', 'M1190 440 L1370 360', C.mint)}${arrow('a3', 'M1190 540 L1370 590', C.rose)}</svg>
<div class="abs vf" style="left:96px;top:750px;display:flex;gap:30px;align-items:center">${sprite('scroll', 5)}<span class="t40">check claims against the <span class="amber">raw output</span></span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.f1',T[1]+0.1,{y:0,x:-30}); draw('.a1',T[1]+1.6,0.5); inn('.f2',T[1]+1.8,{y:20});
draw('.a2',T[1]+2.9,0.5); inn('.y0',T[1]+3.1,{y:0}); draw('.a3',T[1]+4.3,0.5); inn('.y1',T[1]+4.5,{y:0});
inn('.vf',T[2]+0.2,{y:0,x:-20});`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: explicit scope, and you approve.', 'In the lab, you will run an agent inside your machine with a scope file it must follow, and have it summarise your scans.', 'Only ever inside the practice lab, or systems you are allowed to test.'],
        html: `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">Explicit scope.</div>
  <div class="h2 e1 amber" style="margin-top:14px">You approve.</div>
</div>
<div class="abs try" style="left:96px;top:420px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40" style="margin-top:24px">Run an agent in your machine with a scope file<br/>it must follow, and have it summarise your scans.</div>
</div>
<div class="abs rule" style="left:96px;top:690px;display:flex;gap:30px;align-items:center">${sprite('lock', 6)}<span class="t34 muted">only the practice lab, or systems you are allowed to test</span></div>
<div class="abs fin" style="right:120px;top:170px">${sprite('bot', 18)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+1.6,{}); pop('.fin',T[0]+1.6);
inn('.try',T[1],{}); inn('.rule',T[2],{y:0,x:-20});`,
      },
    ],
  };
};
