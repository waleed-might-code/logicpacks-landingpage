// Cyber 08: Writing a security report. Concept video only (no commands, no hostnames, no recordings).
// One idea: a finding is worth what the developer can reproduce and fix from your report.
export default ({ C, sprite }) => {
  const kicker = 'Cyber 08 · Writing a report';
  const part = (cls, y, name, sub) => `<div class="abs ${cls}" style="left:60px;top:${y}px;display:flex;gap:26px;align-items:baseline"><span class="t40">${name}</span><span class="t30 muted">${sub}</span></div>`;
  return {
    title: 'Writing a security report', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['Clients and bug bounty programs pay for clear reports, not for scans.', 'A finding only counts when someone can understand it, and fix it.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">A scan is not a result.</div>
  <div class="h1 l1 amber" style="margin-top:18px">A clear report is.</div>
</div>
<div class="abs sc" style="left:150px;top:590px">${sprite('scroll', 16)}</div>
<div class="abs t40 muted lb" style="left:460px;top:650px">understood, <span style="color:${C.text}">then fixed</span></div>`,
        js: `
type('.l0',T[0]+0.1,0.9); type('.l1',T[0]+2.2,0.8); pop('.sc',T[0]+2.4); inn('.lb',T[1]+1.6,{y:0,x:-20});`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['A good report has six short parts.', 'A title that names the bug and where it is.', 'A severity. A one paragraph summary.', 'Steps to reproduce it.', 'The impact, in plain words.', 'And how to fix it.'],
        html: `
<div class="abs t30 faint hd" style="left:96px;top:150px;letter-spacing:.12em">THE PARTS OF A REPORT (diagram)</div>
<div class="abs dc" style="left:120px;top:330px">${sprite('scroll', 22)}</div>
<div class="frame f" style="left:560px;top:220px;width:1264px;height:640px"><div class="stitch"></div>
  ${part('p0', 60, '1 &nbsp;title', 'the bug, and where it is')}
  ${part('p1', 152, '2 &nbsp;severity', 'how bad, honestly')}
  ${part('p2', 244, '3 &nbsp;summary', 'one paragraph')}
  ${part('p3', 336, '4 &nbsp;steps to reproduce', 'numbered, exact')}
  ${part('p4', 428, '5 &nbsp;impact', 'what an attacker gains')}
  ${part('p5', 520, '6 &nbsp;fix', 'what to change')}
</div>`,
        js: `
inn('.hd',0.1,{y:0}); pop('.dc',T[0]+0.2); inn('.f',T[0]+0.4,{y:0,x:30});
inn('.p0',T[1]+0.1,{y:0,x:-24}); inn('.p1',T[2]+0.1,{y:0,x:-24}); inn('.p2',T[2]+1.3,{y:0,x:-24}); inn('.p3',T[3]+0.1,{y:0,x:-24}); inn('.p4',T[4]+0.1,{y:0,x:-24}); inn('.p5',T[5]+0.1,{y:0,x:-24});
color('.p3 .t40',T[3]+0.4,'${C.amber}');`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['The steps matter most.', 'A vague report says: the site can be hacked.', 'A useful one says which page, which field, what you sent, and what came back.', 'If the developer can repeat it in five minutes, it gets fixed.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">steps the developer can repeat</div>
<div class="frame g0" style="left:96px;top:290px;width:760px;height:460px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:60px">${sprite('cross', 10)}</div>
  <div class="abs h3 rose" style="left:190px;top:66px">vague</div>
  <div class="abs t40" style="left:60px;top:220px">"The site can<br/>be hacked."</div>
</div>
<div class="frame g1" style="left:924px;top:290px;width:900px;height:460px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:66px">${sprite('check', 9)}</div>
  <div class="abs h3 mint" style="left:200px;top:66px">useful</div>
  <div class="abs t34 u u0" style="left:60px;top:176px">1 &nbsp;which page</div>
  <div class="abs t34 u u1" style="left:60px;top:240px">2 &nbsp;which field</div>
  <div class="abs t34 u u2" style="left:60px;top:304px">3 &nbsp;what you sent</div>
  <div class="abs t34 u u3" style="left:60px;top:368px">4 &nbsp;what came back <span class="muted">+ a screenshot</span></div>
</div>
<div class="abs fv" style="left:96px;top:790px"><span class="chip on">repeatable in five minutes</span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.g0',T[1]+0.1,{}); inn('.g1',T[2]+0.1,{});
inn('.u0',T[2]+1.2,{y:0,x:-20}); inn('.u1',T[2]+2.2,{y:0,x:-20}); inn('.u2',T[2]+3.2,{y:0,x:-20}); inn('.u3',T[2]+4.4,{y:0,x:-20});
pop('.fv',T[3]+1.6);`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['Then say why it matters.', 'Impact is what an attacker could do: read every user record, or log in as someone else.', 'Rate the severity honestly. Overstating it costs you trust.', 'And name the fix, so the developer knows where to start.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">impact, severity, fix</div>
<div class="frame c c0" style="left:96px;top:290px;width:540px;height:440px"><div class="stitch"></div>
  <div class="abs" style="left:50px;top:56px">${sprite('person', 9)}</div><div class="abs h3 amber" style="left:170px;top:70px">impact</div>
  <div class="abs t34" style="left:50px;top:210px">what an attacker<br/>could actually do</div></div>
<div class="frame c c1" style="left:690px;top:290px;width:540px;height:440px"><div class="stitch"></div>
  <div class="abs t30 faint" style="left:50px;top:60px;letter-spacing:.12em">SEVERITY</div>
  <div class="abs" style="left:50px;top:120px;display:flex;gap:12px"><span class="chip" style="font-size:26px;padding:12px 16px">low</span><span class="chip" style="font-size:26px;padding:12px 16px">medium</span><span class="chip on" style="font-size:26px;padding:12px 16px">high</span></div>
  <div class="abs t34" style="left:50px;top:230px">rate it honestly:<br/>overstating<br/>costs trust</div></div>
<div class="frame c c2" style="left:1284px;top:290px;width:540px;height:440px"><div class="stitch"></div>
  <div class="abs" style="left:50px;top:66px">${sprite('check', 9)}</div><div class="abs h3 mint" style="left:180px;top:70px">fix</div>
  <div class="abs t34" style="left:50px;top:210px">name the change,<br/>so they know where<br/>to start</div></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.c0',T[1]+0.1,{}); inn('.c1',T[2]+0.1,{}); inn('.c2',T[3]+0.1,{});`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: a finding nobody can reproduce does not get fixed.', { text: 'In the lab, you will write a short report for the SQL injection you found in lesson four.', say: 'In the lab, you will write a short report for the sequel injection you found in lesson four.' }],
        html: `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">If they cannot reproduce it,</div>
  <div class="h2 e1 amber" style="margin-top:14px">it does not get fixed.</div>
</div>
<div class="abs try" style="left:96px;top:420px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40" style="margin-top:24px">Write a short report for the SQL injection<br/>you found in lesson 4.</div>
</div>
<div class="abs fin" style="right:120px;top:400px">${sprite('scroll', 18)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.2,{}); inn('.try',T[1],{}); pop('.fin',T[1]+0.4);`,
      },
    ],
  };
};
