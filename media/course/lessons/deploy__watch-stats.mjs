// Deploy track, lab 4: Watch your app: logs and stats. Concept video only: no commands, no hostnames, no product UI.
// The log lines and bars are a labelled diagram with example values, not a screen of any product.
// One idea: calls, status codes and latency tell you what to fix next.
export default ({ C, sprite }) => {
  const kicker = 'Deploy 04 · Watch it';
  const mono = "font:500 36px/1 'Geist Mono',monospace;white-space:nowrap";
  const line = (i, t, p, s, ms, col) => `<div class="abs lg lg${i}" style="left:60px;top:${150 + i * 84}px;${mono}"><span style="color:${C.faint}">${t}</span> &nbsp;<span>${p}</span></div>
<div class="abs lg lg${i} st${i}" style="left:760px;top:${150 + i * 84}px;${mono};color:${col}">${s}</div>
<div class="abs lg lg${i} ms${i}" style="left:960px;top:${150 + i * 84}px;${mono};color:${C.muted}">${ms}</div>`;
  const code = (i, left, n, col, t, sub) => `<div class="frame k k${i}" style="left:${left}px;top:300px;width:552px;height:480px"><div class="stitch"></div>
  <div class="abs" style="left:50px;top:60px;color:${col};font:700 100px/1.04 'Geist Mono',monospace">${n}</div>
  <div class="abs h3" style="left:50px;top:230px">${t}</div>
  <div class="abs t30 muted" style="left:50px;top:310px;width:460px">${sub}</div>
</div>`;
  return {
    title: 'Watch your app: logs and stats', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['Your API is live. Now watch it.', 'Nobody tells you when a live app breaks. The numbers do.', 'Three numbers tell you what to fix next: calls, status codes, and latency.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Live apps need watching.</div>
  <div class="h1 l1 amber" style="margin-top:18px">Numbers say what to fix.</div>
</div>
<div class="abs cs" style="left:96px;top:640px;display:flex;gap:30px"><span class="chip c0" style="font-size:40px">calls</span><span class="chip c1" style="font-size:40px">status codes</span><span class="chip c2" style="font-size:40px">latency</span></div>`,
        js: `
type('.l0',T[0]+0.1,0.9); type('.l1',T[1]+2.4,0.9); pop('.c0',T[2]+2.6); pop('.c1',T[2]+3.3); pop('.c2',T[2]+4.6);`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['Every request leaves one line in the log.', 'When it came, which path was called, what the answer was, and how long it took.', 'Count the lines per day, and you know how much your app is used.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">ONE LINE PER REQUEST (diagram, example values)</div>
<div class="frame f" style="left:96px;top:230px;width:1250px;height:620px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:60px;top:60px;letter-spacing:.1em">WHEN &nbsp;&nbsp;&nbsp;&nbsp; PATH</div>
  <div class="abs t30 muted" style="left:760px;top:60px;letter-spacing:.1em">ANSWER</div>
  <div class="abs t30 muted" style="left:960px;top:60px;letter-spacing:.1em">TOOK</div>
  ${line(0, '09:14', '/hello', '200', '41 ms', C.mint)}
  ${line(1, '09:15', '/health', '200', '12 ms', C.mint)}
  ${line(2, '09:15', '/hello', '200', '38 ms', C.mint)}
  ${line(3, '09:17', '/helo', '404', '9 ms', C.amber)}
  ${line(4, '09:20', '/hello', '500', '910 ms', C.rose)}
</div>
<div class="abs cnt" style="left:1410px;top:330px;width:420px"><div class="amber" style="font:700 110px/1 'Geist Mono',monospace">5</div><div class="t34 muted" style="margin-top:14px">calls so far today</div></div>`,
        js: `
inn('.f',T[0]+0.05,{y:0,x:-30}); inn('.lg0',T[0]+1.4,{y:0,x:-20});
inn('.lg1',T[1]+0.2,{y:0,x:-20}); inn('.lg2',T[1]+1.6,{y:0,x:-20}); inn('.lg3',T[1]+3.0,{y:0,x:-20}); inn('.lg4',T[1]+4.6,{y:0,x:-20});
pop('.cnt',T[2]+0.6);`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['Status codes sort the answers.', 'Two hundreds: it worked.', 'Four hundreds: the caller asked for something wrong.', 'Five hundreds: your app broke. Fix those first.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">status codes</div>
${code(0, 96, '2xx', C.mint, 'it worked', 'the answer went back fine')}
${code(1, 684, '4xx', C.amber, 'caller\'s mistake', 'a wrong path or bad input')}
${code(2, 1272, '5xx', C.rose, 'your app broke', 'a bug or a crash')}
<div class="abs fx" style="left:1322px;top:690px"><span class="chip on">fix these first</span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.k0',T[1]-0.1,{}); inn('.k1',T[2]-0.1,{}); inn('.k2',T[3]-0.1,{}); pop('.fx',T[3]+2.0);`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['Latency is how long an answer takes.', { text: 'p50 is the typical request: half are faster than this.', say: 'P fifty is the typical request: half are faster than this.' }, { text: 'p95 is the slow tail: the wait your unluckiest users get.', say: 'P ninety five is the slow tail: the wait your unluckiest users get.' }, 'When the tail is slow, look at the slowest path first.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">LATENCY (diagram, example values)</div>
<div class="frame raised f" style="left:96px;top:240px;width:1728px;height:600px"><div class="stitch"></div>
  <div class="abs" style="left:70px;top:90px;display:flex;align-items:flex-end;gap:14px;height:300px">
    ${[30, 34, 38, 40, 42, 44, 48, 52, 58, 64, 72, 84, 100, 124, 160, 210, 290].map((h, i) => `<div class="br b${i}" style="width:62px;height:${h}px;background:${i === 8 ? C.amber : i === 15 ? C.rose : C.line};transform-origin:bottom"></div>`).join('')}
  </div>
  <div class="abs t30 muted ax" style="left:70px;top:410px">each bar: one request, fastest to slowest</div>
  <div class="abs p50" style="left:590px;top:470px"><span class="chip on">p50</span> <span class="t34" style="margin-left:14px">typical</span></div>
  <div class="abs p95" style="left:1120px;top:470px"><span class="chip" style="background:${C.rose};color:${C.bg}">p95</span> <span class="t34" style="margin-left:14px">the slow tail</span></div>
</div>`,
        js: `
inn('.f',T[0]+0.05,{y:0}); tl.fromTo(q('.br'),{scaleY:0},{scaleY:1,duration:0.4,ease:'power2.out',stagger:0.05},T[0]+0.6); inn('.ax',T[0]+1.6,{y:0});
pop('.p50',T[1]+0.2); bump('.b8',T[1]+0.3); pop('.p95',T[2]+0.2); bump('.b15',T[2]+0.3); bump('.b15',T[3]+1.6); bump('.b16',T[3]+1.8);`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: calls, codes and latency. They tell you what to fix next.', 'In the lab, read a week of them for your own app.', 'Then pick one thing to fix.'],
        html: `
<div class="abs" style="left:96px;top:170px">
  <div class="h2 e0">Calls. Codes. Latency.</div>
  <div class="h2 e1 amber" style="margin-top:14px">They tell you what to fix next.</div>
</div>
<div class="abs lab" style="left:96px;top:470px;width:1300px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40 lb0" style="margin-top:26px">Read a week of calls, status codes and latency</div>
  <div class="t40 lb1" style="margin-top:14px">for the app you deployed.</div>
  <div class="pk" style="margin-top:36px"><span class="chip on">then pick one thing to fix</span></div>
</div>
<div class="abs fin" style="right:130px;top:420px">${sprite('scroll', 16)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.6,{}); pop('.fin',T[0]+2.6);
inn('.lab',T[1],{}); pop('.pk',T[2]+0.2);`,
      },
    ],
  };
};
