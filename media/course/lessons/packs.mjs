// Lesson 6: What is a pack?
// One idea: a pack is everything the next agent or developer needs to take over a codebase safely, in an open format.
// Recordings (real, 2026-12-05):
//   recB/l5-web.mp4  = Playwright Chromium, 1280x720, slow scroll of https://logicpacks.io/Tech-Realm/pack-protocol
//                      (our own public page). Script: media/course/tapes/l5-web-capture.mjs.
//   recB/l5-curl.mp4 = vhs, `curl -s https://logicpacks.io/Tech-Realm/pack-protocol.md | head -40` on a tall terminal
//                      (1280x1700 so all 40 lines stay on screen; the video shows two 1280x720 crops of it).
//                      Tape: media/course/tapes/l5-curl.tape.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 06 · What is a pack?';
  const parts = [
    ['scroll', 7, 'core logic and purpose', 'in plain words'],
    ['file', 8, 'playbooks', 'design · deploy · CI/CD · security'],
    ['key', 6, 'names of the keys, never the values', 'local mocks for the ones you do not have'],
    ['bot', 7, 'rules for the agent', 'working on the code'],
  ];
  const win = (id, bar, clip) => `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;${bar}</div>
<video id="${id}" class="clip" muted playsinline src="assets/rec/${clip}.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.${clip}}}" data-track-index="1"></video></div>`;
  return {
    slug: 'packs', title: 'What is a pack?', kicker,
    clips: {
      packweb: { src: 'recB/l5-web.mp4', cuts: [[1.0, 5.1, 1.3], [5.1, 21.6, 2.1]] },
      packmd: { src: 'recB/l5-curl.mp4', crop: '1280:720:0:0', cuts: [[0.5, 5.75, 1.5], [5.75, 8.6, 1]] },
      packmd2: { src: 'recB/l5-curl.mp4', crop: '1280:720:0:500', cuts: [[8.6, 9.6, 1]] },
    },
    figClips: [{ name: 'fig-pack-page', clip: 'packweb', after: 'try', alt: 'Screen recording of a real browser: the Pack Protocol repository opened as a pack on logicpacks.io, scrolling past its keys on local mocks, its playbooks and its purpose in plain words.', caption: 'A real page: the Pack Protocol repo opened as a pack. Keys, playbooks and purpose, with no account.' }],
    scenes: [
      {
        id: 's1', label: '01 / 07',
        vo: ['Code alone is not enough.', 'The next person, or their agent, also needs to know what it is for, how to run it, and how to change it safely.', 'A pack writes that down.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Code alone is not enough.</div>
  <div class="h1 l1 amber" style="margin-top:18px">A pack writes the rest down.</div>
</div>
<div class="abs c0" style="left:200px;top:560px">${sprite('code', 16)}</div>
<div class="abs h2 muted pl" style="left:560px;top:610px">+</div>
<div class="abs qs t40 muted" style="left:700px;top:540px;line-height:1.7"><div class="q0">what is it for?</div><div class="q1">how do I run it?</div><div class="q2">how do I change it safely?</div></div>
<div class="abs c1" style="left:1420px;top:540px">${sprite('box', 22)}</div>`,
        js: `
type('.l0',T[0]+0.1,1.0); pop('.c0',T[0]+0.5);
inn('.pl',T[1]+0.3,{y:0}); inn('.q0',T[1]+2.6,{y:0,x:-20}); inn('.q1',T[1]+4.0,{y:0,x:-20}); inn('.q2',T[1]+5.2,{y:0,x:-20});
type('.l1',T[2]+0.05,0.9); pop('.c1',T[2]+0.3);`,
      },
      {
        id: 's2', label: '02 / 07',
        vo: ['So what is inside a pack?', 'The core logic and purpose, in plain words.', { text: 'Playbooks for design, deploy, CI/CD and security.', say: 'Playbooks for design, deploy, C I C D, and security.' }, 'The names of the keys it needs, never the values, with local mocks for the ones you do not have.', 'And rules for the agent working on it.'],
        html: `
<div class="abs pk" style="left:150px;top:330px">${sprite('box', 26)}</div>
<div class="abs h3 amber pkl" style="left:236px;top:640px">a pack</div>
<div class="frame f" style="left:640px;top:160px;width:1184px;height:720px"><div class="stitch"></div>
  ${parts.map(([s, px, a, b], i) => `<div class="abs rw rw${i}" style="left:70px;top:${62 + i * 158}px;display:flex;gap:40px;align-items:center"><span style="width:112px;display:flex;justify-content:center">${sprite(s, px)}</span><span class="t40">${a}<br/><span class="t34 muted">${b}</span></span></div>`).join('')}
</div>`,
        js: `
pop('.pk',T[0]+0.1); inn('.pkl',T[0]+0.5,{y:0}); inn('.f',T[0]+0.9,{y:0,x:30});
[0.1,0.05,0.05,0.2].forEach((o,i)=>inn('.rw'+i,T[i+1]+o,{y:0,x:-24}));
bump('.pk',T[4]+2.0);`,
      },
      {
        id: 's3', label: '03 / 07',
        vo: [{ text: 'The format is the Pack Protocol. It is open source, under Apache-2.0,', say: 'The format is the Pack Protocol. It is open source, under Apache two point oh,' }, { text: 'with JSON schemas, a registry API and a conformance suite.', say: 'with jason schemas, a registry API, and a conformance suite.' }, 'Anyone can read packs, host a registry, or build it into an agent.'],
        html: `
<div class="abs" style="left:96px;top:170px">
  <div class="t34 muted"><span class="amber">[</span> THE FORMAT <span class="amber">]</span></div>
  <div class="h2 p0" style="margin-top:22px">The Pack Protocol</div>
  <div class="p1" style="margin-top:34px;display:flex;gap:24px"><span class="chip on">open source</span><span class="chip on">Apache-2.0</span></div>
  <div style="margin-top:44px;display:flex;gap:24px"><span class="chip k0">JSON schemas</span><span class="chip k1">registry API</span><span class="chip k2">conformance suite</span></div>
</div>
<div class="abs any t34 muted" style="left:96px;top:600px;letter-spacing:.12em">ANYONE CAN</div>
<div class="abs a0" style="left:96px;top:680px;display:flex;gap:28px;align-items:center">${sprite('scroll', 8)}<span class="t40">read packs</span></div>
<div class="abs a1" style="left:640px;top:680px;display:flex;gap:28px;align-items:center">${sprite('server', 8)}<span class="t40">host a registry</span></div>
<div class="abs a2" style="left:1240px;top:680px;display:flex;gap:28px;align-items:center">${sprite('bot', 8)}<span class="t40">build it into an agent</span></div>`,
        js: `
inn('.p0',T[0]+0.4,{y:0}); pop('.p1',T[0]+2.6);
pop('.k0',T[1]+0.3); pop('.k1',T[1]+1.4); pop('.k2',T[1]+2.6);
inn('.any',T[2],{y:0}); inn('.a0',T[2]+0.6,{}); inn('.a1',T[2]+1.6,{}); inn('.a2',T[2]+2.7,{});`,
      },
      {
        id: 's4', label: '04 / 07',
        vo: ['You can get a pack from any public GitHub repo.', { text: 'Swap github.com for logicpacks.io in the link. No account needed.', say: 'Swap github dot com, for logic packs dot I O, in the link. No account needed.' }],
        html: `
<div class="abs h3 u0" style="left:96px;top:190px">any public GitHub repo</div>
<div class="abs u1" style="left:96px;top:340px;font:500 60px/1 'Geist Mono',monospace;white-space:nowrap"><span class="gh">github.com</span><span class="muted">/Tech-Realm/pack-protocol</span></div>
<div class="abs h2 amber ar" style="left:230px;top:440px">↓</div>
<div class="abs u2" style="left:96px;top:570px;font:500 60px/1 'Geist Mono',monospace;white-space:nowrap"><span class="amber">logicpacks.io</span><span>/Tech-Realm/pack-protocol</span></div>
<div class="abs u3" style="left:96px;top:730px;display:flex;gap:28px;align-items:center">${sprite('check', 7)}<span class="t40 mint">no account needed</span></div>`,
        js: `
inn('.u0',T[0]+0.1,{y:0}); inn('.u1',T[0]+1.2,{y:0});
color('.gh',T[1]+0.3,'${C.rose}'); inn('.ar',T[1]+1.0,{y:-20}); inn('.u2',T[1]+1.4,{y:-16});
inn('.u3',T[1]+4.2,{y:0,x:-20});`,
      },
      {
        id: 's5', label: '05 / 07', min: 10.4,
        vo: ['Here is the Pack Protocol repo itself, opened as a pack, in a real browser.', 'Its keys, on local mocks. Its playbooks. And its purpose, in plain words.'],
        html: win('s5-v', 'real browser · logicpacks.io/Tech-Realm/pack-protocol', 'packweb'),
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's6', label: '06 / 07', at: [0, 6.4],
        vo: [{ text: 'Add .md to the link, and your agent gets the same pack as markdown.', say: 'Add dot M D to the link, and your agent gets the same pack as markdown.' }, 'Real output: the keys it needs, and how to run it locally.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · the same pack as markdown</div>
<video id="s6-v" class="clip" muted playsinline src="assets/rec/packmd.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.packmd}}" data-track-index="1"></video>
<video id="s6-v2" class="clip" muted playsinline src="assets/rec/packmd2.mp4" data-start="{{T1+2.2}}" data-duration="{{CLIP.packmd2}}" data-track-index="2"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's7', label: '07 / 07',
        vo: ['So: a pack is everything needed to take over a codebase safely, in an open format.', 'Try it. Run this command, or swap the link on any public repo you like.'],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h2 e0">A pack: everything needed to take over</div>
  <div class="h2 e1 amber" style="margin-top:14px">a codebase safely, in an open format.</div>
</div>
<div class="abs try" style="left:96px;top:520px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span></div>
  <div class="cmd" style="margin-top:24px;font-size:34px"><span class="tc">curl -s https://logicpacks.io/Tech-Realm/pack-protocol.md | head -40</span></div>
  <div class="t30 muted" style="margin-top:26px">Or swap github.com for logicpacks.io on any public repo.</div>
</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+2.6,{});
inn('.try',T[1],{}); type('.tc',T[1]+0.6,1.4);`,
      },
    ],
  };
};
