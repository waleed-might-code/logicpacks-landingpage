// Cyber 07: Metasploit basics against the lab target. Concept video only (no commands, no hostnames, no recordings,
// no drawn tool UI): the lab steps are not final yet. One idea: Metasploit is an organised toolbox for known
// weaknesses; its scanners and database are useful long before any exploit.
export default ({ C, sprite }) => {
  const kicker = 'Cyber 07 · Metasploit basics';
  const arrow = (cls, d, col = C.amber) => `<path class="${cls}" d="${d}" fill="none" stroke="${col}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  const M = 'Metta sploit';
  return {
    title: 'Metasploit basics against the lab target', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: [{ text: 'Metasploit is the standard framework for testing known vulnerabilities.', say: `${M} is the standard framework for testing known vulnerabilities.` }, 'Think of it as a big, organised toolbox.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Metasploit:</div>
  <div class="h1 l1 amber" style="margin-top:18px">an organised toolbox.</div>
</div>
<div class="abs bx" style="left:150px;top:590px">${sprite('box', 16)}</div>
<div class="abs t40 muted lb" style="left:440px;top:640px">for testing <span style="color:${C.text}">known</span> weaknesses</div>`,
        js: `
type('.l0',T[0]+0.1,0.6); type('.l1',T[1]+0.6,0.9); pop('.bx',T[0]+1.0); inn('.lb',T[0]+2.6,{y:0,x:-20});`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['Inside are thousands of small modules.', 'Scanners look at a target and report what they see.', 'Exploits use one known weakness.', 'Payloads are what runs after an exploit works.', 'And a database remembers every host and service you find.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">what is in the toolbox</div>
<div class="frame m m0" style="left:96px;top:290px;width:540px;height:250px"><div class="stitch"></div>
  <div class="abs" style="left:50px;top:60px">${sprite('globe', 9)}</div><div class="abs h3 mint" style="left:180px;top:56px">scanners</div>
  <div class="abs t34 muted" style="left:180px;top:130px">look and report</div></div>
<div class="frame m m1" style="left:690px;top:290px;width:540px;height:250px"><div class="stitch"></div>
  <div class="abs" style="left:50px;top:60px">${sprite('key', 6)}</div><div class="abs h3 amber" style="left:180px;top:56px">exploits</div>
  <div class="abs t34 muted" style="left:180px;top:130px">use one known<br/>weakness</div></div>
<div class="frame m m2" style="left:1284px;top:290px;width:540px;height:250px"><div class="stitch"></div>
  <div class="abs" style="left:50px;top:56px">${sprite('rocket', 9)}</div><div class="abs h3 rose" style="left:180px;top:56px">payloads</div>
  <div class="abs t34 muted" style="left:180px;top:130px">what runs after</div></div>
<div class="frame raised m3" style="left:96px;top:590px;width:1728px;height:220px"><div class="stitch"></div>
  <div class="abs" style="left:60px;top:50px">${sprite('server', 9)}</div><div class="abs h3" style="left:230px;top:50px">the database</div>
  <div class="abs t34 muted" style="left:230px;top:124px">remembers every host and service you find</div></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.m0',T[1]+0.1,{}); inn('.m1',T[2]+0.1,{}); inn('.m2',T[3]+0.1,{}); inn('.m3',T[4]+0.2,{});`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['Every module works the same way.', 'Search for it. Set its options, like which target and which port. Run it. Then read the result.', 'Learn that loop once, and you can use any module.'],
        html: `
<div class="abs t30 faint hd" style="left:96px;top:150px;letter-spacing:.12em">ONE LOOP FOR EVERY MODULE (diagram)</div>
<div class="frame st s0" style="left:96px;top:330px;width:380px;height:300px"><div class="stitch"></div><div class="abs h2 faint" style="left:50px;top:44px">1</div><div class="abs h3" style="left:50px;top:150px">search</div><div class="abs t30 muted" style="left:50px;top:220px">find the module</div></div>
<div class="frame st s1" style="left:545px;top:330px;width:380px;height:300px"><div class="stitch"></div><div class="abs h2 faint" style="left:50px;top:44px">2</div><div class="abs h3" style="left:50px;top:150px">set</div><div class="abs t30 muted" style="left:50px;top:220px">its options</div></div>
<div class="frame st s2" style="left:994px;top:330px;width:380px;height:300px"><div class="stitch"></div><div class="abs h2 faint" style="left:50px;top:44px">3</div><div class="abs h3 amber" style="left:50px;top:150px">run</div><div class="abs t30 muted" style="left:50px;top:220px">one job</div></div>
<div class="frame st s3" style="left:1444px;top:330px;width:380px;height:300px"><div class="stitch"></div><div class="abs h2 faint" style="left:50px;top:44px">4</div><div class="abs h3 mint" style="left:50px;top:150px">read</div><div class="abs t30 muted" style="left:50px;top:220px">saved for later</div></div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a0', 'M480 480 H541')}${arrow('a1', 'M929 480 H990')}${arrow('a2', 'M1378 480 H1440')}</svg>
<div class="abs t40 lp" style="left:96px;top:710px">learn the loop once, <span class="amber">use any module</span></div>`,
        js: `
inn('.hd',0.1,{y:0}); inn('.s0',T[1]+0.05,{}); draw('.a0',T[1]+1.2,0.4); inn('.s1',T[1]+1.4,{}); draw('.a1',T[1]+5.2,0.4); inn('.s2',T[1]+5.4,{}); draw('.a2',T[1]+6.3,0.4); inn('.s3',T[1]+6.5,{});
inn('.lp',T[2]+0.2,{y:0,x:-20});`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['Start with scanners, long before any exploit.', 'A scanner can fingerprint a web server: which software it runs, and which version.', 'The version tells you which known weaknesses could apply.', 'That is what you record.'],
        html: `
<div class="abs h3 mint hd" style="left:96px;top:160px">scanners first</div>
<div class="frame f1" style="left:96px;top:300px;width:440px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:136px;top:56px">${sprite('globe', 14)}</div>
  <div class="abs t34 amber" style="left:0;width:440px;top:250px;text-align:center">a scanner module</div>
  <div class="abs t30 muted" style="left:0;width:440px;top:306px;text-align:center">looks only</div>
</div>
<div class="frame f2" style="left:740px;top:300px;width:440px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:136px;top:56px">${sprite('server', 12)}</div>
  <div class="abs t34" style="left:0;width:440px;top:250px;text-align:center">a web server</div>
  <div class="abs t30 muted" style="left:0;width:440px;top:306px;text-align:center">in the practice lab</div>
</div>
<div class="frame raised f3" style="left:1384px;top:260px;width:440px;height:480px"><div class="stitch"></div>
  <div class="abs t30 faint" style="left:44px;top:44px;letter-spacing:.12em">FINGERPRINT</div>
  <div class="abs t34 r0" style="left:44px;top:120px">which software</div>
  <div class="abs t34 r1" style="left:44px;top:190px">which version</div>
  <div class="abs t34 amber r2" style="left:44px;top:280px">known weaknesses<br/>for that version</div>
  <div class="abs r3" style="left:44px;top:400px"><span class="chip on" style="font-size:28px">record it</span></div>
</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a1', 'M546 500 H730')}${arrow('a2', 'M1190 500 H1374', C.mint)}</svg>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.f1',T[0]+0.3,{y:0,x:-30}); draw('.a1',T[1]+0.6,0.6); inn('.f2',T[1]+0.9,{y:20});
draw('.a2',T[1]+2.4,0.6); inn('.f3',T[1]+2.6,{y:0,x:30}); inn('.r0',T[1]+3.0,{y:0}); inn('.r1',T[1]+4.6,{y:0});
inn('.r2',T[2]+0.4,{y:0}); pop('.r3',T[3]+0.2);`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: search, set, run, read. Scanners first.', 'In the lab, you will fingerprint the web servers on the practice target, and record the results.', 'Only point it at the practice lab, or at systems you are allowed to test.'],
        html: `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">Search, set, run, read.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Scanners first.</div>
</div>
<div class="abs try" style="left:96px;top:420px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40" style="margin-top:24px">Fingerprint the web servers on the practice target,<br/>and record the results.</div>
</div>
<div class="abs rule" style="left:96px;top:690px;display:flex;gap:30px;align-items:center">${sprite('lock', 6)}<span class="t34 muted">only the practice lab, or systems you are allowed to test</span></div>
<div class="abs fin" style="right:120px;top:170px">${sprite('box', 18)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.6,{}); pop('.fin',T[0]+2.6);
inn('.try',T[1],{}); inn('.rule',T[2],{y:0,x:-20});`,
      },
    ],
  };
};
