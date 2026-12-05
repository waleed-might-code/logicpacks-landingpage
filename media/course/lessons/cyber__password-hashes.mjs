// Cyber 06: Password hashes with John the Ripper. Concept video only (no commands, no hostnames, no recordings):
// the lab steps are not final yet. One idea: a site stores hashes, not passwords; weak passwords and fast hashes fall.
export default ({ C, sprite }) => {
  const kicker = 'Cyber 06 · Password hashes';
  const row = (cls, x, y, s, main, sub) => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;display:flex;gap:30px;align-items:center">${s}<span class="t40">${main}${sub ? `<br/><span class="t34 muted">${sub}</span>` : ''}</span></div>`;
  const arrow = (cls, d, col = C.amber) => `<path class="${cls}" d="${d}" fill="none" stroke="${col}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  return {
    title: 'Password hashes with John the Ripper', kicker,
    scenes: [
      {
        id: 's1', label: '01 / 05',
        vo: ['A good site never stores your password.', 'It stores a hash: a one-way scramble of it.', 'The same password always gives the same hash, but you cannot run a hash backwards.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Sites store hashes,</div>
  <div class="h1 l1 amber" style="margin-top:18px">not passwords.</div>
</div>
<div class="abs k" style="left:140px;top:600px">${sprite('key', 14)}</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a0', 'M410 656 H640')}</svg>
<div class="abs hx" style="left:690px;top:612px"><span class="chip" style="font-size:40px;padding:24px 34px">5f4dcc3b5aa7...</span></div>
<div class="abs t34 muted lb0" style="left:140px;top:740px">your password</div>
<div class="abs t34 muted lb1" style="left:690px;top:740px">its hash: a one-way scramble</div>
<div class="abs no" style="left:1330px;top:610px;display:flex;gap:26px;align-items:center">${sprite('cross', 8)}<span class="t40 rose">no way back</span></div>`,
        js: `
type('.l0',T[0]+0.1,0.9); type('.l1',T[0]+1.4,0.7); pop('.k',T[0]+0.6); inn('.lb0',T[0]+0.9,{y:0});
draw('.a0',T[1]+0.3,0.6); pop('.hx',T[1]+0.8); inn('.lb1',T[1]+1.2,{y:0});
inn('.no',T[2]+2.6,{y:0,x:-20});`,
      },
      {
        id: 's2', label: '02 / 05',
        vo: ['At login, the site hashes what you typed, and compares the two hashes.', 'If they match, you are in.', 'So when a database leaks, the attacker gets hashes, not passwords.'],
        html: `
<div class="abs t30 faint hd" style="left:96px;top:150px;letter-spacing:.12em">HOW LOGIN WORKS (diagram)</div>
<div class="frame f1" style="left:96px;top:250px;width:440px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:160px;top:60px">${sprite('person', 12)}</div>
  <div class="abs t34" style="left:0;width:440px;top:250px;text-align:center">you type a password</div>
</div>
<div class="frame raised f2" style="left:740px;top:250px;width:440px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:136px;top:66px">${sprite('chip', 12)}</div>
  <div class="abs t34 amber" style="left:0;width:440px;top:250px;text-align:center">hash function</div>
  <div class="abs t30 muted" style="left:0;width:440px;top:306px;text-align:center">one way only</div>
</div>
<div class="frame f3" style="left:1384px;top:250px;width:440px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:136px;top:56px">${sprite('server', 12)}</div>
  <div class="abs t34" style="left:0;width:440px;top:250px;text-align:center">stored hash</div>
  <div class="abs t30 mint mt" style="left:0;width:440px;top:306px;text-align:center">match: you are in</div>
</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a1', 'M546 450 H730')}${arrow('a2', 'M1190 450 H1374')}</svg>
<div class="abs t30 amber c2" style="left:1190px;width:184px;top:396px;text-align:center">compare</div>
<div class="abs lk" style="left:300px;top:730px;display:flex;gap:30px;align-items:center">${sprite('cross', 7)}<span class="t40">a leak gives hashes, <span class="amber">not passwords</span></span></div>`,
        js: `
inn('.hd',0.1,{y:0}); inn('.f1',T[0]+0.2,{y:0,x:-30}); draw('.a1',T[0]+1.0,0.6); inn('.f2',T[0]+1.2,{y:20});
draw('.a2',T[0]+3.0,0.6); inn('.c2',T[0]+3.1,{y:0}); inn('.f3',T[0]+3.3,{y:0,x:30}); hide('.mt'); tl.to(q('.mt'),{opacity:1,duration:0.3},T[1]+0.3);
inn('.lk',T[2]+1.0,{y:0,x:-20});`,
      },
      {
        id: 's3', label: '03 / 05',
        vo: ['But a hash can be guessed.', 'A cracking tool takes a wordlist of common passwords, hashes each guess, and compares it with the leaked hash.', 'A match means the password is found.', 'A tool like John the Ripper does exactly this, millions of times a second.'],
        html: `
<div class="abs h3 rose hd" style="left:96px;top:160px">how cracking works</div>
<div class="frame f1" style="left:96px;top:280px;width:520px;height:540px"><div class="stitch"></div>
  <div class="abs t30 faint" style="left:50px;top:44px;letter-spacing:.12em">WORDLIST (examples)</div>
  <div class="abs t40 g g0" style="left:50px;top:120px">123456</div>
  <div class="abs t40 g g1" style="left:50px;top:200px">qwerty</div>
  <div class="abs t40 g g2" style="left:50px;top:280px">password</div>
  <div class="abs t40 g g3 faint" style="left:50px;top:360px">letmein</div>
  <div class="abs t40 g g4 faint" style="left:50px;top:440px">...</div>
</div>
<div class="frame raised f2" style="left:740px;top:340px;width:420px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:126px;top:66px">${sprite('chip', 12)}</div>
  <div class="abs t34 amber" style="left:0;width:420px;top:250px;text-align:center">hash each guess</div>
</div>
<div class="frame f3" style="left:1284px;top:280px;width:540px;height:540px"><div class="stitch"></div>
  <div class="abs t30 faint" style="left:50px;top:44px;letter-spacing:.12em">LEAKED HASH</div>
  <div class="abs t40" style="left:50px;top:120px">5f4dcc3b5aa7...</div>
  <div class="abs r r0" style="left:50px;top:230px;display:flex;gap:24px;align-items:center">${sprite('cross', 6)}<span class="t34 muted">no match</span></div>
  <div class="abs r r1" style="left:50px;top:310px;display:flex;gap:24px;align-items:center">${sprite('cross', 6)}<span class="t34 muted">no match</span></div>
  <div class="abs r r2" style="left:50px;top:390px;display:flex;gap:24px;align-items:center">${sprite('check', 6)}<span class="t40 mint">match: "password"</span></div>
</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080">${arrow('a1', 'M626 540 H730')}${arrow('a2', 'M1170 540 H1274')}</svg>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.f1',T[1]+0.3,{y:0,x:-30}); inn('.f2',T[1]+2.8,{y:20}); draw('.a1',T[1]+2.6,0.5);
draw('.a2',T[1]+4.4,0.5); inn('.f3',T[1]+4.6,{y:0,x:30});
bump('.g0',T[1]+5.6); inn('.r0',T[1]+5.8,{y:0}); bump('.g1',T[1]+6.6); inn('.r1',T[1]+6.8,{y:0});
bump('.g2',T[2]+0.1); color('.g2',T[2]+0.1,'${C.mint}'); inn('.r2',T[2]+0.4,{y:0});`,
      },
      {
        id: 's4', label: '04 / 05',
        vo: ['Two things decide how long a hash holds.', { text: 'Old, fast hashes like MD5 let an attacker try billions of guesses.', say: 'Old, fast hashes like M D five let an attacker try billions of guesses.' }, { text: 'Modern ones like bcrypt and argon2 are slow on purpose, and add a salt, so the same password never hashes the same way twice.', say: 'Modern ones like bee crypt and argon two are slow on purpose, and add a salt, so the same password never hashes the same way twice.' }, 'And a long, uncommon password is not in any wordlist.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">what makes a hash hold</div>
<div class="frame g0" style="left:96px;top:290px;width:830px;height:420px"><div class="stitch"></div>
  <div class="abs" style="left:64px;top:64px">${sprite('cross', 12)}</div>
  <div class="abs h3 rose" style="left:220px;top:70px">fast hashes</div>
  <div class="abs t34 muted" style="left:220px;top:140px">MD5 · SHA-1</div>
  <div class="abs t34" style="left:64px;top:250px">billions of guesses,<br/>cracked quickly</div>
</div>
<div class="frame g1" style="left:994px;top:290px;width:830px;height:420px"><div class="stitch"></div>
  <div class="abs" style="left:64px;top:60px">${sprite('lock', 10)}</div>
  <div class="abs h3 mint" style="left:220px;top:70px">slow, salted hashes</div>
  <div class="abs t34 muted" style="left:220px;top:140px">bcrypt · argon2</div>
  <div class="abs t34" style="left:64px;top:250px">slow on purpose, and the salt<br/>makes every hash different</div>
</div>
<div class="abs pw" style="left:96px;top:760px;display:flex;gap:30px;align-items:center">${sprite('check', 7)}<span class="t40">a long, uncommon password <span class="muted">is in no wordlist</span></span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.g0',T[1]+0.1,{}); inn('.g1',T[2]+0.1,{}); inn('.pw',T[3]+0.2,{y:0,x:-20});`,
      },
      {
        id: 's5', label: '05 / 05', tail: 1.8,
        vo: ['So: weak passwords fall. Slow, salted hashes hold.', { text: 'In the lab, you will crack a set of weak practice hashes with a wordlist, then see why bcrypt holds up.', say: 'In the lab, you will crack a set of weak practice hashes with a wordlist, then see why bee crypt holds up.' }, 'Only crack hashes you own, or are allowed to test.'],
        html: `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">Weak passwords fall.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Slow, salted hashes hold.</div>
</div>
<div class="abs try" style="left:96px;top:420px">
  <div class="t34 muted"><span class="amber">[</span> IN THE LAB <span class="amber">]</span></div>
  <div class="t40" style="margin-top:24px">Crack the weak practice hashes with a wordlist,<br/>then see why bcrypt holds up.</div>
</div>
<div class="abs rule" style="left:96px;top:690px;display:flex;gap:30px;align-items:center">${sprite('lock', 6)}<span class="t34 muted">only hashes you own, or are allowed to test</span></div>
<div class="abs fin" style="right:120px;top:170px">${sprite('lock', 20)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+1.8,{}); pop('.fin',T[0]+1.8);
inn('.try',T[1],{}); inn('.rule',T[2],{y:0,x:-20});`,
      },
    ],
  };
};
