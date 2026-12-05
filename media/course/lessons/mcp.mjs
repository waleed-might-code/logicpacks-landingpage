// Lesson 4: What is MCP, and how do agents use tools?
// One idea: MCP is the plug between agents and tools: one server, every agent that speaks MCP.
// Recording (real, 2026-12-05, vhs): recA/m-mcp.mp4. The lesson's `claude mcp add` and `claude mcp list` (against a
// throwaway config dir), then Claude Code 2.1.337 calling the public logicpacks tools after an approval prompt each.
// Tape: tapes/m-mcp.tape.
export default ({ C, sprite }) => {
  const kicker = 'Lesson 04 · MCP and tools';
  const acts = ['search the web', 'query a database', 'open a ticket'];
  const tools = [['search_packs', 'Find packs for a job', 'query'], ['get_pack', "Get one pack's spec", 'pack'], ['convert_repo', 'Turn a repo into a pack', 'repo']];
  const agents = ['Claude Code', 'Codex', 'Cursor', 'Gemini CLI', 'OpenCode', 'Claude.ai', 'ChatGPT'];
  const rules = ['connect servers you trust', 'give them the least access they need', 'never put a raw API key where the agent can read it'];
  const say = (text) => ({ text, say: text.replace(/\bMCP\b/g, 'M C P').replace(/Claude\.ai/g, 'Claude dot AI').replace(/\bOAuth\b/g, 'Oh Auth').replace(/\bCLI\b/g, 'C L I').replace(/\bURL\b/g, 'U R L') });
  return {
    slug: 'mcp', title: 'What is MCP, and how do agents use tools?', kicker,
    clips: {
      add: { src: 'recA/m-mcp.mp4', cuts: [[0.1, 4.1, 1.5], [4.1, 6.5, 1], [8.8, 11.4, 1.3], [11.4, 15, 1]] },
      call: { src: 'recA/m-mcp.mp4', cuts: [[19.6, 20.6, 1], [24.5, 26.4, 4], [26.4, 33.7, 2], [33.7, 40, 1], [48.5, 49.7, 1], [49.7, 52.5, 1.5], [52.5, 55.5, 1], [58.5, 59.4, 1], [59.4, 65.7, 3], [65.7, 72, 1]] },
      loop: { src: 'recA/m-mcp.mp4', cuts: [[33.7, 38, 1], [48.7, 53.5, 1.5], [58.6, 59.4, 1], [59.4, 65.7, 3], [65.7, 70, 1]] },
    },
    figClips: [{ name: 'fig-tool-call', clip: 'loop', after: 'try', alt: 'Screen recording of a real terminal session: Claude Code is asked to look up the repo Tech-Realm/pack-protocol with the logicpacks tools. It shows each tool call with its input and asks before running it, then reports what the server returned.', caption: 'A real session (waiting sped up): the agent shows each MCP tool call and asks before it runs.' }],
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: [say('MCP, the Model Context Protocol, is an open standard for plugging tools into any agent.'), say('One server, every agent that speaks MCP.')],
        html: `
<div class="abs" style="left:96px;top:190px">
  <div class="h1 l0">MCP plugs tools into agents.</div>
  <div class="h1 l1 amber" style="margin-top:18px">One server.<br/>Every agent that speaks MCP.</div>
</div>
<div class="abs a" style="left:150px;top:670px;display:flex;align-items:center;gap:44px">${sprite('server', 12)}<div class="pl">${sprite('plug', 11)}</div><div class="b0">${sprite('bot', 9)}</div><div class="b1">${sprite('bot', 9)}</div><div class="b2">${sprite('bot', 9)}</div></div>`,
        js: `
type('.l0',T[0]+0.1,1.2); pop('.a',T[0]+3.6); hide('.b0'); hide('.b1'); hide('.b2');
type('.l1',T[1]+0.1,1.3); [0,1,2].forEach((i)=>tl.to(q('.b'+i),{opacity:1,duration:0.25},T[1]+1.0+i*0.3));`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: ['On its own, a model can only write text.', 'Tools let it act: search the web, query a database, open a ticket.', say('An MCP server lists its tools, each with a name, a description and the inputs it takes.'), 'The agent is the client. It calls them when it needs to.'],
        html: `
<div class="abs h2 hd" style="left:96px;top:170px">Tools, not just text.</div>
<div class="abs" style="left:96px;top:282px;display:flex;gap:22px">${acts.map((a, i) => `<div class="chip ac ac${i}">${a}</div>`).join('')}</div>
<div class="abs cl" style="left:150px;top:470px;text-align:center"><div>${sprite('bot', 17)}</div><div class="t34" style="margin-top:22px">the agent</div><div class="t30 muted clr">the client</div></div>
<svg class="abs" style="left:440px;top:560px" width="330" height="60" viewBox="0 0 330 60"><path class="ar" d="M4 30 H316 M296 12 L318 30 L296 48" fill="none" stroke="${C.amber}" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1" pathLength="1"/></svg>
<div class="abs t30 amber cal" style="left:440px;top:508px;width:330px;text-align:center">calls a tool</div>
<div class="frame raised sv" style="left:800px;top:380px;width:1024px;height:490px"><div class="stitch"></div>
  <div class="abs" style="left:44px;top:34px;display:flex;gap:22px;align-items:center">${sprite('server', 5)}<span class="t34">an MCP server</span></div>
  <div class="abs t30 faint th" style="left:44px;top:128px;letter-spacing:.1em"><span class="c0" style="display:inline-block;width:290px">NAME</span><span class="c1" style="display:inline-block;width:490px">DESCRIPTION</span><span class="c2">INPUTS</span></div>
  ${tools.map(([n, d, inp], i) => `<div class="abs t30 tr tr${i}" style="left:44px;top:${190 + i * 88}px;white-space:nowrap"><span class="amber c0" style="display:inline-block;width:290px">${n}</span><span class="c1" style="display:inline-block;width:490px">${d}</span><span class="mint c2">${inp}</span></div>`).join('')}
</div>`,
        js: `
inn('.hd',T[0],{}); pop('.cl',T[0]+0.5); hide('.clr');
[1.6,2.7,3.9].forEach((o,i)=>pop('.ac'+i,T[1]+o));
inn('.sv',T[2],{}); hide('.c0'); hide('.c1'); hide('.c2');
tl.to(q('.c0'),{opacity:1,duration:0.3},T[2]+3.0); tl.to(q('.c1'),{opacity:1,duration:0.3},T[2]+3.6); tl.to(q('.c2'),{opacity:1,duration:0.3},T[2]+5.1);
tl.to(q('.clr'),{opacity:1,duration:0.3},T[3]+1.2); inn('.cal',T[3]+2.2,{y:0}); draw('.ar',T[3]+2.2,0.6); bump('.tr2',T[3]+2.8);`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: ['A local server runs on your computer, as a small program the agent starts.', say('A remote server lives at a URL. Public tools can work without an account. Private ones sign in, usually with OAuth.'), say('Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Claude.ai and ChatGPT can all connect.')],
        html: `
<div class="frame loc" style="left:96px;top:170px;width:840px;height:430px"><div class="stitch"></div>
  <div class="abs" style="left:48px;top:44px;display:flex;gap:26px;align-items:center">${sprite('chip', 7)}<span class="h3">Local</span></div>
  <div class="abs t34" style="left:48px;top:190px">runs on your computer</div>
  <div class="abs t34 muted lo1" style="left:48px;top:262px">a small program the agent starts</div>
</div>
<div class="frame rem" style="left:984px;top:170px;width:840px;height:430px"><div class="stitch"></div>
  <div class="abs" style="left:48px;top:44px;display:flex;gap:26px;align-items:center">${sprite('globe', 7)}<span class="h3 amber">Remote</span></div>
  <div class="abs t34 r0" style="left:48px;top:190px">lives at a URL</div>
  <div class="abs t34 mint r1" style="left:48px;top:262px">public tools: no account</div>
  <div class="abs t34 muted r2" style="left:48px;top:334px;display:flex;gap:18px;align-items:center">${sprite('lock', 4)}<span>private tools: sign in (OAuth)</span></div>
</div>
<div class="abs" style="left:96px;top:670px;width:1728px;display:flex;flex-wrap:wrap;gap:20px">${agents.map((a, i) => `<div class="chip ag ag${i}">${a}</div>`).join('')}</div>`,
        js: `
inn('.loc',T[0],{}); inn('.lo1',T[0]+2.6,{y:0});
inn('.rem',T[1],{}); dim('.loc',T[1],0.55); hide('.r1'); hide('.r2');
tl.to(q('.r1'),{opacity:1,duration:0.3},T[1]+2.4); tl.to(q('.r2'),{opacity:1,duration:0.3},T[1]+5.6);
tl.to(q('.loc'),{opacity:1,duration:0.3},T[2]);
[0.1,1.3,1.8,2.6,3.7,5.0,6.2].forEach((o,i)=>pop('.ag'+i,T[2]+o));`,
      },
      {
        id: 's4', label: '04 / 06', at: [0, 6.6], tail: 1.4,
        vo: [say('Here it is for real. One command adds the LogicPacks server to Claude Code, by its URL.'), 'List the servers, and it shows as connected.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · claude mcp add, then claude mcp list · sped up</div>
<video id="s4-v" class="clip" muted playsinline src="assets/rec/add.mp4" data-start="{{T0-0.15}}" data-duration="{{CLIP.add}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's5', label: '05 / 06', at: [0, 6.6, 14.2, 20.4], tail: 2.2,
        vo: ['Then ask the agent to use the tools.', 'It shows the tool call and its input, and asks before it runs.', 'The public tools need no account.', 'The server answers, and the agent reports back.'],
        html: `
<div class="win w" style="left:240px;top:150px;width:1440px;height:742px"><div class="bar"><b>REC</b> &nbsp;real session · Claude Code calls the logicpacks tools · waiting sped up</div>
<video id="s5-v" class="clip" muted playsinline src="assets/rec/call.mp4" data-start="{{T0-0.15}}" data-duration="{{CLIP.call}}" data-track-index="1"></video></div>`,
        js: `inn('.w',0.05,{y:20});`,
      },
      {
        id: 's6', label: '06 / 06',
        vo: [say('Be careful what you connect. A tool can do whatever its server allows. Connect servers you trust, give them the least access they need, and never put a raw API key where the agent can read it.'), 'Try it: add the server, then ask your agent to look up a repo as a pack.'],
        html: `
<div class="abs h2 hd" style="left:96px;top:176px">Be careful what you connect.</div>
<div class="abs t34 muted sub" style="left:96px;top:270px">a tool can do whatever its server allows</div>
${rules.map((t, i) => `<div class="abs rl rl${i} t40" style="left:96px;top:${362 + i * 86}px;display:flex;gap:28px;align-items:center">${sprite(i === 2 ? 'key' : 'check', i === 2 ? 4 : 6)}<span>${t}</span></div>`).join('')}
<div class="abs try" style="left:96px;top:668px">
  <div class="t34 muted"><span class="amber">[</span> TRY IT <span class="amber">]</span></div>
  <div class="cmd" style="margin-top:22px;font-size:32px"><span class="tc">claude mcp add --transport http logicpacks https://mcp.logicpacks.io/mcp</span></div>
</div>
<div class="abs fin" style="right:130px;top:170px">${sprite('bot', 16)}</div>`,
        js: `
inn('.hd',T[0],{}); pop('.fin',T[0]+0.4); inn('.sub',T[0]+2.0,{y:0});
[5.2,7.2,9.4].forEach((o,i)=>inn('.rl'+i,T[0]+o,{y:0,x:-20}));
inn('.try',T[1],{}); type('.tc',T[1]+0.5,1.6);`,
      },
    ],
  };
};
