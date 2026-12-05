// Lesson 3: What are skills and Super Skills?
// One idea: a skill is a folder with a SKILL.md that teaches an agent one job; a Super Skill also carries the code and
// the checks. Recordings (real, 2026-12-05, vhs): recA/s-make.mp4 (the lesson's mkdir + printf with a throwaway HOME,
// then `logicpacks superskill export documents-public/pdf-generation`, lp 1.0.21 via uvx, no login) and recA/s-use.mp4
// (Claude Code 2.1.337 in a throwaway repo with the same skill installed in the project). Tapes: tapes/s-make.tape, s-use.tape.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 03 · Skills and Super Skills';
  const cards = [
    ['commit-message', 'Write a git commit message for the staged changes.'],
    ['pdf-generation', 'HTML or markdown to PDF, and check the result.'],
    ['release-notes', 'Draft release notes from merged changes.'],
    ['db-migration', 'Add a database migration safely.'],
    ['api-client', 'Wire up an API from its docs.'],
  ];
  const cols = [
    ['AGENTS.md', 'file', C.text, ['one file', 'house rules for a project', '"use pnpm"', '"never edit migrations"']],
    ['a skill', 'scroll', C.amber, ['a folder with SKILL.md', 'know-how for one job', 'reusable across projects']],
    ['a Super Skill', 'box', C.mint, ['a LogicPacks pack', 'exported as a skill', 'instructions + code', '+ checks', 'does the job, proves it']],
  ];
  const rules = ['say when to use it, in the description', 'keep the steps short', 'say how to check the result', 'name the key, never paste its value'];
  return {
    slug: 'skills', title: 'What are skills and Super Skills?', kicker,
    clips: {
      skill: { src: 'recA/s-make.mp4', cuts: [[1.9, 4.4, 1.5], [5.2, 9.2, 2], [10.3, 13, 1.6], [13, 16.5, 1.2], [0.5, 4.4, 1.5, 'recA/s-use.mp4'], [4.4, 10.9, 4, 'recA/s-use.mp4'], [10.9, 13.1, 1, 'recA/s-use.mp4'], [13.1, 20.7, 1.8, 'recA/s-use.mp4'], [20.7, 25, 1, 'recA/s-use.mp4']] },
      exp: { src: 'recA/s-make.mp4', cuts: [[17.9, 21.4, 1.6], [21.4, 25.2, 3], [25.2, 28.2, 1], [28.2, 32.6, 4], [32.6, 35.2, 1.5], [35.2, 37.6, 1], [37.6, 40, 1.5], [40, 44.6, 1]] },
      loop: { src: 'recA/s-use.mp4', cuts: [[10.6, 13.3, 1], [13.3, 20.6, 2], [20.6, 25, 1]] },
    },
    figClips: [{ name: 'fig-skill-used', clip: 'loop', after: 'try', alt: 'Screen recording of a real terminal session: Claude Code is asked to write a commit message. It loads the commit-message skill, reads the staged diff, and writes a summary line followed by why the change was made.', caption: 'A real session (waiting sped up): asked for a commit message, the agent loads the skill and follows it.' }],
    scenes: [
      {
        id: 's1', label: '01 / 07',
        vo: [{ text: 'A skill is a folder with a SKILL.md file. It teaches an agent how to do one kind of job.', say: 'A skill is a folder with a skill dot M D file. It teaches an agent how to do one kind of job.' }, 'A Super Skill also carries the code and the checks, to do the job and prove it.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">A skill teaches one job.</div>
  <div class="h1 l1 amber" style="margin-top:18px">A Super Skill does it,<br/>and proves it.</div>
</div>
<div class="abs a" style="left:150px;top:640px;display:flex;align-items:center;gap:30px">${sprite('scroll', 13)}<div class="t40 muted">SKILL.md</div></div>
<div class="abs b" style="left:900px;top:640px;display:flex;align-items:center;gap:30px">${sprite('scroll', 13)}<span class="t40 amber">+</span>${sprite('code', 11)}<span class="t40 amber">+</span><div class="ck">${sprite('check', 12)}</div></div>`,
        js: `
type('.l0',T[0]+0.1,1.0); pop('.a',T[0]+1.6);
type('.l1',T[1]+0.1,1.4); pop('.b',T[1]+1.2);`,
      },
      {
        id: 's2', label: '02 / 07',
        vo: ['Agent Skills is an open format, first published by Anthropic.', { text: 'A skill is a folder. Inside is SKILL.md: a short header with a name and a description, then plain instructions.', say: 'A skill is a folder. Inside is skill dot M D: a short header with a name and a description, then plain instructions.' }, 'Scripts and templates are optional.'],
        html: `
<div class="frame fold" style="left:96px;top:170px;width:640px;height:700px"><div class="stitch"></div>
  <div class="abs" style="left:56px;top:50px;display:flex;gap:24px;align-items:center">${sprite('folder', 7)}<span class="t40">commit-message/</span></div>
  <div class="abs fm t40" style="left:110px;top:190px;display:flex;gap:22px;align-items:center">${sprite('scroll', 5)}<span class="amber">SKILL.md</span></div>
  ${['scripts/', 'templates/'].map((f, i) => `<div class="abs opt o${i} t34 muted" style="left:110px;top:${330 + i * 84}px;display:flex;gap:22px;align-items:center">${sprite('folder', 4)}<span>${f}</span><span class="faint t30">optional</span></div>`).join('')}
</div>
<div class="frame raised doc" style="left:790px;top:170px;width:1034px;height:700px"><div class="stitch"></div>
  <div class="abs t30 muted" style="left:56px;top:46px;letter-spacing:.12em">SKILL.MD</div>
  <div class="abs mono" style="left:56px;top:120px;font-size:36px;line-height:1.75">
    <div class="hd faint">---</div>
    <div class="hd nm"><span class="amber">name:</span> commit-message</div>
    <div class="hd ds"><span class="amber">description:</span> Write a git commit</div>
    <div class="hd ds" style="padding-left:1em">message for the staged changes.</div>
    <div class="hd faint">---</div>
    <div class="ins" style="margin-top:14px">Read git diff --staged. Write one short</div>
    <div class="ins">summary line, then a blank line, then</div>
    <div class="ins">why the change was made.</div>
  </div>
</div>
<div class="abs open t34 muted" style="left:96px;top:104px;width:640px;text-align:right"></div>`,
        js: `
inn('.fold',T[0],{}); pop('.fm',T[1]+2.3);
inn('.doc',T[1]+2.7,{y:0}); hide('.hd'); hide('.ins');
tl.to(q('.hd.faint'),{opacity:1,duration:0.3},T[1]+3.8); tl.to(q('.nm'),{opacity:1,duration:0.3},T[1]+5.0); tl.to(q('.ds'),{opacity:1,duration:0.3},T[1]+5.6);
tl.to(q('.ins'),{opacity:1,duration:0.3,stagger:0.18},T[1]+7.0);
inn('.opt',T[2]+0.1,{s:0.7,y:0,x:-20});`,
      },
      {
        id: 's3', label: '03 / 07',
        vo: ['The agent only reads the description at first.', 'When a task matches, it opens the full instructions.'],
        html: `
<div class="abs t30 muted lh" style="left:96px;top:166px;letter-spacing:.12em">INSTALLED SKILLS <span class="faint">(examples)</span> · DESCRIPTIONS ONLY</div>
${cards.map(([n, d], i) => `<div class="frame raised cd cd${i}" style="left:96px;top:${220 + i * 128}px;width:1010px;height:108px"><div class="abs" style="left:34px;top:16px"><div class="t34 cn cn${i}">${n}</div><div class="t30 muted cdsc${i}" style="margin-top:2px">${d}</div></div></div>`).join('')}
<div class="abs rt" style="left:1180px;top:220px;width:650px">
  <div class="t34 muted tk0">the task</div>
  <div class="cmd tk" style="margin-top:20px;font-size:34px"><span class="tt">write a commit message</span></div>
  <div class="bt" style="margin-top:56px">${sprite('bot', 14)}</div>
  <div class="t34 mint op" style="margin-top:40px">opens 1 skill in full</div>
  <div class="t34 muted rest" style="margin-top:10px">the other 4 stay one line each</div>
</div>`,
        css: `.cmd.tk::before{content:'> ';}`,
        js: `
inn('.lh',T[0],{y:0}); inn('.cd',T[0]+0.3,{s:0.14,y:0,x:-24}); pop('.bt',T[0]+0.6);
inn('.tk0',T[1],{y:0}); inn('.tk',T[1]+0.1,{y:0}); type('.tt',T[1]+0.2,0.9);
bg('.cd0',T[1]+1.5,'${C.amber}'); color('.cn0',T[1]+1.5,'${C.bg}'); color('.cdsc0',T[1]+1.5,'${C.bg}'); bump('.cd0',T[1]+1.5);
inn('.op',T[1]+1.9,{y:0});
dim('.cd1,.cd2,.cd3,.cd4',T[1]+2.3,0.45); inn('.rest',T[1]+2.6,{y:0});`,
      },
      {
        id: 's4', label: '04 / 07', at: [0, 8.4, 14.0, 18.6], tail: 1.6,
        vo: ['Here it is for real. Two commands make the folder and write the file.', 'Then we stage a change and ask the agent: write a commit message.', 'It finds the skill by its description, loads it, and follows it.', 'A short summary line, then why the change was made.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · write a skill, then Claude Code uses it · sped up</div>
<video id="s4-v" class="clip" muted playsinline src="assets/rec/skill.mp4" data-start="{{T0-0.15}}" data-duration="{{CLIP.skill}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's5', label: '05 / 07',
        vo: [{ text: 'AGENTS.md is one file of house rules for a project.', say: 'Agents dot M D is one file of house rules for a project.' }, 'A skill is reusable know-how for one kind of job, across projects.', 'A Super Skill is a LogicPacks pack exported as a standard skill: the instructions, plus the code and the checks.'],
        html: `
${cols.map(([t, sp, c, items], i) => `<div class="frame col col${i}" style="left:${96 + i * 588}px;top:180px;width:552px;height:680px"><div class="stitch"></div>
  <div class="abs" style="left:48px;top:50px">${sprite(sp, sp === 'box' ? 7 : 6)}</div>
  <div class="abs h3" style="left:48px;top:170px;color:${c}">${t}</div>
  ${items.map((x, k) => `<div class="abs t30 it it${i}" style="left:48px;top:${270 + k * 70}px;width:480px;white-space:nowrap;color:${k === items.length - 1 && i === 2 ? C.mint : C.text}">${x}</div>`).join('')}
</div>`).join('')}`,
        js: `
[0,1,2].forEach((i)=>{ inn('.col'+i,T[i],{}); inn('.it'+i,T[i]+0.8,{s:0.5,y:0,x:-16}); });
dim('.col0',T[1],0.5); dim('.col1',T[2],0.5);`,
      },
      {
        id: 's6', label: '06 / 07', at: [0, 8.8, 13.1], tail: 2.0,
        vo: ['One command exports a tested pack as a standard skill folder.', { text: 'Inside: SKILL.md, plus a run script that does the job.', say: 'Inside: skill dot M D, plus a run script that does the job.' }, 'Its description tells any agent when to use it.'],
        html: `
<div class="win w" style="left:310px;top:150px;width:1300px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · logicpacks superskill export · sped up</div>
<video id="s6-v" class="clip" muted playsinline src="assets/rec/exp.mp4" data-start="{{T0-0.15}}" data-duration="{{CLIP.exp}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's7', label: '07 / 07',
        vo: ['To write a good skill: say when to use it, keep the steps short, and say how to check the result. If a step needs a secret, name the key, never paste its value.', 'Try it: write your first skill.'],
        html: `
<div class="abs h2 hd" style="left:96px;top:176px">Write good skills.</div>
${rules.map((t, i) => `<div class="abs rl rl${i} t40" style="left:96px;top:${300 + i * 82}px;display:flex;gap:28px;align-items:center">${sprite(i === 3 ? 'key' : 'check', i === 3 ? 4 : 6)}<span>${t}</span></div>`).join('')}
<div class="abs try" style="left:96px;top:668px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span></div>
  <div class="cmd" style="margin-top:22px;font-size:36px"><span class="tc">mkdir -p ~/.claude/skills/commit-message</span></div>
</div>
<div class="abs fin" style="right:130px;top:250px">${sprite('bot', 20)}</div>`,
        js: `
inn('.hd',T[0],{}); pop('.fin',T[0]+0.4);
[1.3,2.4,3.7,7.6].forEach((o,i)=>inn('.rl'+i,T[0]+o,{y:0,x:-20}));
inn('.try',T[1],{}); type('.tc',T[1]+0.5,1.4);`,
      },
    ],
  };
};
