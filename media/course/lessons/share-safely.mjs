// Lesson 7: Sharing a codebase with a person and their agent, safely.
// One idea: they use the key, they never see it. The key stays in a vault on your machine.
// Recording (real, 2026-12-05): recB/l6-keys.mp4 = vhs, logicpacks 1.0.21 (uvx logicpacks@latest) in a throwaway HOME
// with the file master-key backend (LP_MASTER_BACKEND=file, so the macOS keychain is not touched):
//   `logicpacks key add OPENAI_API_KEY --hosts api.openai.com --rate 60` (a fake value typed into the hidden prompt,
//   never on screen), `logicpacks key ls`, `ls -a`, `logicpacks scan` on a demo folder whose .env holds a fake key.
//   Tape: media/course/tapes/l6-keys.tape.
// NOT recorded: `logicpacks login`, `share ... @friend`, `revoke`: they need a real account and a real recipient, so
// they appear only as the Try it commands (typed text), never as a recording or a drawn output.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 07 · Share safely';
  const mono = "font:500 30px/1.2 'Geist Mono',monospace;white-space:nowrap";
  return {
    slug: 'share-safely', title: 'Sharing a codebase with a person and their agent, safely', kicker,
    clips: {
      keys: { src: 'recB/l6-keys.mp4', cuts: [[0.5, 5.4, 1.4], [5.4, 11.4, 1.2], [11.4, 17.8, 1.4], [17.8, 24.3, 1.8], [24.3, 30.3, 1.2]] },
    },
    figClips: [{ name: 'fig-keys', clip: 'keys', after: 'try', alt: 'Screen recording of a real terminal session: logicpacks key add stores a key through a hidden prompt, key ls lists it masked, and logicpacks scan finds a key left in a .env file.', caption: 'A real session: the key value goes into a hidden prompt, is listed masked, and logicpacks scan catches a key left in .env.' }],
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: ['GitHub shares the code. The hard part is the keys.', { text: 'Never paste a key into a chat, a .env file you send, or an agent\'s context.', say: 'Never paste a key into a chat, a dot env file you send, or an agent\'s context.' }],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">Code is easy to share.</div>
  <div class="h1 l1 amber" style="margin-top:18px">Keys are the hard part.</div>
</div>
<div class="abs k" style="left:150px;top:600px">${sprite('key', 14)}</div>
<div class="abs n n0" style="left:560px;top:590px;display:flex;gap:26px;align-items:center">${sprite('cross', 7)}<span class="t40">a chat</span></div>
<div class="abs n n1" style="left:940px;top:590px;display:flex;gap:26px;align-items:center">${sprite('cross', 7)}<span class="t40">a .env you send</span></div>
<div class="abs n n2" style="left:560px;top:700px;display:flex;gap:26px;align-items:center">${sprite('cross', 7)}<span class="t40">an agent's context</span></div>`,
        js: `
type('.l0',T[0]+0.1,0.9); type('.l1',T[0]+2.0,0.9); pop('.k',T[0]+2.4);
inn('.n0',T[1]+1.5,{y:0,x:-20}); inn('.n1',T[1]+2.4,{y:0,x:-20}); inn('.n2',T[1]+4.0,{y:0,x:-20});`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: ['A secret key usually gives full access.', 'Once someone has it, you cannot take it back without rotating it everywhere, and you cannot tell their calls from yours.', 'And an agent that sees a key can leak it into logs, commits or chats.'],
        html: `
<div class="abs h3 rose hd" style="left:96px;top:160px">why sending keys goes wrong</div>
<div class="abs bk" style="left:130px;top:400px">${sprite('key', 20)}</div>
<div class="frame f" style="left:600px;top:270px;width:1224px;height:590px"><div class="stitch"></div>
  <div class="abs r0" style="left:70px;top:64px;display:flex;gap:32px;align-items:center">${sprite('cross', 7)}<span class="t40">full access</span></div>
  <div class="abs r1" style="left:70px;top:186px;display:flex;gap:32px;align-items:center">${sprite('cross', 7)}<span class="t40">no way to take it back<br/><span class="t34 muted">without rotating it everywhere</span></span></div>
  <div class="abs r2" style="left:70px;top:330px;display:flex;gap:32px;align-items:center">${sprite('cross', 7)}<span class="t40">their calls look like yours</span></div>
  <div class="abs r3" style="left:70px;top:452px;display:flex;gap:32px;align-items:center">${sprite('cross', 7)}<span class="t40">an agent can leak it <span class="t34 muted">logs · commits · chats</span></span></div>
</div>`,
        js: `
inn('.hd',0.1,{y:0}); pop('.bk',T[0]+0.2); inn('.f',T[0]+0.4,{y:0,x:30});
inn('.r0',T[0]+1.4,{y:0,x:-24}); inn('.r1',T[1]+1.6,{y:0,x:-24}); inn('.r2',T[1]+5.0,{y:0,x:-24}); inn('.r3',T[2]+1.8,{y:0,x:-24});`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['Here is the safe way, with LogicPacks.', 'Your key sits in an encrypted vault, on your machine.', 'Your teammate\'s agent only gets a placeholder.', 'Their call goes through your machine, which adds the real key, only for hosts you allow,', 'and scrubs it from the response.', 'Access expires by itself, or ends at once when you revoke it.'],
        html: `
<div class="abs t30 faint" style="left:96px;top:150px;letter-spacing:.12em">HOW A KEY STAYS HIDDEN (diagram)</div>
<div class="frame f1" style="left:96px;top:250px;width:440px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:136px;top:56px">${sprite('bot', 12)}</div>
  <div class="abs t34" style="left:0;width:440px;top:250px;text-align:center">teammate's agent</div>
  <div class="abs ph" style="left:0;width:440px;top:310px;text-align:center"><span class="chip" style="font-size:28px">placeholder</span></div>
</div>
<div class="frame raised f2" style="left:740px;top:210px;width:440px;height:480px"><div class="stitch"></div>
  <div class="abs" style="left:150px;top:50px">${sprite('lock', 14)}</div>
  <div class="abs vk" style="left:156px;top:214px">${sprite('key', 8)}</div>
  <div class="abs t34 amber" style="left:0;width:440px;top:310px;text-align:center">your machine</div>
  <div class="abs t30 muted" style="left:0;width:440px;top:366px;text-align:center">encrypted vault</div>
</div>
<div class="frame f3" style="left:1384px;top:250px;width:440px;height:400px"><div class="stitch"></div>
  <div class="abs" style="left:150px;top:60px">${sprite('globe', 14)}</div>
  <div class="abs t34" style="left:0;width:440px;top:250px;text-align:center">api.openai.com</div>
  <div class="abs t30 muted al" style="left:0;width:440px;top:310px;text-align:center">an allowed host</div>
</div>
<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
  <path class="a1" d="M546 400 H730" fill="none" stroke="${C.amber}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  <path class="a2" d="M1190 400 H1374" fill="none" stroke="${C.amber}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  <path class="a3" d="M1374 540 H1190" fill="none" stroke="${C.mint}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
  <path class="a4" d="M730 540 H546" fill="none" stroke="${C.mint}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
</svg>
<div class="abs t30 amber c1" style="left:546px;width:184px;top:346px;text-align:center">call</div>
<div class="abs t30 amber c2" style="left:1190px;width:184px;top:346px;text-align:center">+ key</div>
<div class="abs t30 mint c3" style="left:546px;width:184px;top:560px;text-align:center">no key</div>
<div class="abs mk" style="left:1218px;top:424px">${sprite('key', 8)}</div>
<div class="abs x0" style="left:400px;top:760px;display:flex;gap:24px"><span class="chip e0">expires by itself</span><span class="chip e1">revoke at once</span></div>`,
        js: `
hide('.mk'); hide('.vk');
inn('.f2',T[0]+0.6,{y:20}); tl.to(q('.vk'),{opacity:1,duration:0.3},T[1]+0.4); bump('.vk',T[1]+1.6);
inn('.f1',T[2]+0.1,{y:0,x:-30}); pop('.ph',T[2]+1.6);
draw('.a1',T[3]+0.2,0.7); inn('.c1',T[3]+0.3,{y:0}); inn('.f3',T[3]+1.6,{y:0,x:30});
draw('.a2',T[3]+2.4,0.7); inn('.c2',T[3]+2.6,{y:0}); tl.to(q('.mk'),{opacity:1,duration:0.2},T[3]+2.6); inn('.al',T[3]+4.4,{y:0});
draw('.a3',T[4]+0.1,0.6); tl.to(q('.mk'),{opacity:0,duration:0.3},T[4]+0.7); draw('.a4',T[4]+0.9,0.6); inn('.c3',T[4]+1.2,{y:0});
pop('.e0',T[5]+0.6); pop('.e1',T[5]+2.6);`,
      },
      {
        id: 's4', label: '04 / 06', at: [0, 10.4, 14.4], min: 22.6,
        vo: ['For real: we store a key. The value goes into a hidden prompt, so it never appears on screen.', { text: 'key ls shows it masked.', say: 'Key L S shows it masked.' }, { text: 'And logicpacks scan catches a key left in a .env file, before you push.', say: 'And logic packs scan catches a key left in a dot env file, before you push.' }],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · a demo key in a throwaway vault</div>
<video id="s4-v" class="clip" muted playsinline src="assets/rec/keys.mp4" data-start="{{T0+0.3}}" data-duration="{{CLIP.keys}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: ['Two things to know.', 'Access pauses while your machine is offline.', 'And there is no spend cap per key yet, so set a spending limit at the provider too.'],
        html: `
<div class="abs h3 hd" style="left:96px;top:170px">two things to know</div>
<div class="frame g0" style="left:96px;top:300px;width:830px;height:480px"><div class="stitch"></div>
  <div class="abs" style="left:70px;top:70px">${sprite('plug', 14)}</div>
  <div class="abs t34" style="left:250px;top:86px">your machine offline</div>
  <div class="abs h3 amber" style="left:250px;top:170px">access pauses</div>
  <div class="abs t34 muted" style="left:70px;top:330px">calls go through your machine,<br/>so it has to be on</div>
</div>
<div class="frame g1" style="left:994px;top:300px;width:830px;height:480px"><div class="stitch"></div>
  <div class="abs" style="left:70px;top:70px">${sprite('coin', 14)}</div>
  <div class="abs t34" style="left:250px;top:86px">no spend cap per key yet</div>
  <div class="abs h3 amber" style="left:250px;top:170px">set a limit</div>
  <div class="abs t34 muted" style="left:70px;top:330px">for metered APIs, set a spending<br/>limit at the provider too</div>
</div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.g0',T[1]+0.05,{}); inn('.g1',T[2]+0.2,{});`,
      },
      {
        id: 's6', label: '06 / 06', tail: 1.8,
        vo: ['So: they use the key. They never see it.', 'Try it. Store a key, share it with someone for a week, then take it back.'],
        html: `
<div class="abs" style="left:96px;top:160px">
  <div class="h2 e0">They use the key.</div>
  <div class="h2 e1 amber" style="margin-top:14px">They never see it.</div>
</div>
<div class="abs try" style="left:96px;top:410px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span> <span class="faint">after pipx install logicpacks and logicpacks login</span></div>
  <div class="cmd" style="margin-top:22px;font-size:32px"><span class="tc0">logicpacks key add OPENAI_API_KEY --hosts api.openai.com --rate 60</span></div><br/>
  <div class="cmd" style="margin-top:16px;font-size:32px"><span class="tc1">logicpacks share OPENAI_API_KEY @friend --ttl 7d</span></div><br/>
  <div class="cmd" style="margin-top:16px;font-size:32px"><span class="tc2">logicpacks revoke OPENAI_API_KEY --from @friend</span></div>
</div>
<div class="abs fin" style="right:120px;top:170px">${sprite('lock', 20)}</div>`,
        js: `
inn('.e0',T[0]+0.3,{}); inn('.e1',T[0]+1.9,{}); pop('.fin',T[0]+1.9);
inn('.try',T[1],{}); type('.tc0',T[1]+0.6,0.9); type('.tc1',T[1]+1.7,0.8); type('.tc2',T[1]+3.5,0.8);`,
      },
    ],
  };
};
