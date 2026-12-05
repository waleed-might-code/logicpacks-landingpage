// Lesson 11: Prompting and reviewing agent work: verify, don't trust.
// One idea: an agent saying "done" is a claim; you check it. Prompt like a manager, review like it is someone
// else's code, restart when it goes in circles.
// Recording (real, 2026-12-05): rec/d-review.mp4 = git + logicpacks 1.0.21 (uvx logicpacks@latest) in a throwaway
// copy of the demo project (/tmp/lpC-notes, HOME=/tmp/lpC-home). The .env holds an obviously fake key that is never
// shown on screen; the hook prints only "sk-…000". Tape: media/course/tapes/d-review.tape (state set up by tapes/d-setup.sh).
// The prompt card and the diff list are diagrams (examples), not screenshots.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 11 · Prompt and review';
  const rules = ['one task at a time', 'say what done means', 'plan first on anything big', 'give context'];
  const checks = [['read the diff', 'files it should not have touched?'], ['run the app yourself', 'click through the change'], ['run the tests', 'ask for one for the bug it fixed'], ['watch for invented things', 'functions, packages, API fields']];
  return {
    slug: 'prompt-and-review', title: 'Prompting and reviewing agent work: verify, don\'t trust', kicker,
    clips: {
      hook: { src: 'rec/d-review.mp4', cuts: [[0.3, 2.3, 0.7], [2.3, 5.0, 1], [5.0, 9.4, 1.3], [9.4, 13.0, 3], [13.0, 17.3, 1.3], [17.3, 20.0, 2], [20.0, 25.2, 1.5], [25.2, 33.5, 2.2], [33.5, 37.4, 1.3]] },
    },
    figClips: [{ name: 'fig-hook', clip: 'hook', after: 'try', alt: 'Screen recording of a real terminal session: git diff --stat shows one changed file, logicpacks scan --install-hook installs a pre-commit hook, a commit that includes a .env file with a key is blocked by the hook, and after the file is taken out of the commit and added to .gitignore the commit goes through.', caption: 'A real session: the hook from logicpacks scan --install-hook blocks a commit that carries a key, then lets the clean commit through.' }],
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: ['An agent saying "done" is a claim. Your job is to check it.', 'Read the diff. Run the app. Run the tests.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0 muted">"Done" is a claim.</div>
  <div class="h1 l1 amber" style="margin-top:18px">Your job is to check it.</div>
</div>
<div class="abs bt" style="left:150px;top:560px;display:flex;align-items:center;gap:36px">${sprite('bot', 16)}<span class="chip dn" style="font-size:40px;padding:22px 30px">done!</span></div>
<div class="abs" style="left:820px;top:548px">
  ${['read the diff', 'run the app', 'run the tests'].map((t, i) => `<div class="ck ck${i} t40" style="display:flex;gap:26px;align-items:center;margin-top:${i ? 34 : 0}px">${sprite('check', 6)}<span>${t}</span></div>`).join('')}
</div>`,
        js: `
type('.l0',T[0]+0.1,1.0); inn('.bt',T[0]+0.4,{}); pop('.dn',T[0]+0.9);
type('.l1',T[0]+2.3,1.0);
[0.0,1.0,1.95].forEach((o,i)=>inn('.ck'+i,T[1]+o,{y:0,x:-24}));`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: ['Start with the prompt. Prompt like a good manager.', 'One task at a time, small enough to review in a few minutes.', 'Say what done means.', 'Ask for a plan first on anything big.', 'And give context: the file, the error message, a screenshot.'],
        html: `
<div class="frame f" style="left:96px;top:170px;width:800px;height:700px"><div class="stitch"></div>
  <div class="abs h3 amber" style="left:60px;top:54px">prompt like a manager</div>
  ${rules.map((t, i) => `<div class="abs rl rl${i} t40" style="left:60px;top:${190 + i * 118}px;display:flex;gap:26px;align-items:center"><span class="amber">0${i + 1}</span><span>${t}</span></div>`).join('')}
</div>
<div class="frame raised pc" style="left:944px;top:170px;width:880px;height:700px">
  <div class="abs t30 muted" style="left:50px;top:44px;letter-spacing:.12em">YOUR PROMPT <span class="faint">(example)</span></div>
  <div class="abs t34 pr pr0" style="left:50px;top:130px"><span class="amber">&gt;</span> One task: fix the signup form.</div>
  <div class="abs t34 pr pr1" style="left:50px;top:240px">Done means: it rejects an empty<br/>email and the test passes.</div>
  <div class="abs t34 pr pr2" style="left:50px;top:400px">Show me your plan first.</div>
  <div class="abs t34 pr pr3" style="left:50px;top:510px">Context: signup.js, the error<br/>message, a screenshot.</div>
</div>`,
        js: `
inn('.f',T[0],{}); inn('.pc',T[0]+1.4,{});
for(let i=0;i<4;i++){ inn('.rl'+i,T[i+1]+0.05,{y:0,x:-24}); inn('.pr'+i,T[i+1]+0.5,{y:14}); }`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['Then review it like it is someone else\'s code.', 'Read the diff, and look for files it should not have touched.', 'Run the app yourself, and click through the change.', 'Run the tests, and ask it to add one for the bug it fixed.', 'And watch for invented things: functions, packages or API fields that do not exist.'],
        html: `
<div class="frame f" style="left:96px;top:170px;width:880px;height:700px"><div class="stitch"></div>
  <div class="abs h3 mint" style="left:60px;top:54px">review like a stranger wrote it</div>
  ${checks.map(([t, sub], i) => `<div class="abs ci ci${i}" style="left:60px;top:${170 + i * 124}px;display:flex;gap:26px;align-items:center">${sprite('check', 5)}<div><div class="t34">${t}</div><div class="t30 muted" style="margin-top:4px">${sub}</div></div></div>`).join('')}
</div>
<div class="frame raised df" style="left:1024px;top:170px;width:800px;height:700px">
  <div class="abs t30 muted" style="left:50px;top:44px;letter-spacing:.12em">THE DIFF <span class="faint">(example)</span></div>
  <div class="abs d0 t34" style="left:50px;top:130px">src/signup.js <span class="mint">+12</span> <span class="rose">-3</span></div>
  <div class="abs d1 t34" style="left:50px;top:210px">tests/signup.test.js <span class="mint">+18</span></div>
  <div class="abs d2 t34" style="left:50px;top:290px;display:flex;gap:20px;align-items:center"><span class="rose">migrations/001.sql</span>${sprite('cross', 4)}</div>
  <div class="abs d2 t30 rose" style="left:50px;top:344px">why did it touch this?</div>
  <div class="abs d3 t30 muted" style="left:50px;top:470px">import { autoFix } from</div>
  <div class="abs d3 t30 rose" style="left:50px;top:516px;display:flex;gap:20px;align-items:center">'a-package-that-does-not-exist' ${sprite('cross', 4)}</div>
  <div class="abs d4 t30 mint" style="left:50px;top:640px;display:flex;gap:18px;align-items:center">${sprite('check', 4)} tests pass</div>
</div>`,
        js: `
inn('.f',T[0],{}); inn('.df',T[0]+0.6,{}); hide('.d0'); hide('.d1'); hide('.d2'); hide('.d3'); hide('.d4');
for(let i=0;i<4;i++) inn('.ci'+i,T[i+1]+0.05,{y:0,x:-24});
tl.to(q('.d0'),{opacity:1,duration:0.3},T[1]+0.3); tl.to(q('.d1'),{opacity:1,duration:0.3},T[1]+0.6); tl.to(q('.d2'),{opacity:1,duration:0.3},T[1]+1.9);
tl.to(q('.d4'),{opacity:1,duration:0.3},T[3]+0.4);
tl.to(q('.d3'),{opacity:1,duration:0.3},T[4]+1.6);`,
      },
      {
        id: 's4', label: '04 / 06', at: [0, 4.6, 8.4, 13.2, 19.2], min: 26.4,
        vo: ['And never let a key end up in a commit. Here is a real repo.', 'git diff stat shows what the agent changed.', 'One command installs a hook that scans every commit.', { text: 'This commit carries a .env file with a key in it. The hook refuses it.', say: 'This commit carries a dot env file with a key in it. The hook refuses it.' }, 'Take the file out of the commit, and it goes through.'],
        html: `
<div class="win w" style="left:320px;top:128px;width:1280px;height:784px"><div class="bar"><b>REC</b> &nbsp;real session · git + logicpacks scan · waiting sped up</div>
<video id="s4-v" class="clip" muted playsinline src="assets/rec/hook.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.hook}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: ['When the agent goes in circles, stop it.', 'Undo with git, write down what you learned in the prompt, and start a fresh session.', 'A clean start with a better prompt beats ten corrections.'],
        html: `
<div class="abs t34 rose cl" style="left:96px;top:190px;letter-spacing:.08em">GOING IN CIRCLES</div>
<div class="abs" style="left:96px;top:260px;display:flex;gap:16px;flex-wrap:wrap;width:900px">
  ${Array.from({ length: 10 }, (_, i) => `<span class="chip fx fx${i}" style="color:${C.rose}">fix ${i + 1}</span>`).join('')}
</div>
<div class="abs tired" style="left:1620px;top:210px">${sprite('bot', 12)}</div>
<div class="abs stop" style="left:96px;top:480px"><span class="chip on" style="font-size:40px;padding:22px 30px">stop</span></div>
<div class="abs" style="left:96px;top:620px;display:flex;gap:28px;align-items:center">
  <span class="chip st st0" style="font-size:38px;padding:22px 28px">undo with git</span><span class="t40 amber st st1">&gt;&gt;</span>
  <span class="chip st st2" style="font-size:38px;padding:22px 28px">better prompt</span><span class="t40 amber st st3">&gt;&gt;</span>
  <span class="chip st st4" style="font-size:38px;padding:22px 28px">fresh session</span><span class="st st5">${sprite('check', 7)}</span>
</div>`,
        js: `
inn('.cl',T[0],{y:0}); pop('.tired',T[0]+0.2); pop('.fx',T[0]+0.3,{s:0.14,d:0.25});
pop('.stop',T[0]+2.0); dim('.fx,.cl,.tired',T[0]+2.3,0.5);
pop('.st0',T[1]+0.1); inn('.st1',T[1]+1.0,{y:0}); pop('.st2',T[1]+1.3); inn('.st3',T[1]+4.0,{y:0}); pop('.st4',T[1]+4.3);
pop('.st5',T[2]+0.5); bump('.st2',T[2]+1.4);`,
      },
      {
        id: 's6', label: '06 / 06',
        vo: ['So: done is a claim. Verify, don\'t trust.', 'Try it. See what changed, and install the hook that keeps keys out of every commit.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h2 e0 muted">"Done" is a claim.</div>
  <div class="h2 e1 amber" style="margin-top:14px">Verify, don't trust.</div>
</div>
<div class="abs try" style="left:96px;top:520px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span></div>
  <div class="cmd" style="margin-top:24px"><span class="tc0">git diff --stat</span></div><br/>
  <div class="cmd" style="margin-top:20px"><span class="tc1">logicpacks scan --install-hook</span></div>
</div>
<div class="abs fin" style="right:120px;top:250px">${sprite('bot', 22)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+1.9,{}); pop('.fin',T[0]+1.9);
inn('.try',T[1],{}); type('.tc0',T[1]+0.6,0.7); type('.tc1',T[1]+2.2,1.2);`,
      },
    ],
  };
};
