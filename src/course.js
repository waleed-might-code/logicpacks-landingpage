import { GPU_GRANTS_LIVE, GPU_LINE } from './release';
// The mission (Waleed 2026-12-05) and the free course at /learn. One source for the pages, their markdown twins,
// /about.md, /index.md and llms.txt.
// Rules: the mission sits UNDER the product (the hero never changes for it). No region in the mission (Waleed
// 2026-12-05 correction: no "Pakistan first" anywhere outside Deploy's own pages). Live-only: every "Try it"
// command was run against logicpacks 1.0.21 (uvx logicpacks@latest) on 2026-12-05 or is a third-party command
// from that tool's own docs. No invented numbers, partners, students or testimonials.
// Inline syntax in strings: `code` and [text](href). No em dashes.

// Waleed 2026-12-05: the mission line that also explains the name. Truth caveat (coordinator): free today = packs,
// the course, private sharing and self-hosting; compute is only "free to start" (no free GPUs); Deploy not claimed yet.
export const MISSION = {
  title: "Why it's called LogicPacks",
  lead: 'We pack logic, tools, skills and compute into a format AI understands, and give it to communities for free, so they can build genuinely cool things.',
  initiative: 'An initiative to close the AI gap in emerging countries.',
  steps: [
    ['Pack', 'Your code, logic, skills, tools and setup in one open format (Pack Protocol, Apache-2.0).'],
    ['Share', "Anyone's agent can read it and run it."],
    ['Build together', 'Collaborators, remixes, and putting it live.'],
  ],
  free: 'Free today: packs, the course, private sharing and self-hosting. Compute is free to start on your own machine.',
  get body() {
    return [this.initiative, this.free];
  },
  // Under the product block in /index.md and llms.txt (one line).
  get line() {
    return `${this.lead} ${this.initiative} ${this.free}`;
  },
};

// The sub-line used on /about, /learn, footers and OG descriptions (never in place of the hero).
export const BUNDLE_LINE = 'Packs bundle code, skills and compute so people can share, edit and build together.';

export const COURSE = {
  title: 'Learn to build with AI agents',
  lead: 'A free, practical course in fourteen short lessons. Each one takes about five minutes and ends with a step you can try today.',
  free: 'Free. No account needed. Plain English, with a short Roman Urdu summary on each lesson.',
  path: '/learn',
};

// Display order (lesson numbers). Waleed 2026-12-06: the course also teaches what GitHub and Cloudflare are and how
// to license your own code (with access, sharing keys and taking access back: lessons share-safely, add-a-contributor).
const ORDER = [
  'ai-coding-agents', 'ade-vs-ide', 'skills', 'mcp', 'github-and-cloudflare',
  'packs', 'share-safely', 'license-your-code', 'mocks', 'add-a-contributor',
  'remix', 'put-it-live', 'prompt-and-review', 'costs',
];
// Progress codes store one bit per lesson in this order, which never changes: new lessons are appended, so codes
// made before a lesson was added still restore the same lessons.
export const CODE_ORDER = [
  'ai-coding-agents', 'ade-vs-ide', 'skills', 'mcp', 'packs', 'share-safely', 'mocks', 'add-a-contributor',
  'remix', 'put-it-live', 'prompt-and-review', 'costs', 'github-and-cloudflare', 'license-your-code',
];
// "lesson N" as a link, numbered by ORDER, so references stay right when lessons move.
function ln(slug, word = 'lesson') {
  return `[${word} ${ORDER.indexOf(slug) + 1}](/learn/${slug})`;
}

const ALL = [
  {
    slug: 'ai-coding-agents',
    title: 'What is an AI coding agent?',
    lead: 'A chat assistant answers. A coding agent acts: it reads your project, runs commands, changes files and checks its own work.',
    urdu: 'AI coding agent sirf jawab nahi deta, kaam karta ha: aap ka project parhta ha, commands chalata ha, files badalta ha aur khud check karta ha.',
    sections: [
      ['From chat to agent', [
        'In a chat app you paste code in and copy answers out. A coding agent works inside your project folder. You give it a task in plain words ("add a dark mode toggle") and it loops: read the files, make a plan, edit, run the app or the tests, look at the result, fix, repeat.',
        'Because it runs commands on your computer, a good agent asks before anything risky, like deleting files or installing packages. You stay in charge.',
      ]],
      ['The common ones', [
        '- **Claude Code** (Anthropic): runs in your terminal and in editors.',
        '- **Codex** (OpenAI): a terminal tool, plus a cloud version.',
        '- **Cursor**: a code editor with an agent built in.',
        '- **Gemini CLI** (Google) and **OpenCode**: open-source terminal agents.',
        '- **GitHub Copilot**: agent mode inside VS Code and GitHub.',
        'They differ in price, models and style, but the idea is the same. Everything in this course works with any of them.',
      ]],
      ['What they are good and bad at', [
        'Good: boilerplate, reading an unfamiliar codebase, wiring up an API from its docs, writing tests, explaining errors.',
        'Bad: knowing what you actually want, remembering decisions from last week, and noticing when "it runs" is not the same as "it is right". ' + ln('prompt-and-review', 'Lesson') + ' is about that.',
      ]],
    ],
    tryIt: {
      intro: 'Install one agent and ask it to explain a project without changing anything. Gemini CLI has a free tier with a Google account and needs Node.js 20 or newer:',
      cmds: ['npx @google/gemini-cli'],
      after: 'Inside any project folder, ask: "Explain what this project does and how to run it. Do not change any files." Already use Claude Code, Codex or Cursor? Use that instead.',
    },
    more: [['Install guides: git, Python + uv, Node, VS Code, Claude Code, Codex, Cursor, LogicPacks', '/install'], ['What happens when you tell an agent "use logicpacks.io to …"', '/for-everyone']],
  },
  {
    slug: 'ade-vs-ide',
    title: 'What is an ADE, and how is it different from an IDE?',
    lead: 'An IDE is where you write code. An ADE, an agentic development environment, is where you hand tasks to agents and review what they did.',
    urdu: 'IDE mein aap khud code likhte hein. ADE mein aap agents ko kaam dete hein aur un ka kaam review krte hein.',
    sections: [
      ['IDE: you type', [
        'An integrated development environment (VS Code, JetBrains, Xcode) puts an editor, a terminal, a debugger and git in one window. It assumes a person is typing every line.',
      ]],
      ['ADE: you direct', [
        'An agentic development environment assumes agents do most of the typing. The center of the screen is the task list and the changes (diffs), not the file you are editing. Typical features:',
        '- Give a task in plain words and watch the agent work.',
        '- Run several agents at once, each on its own copy of the code (a git branch or worktree), so they do not collide.',
        '- Review each change before it lands: approve, ask for fixes, or throw it away.',
        'Some tools call themselves an ADE (Warp does, for example); others are editors or terminals with agents added. The label matters less than the habit: one task, one agent, one isolated copy, one review.',
      ]],
      ['Where LogicPacks fits', [
        'LogicPacks is not an ADE or an IDE. It works with whichever one you use: it gives the agent what it needs to take over a codebase safely (the purpose, playbooks, mocks, and keys it can use but never see).',
      ]],
    ],
    tryIt: {
      intro: 'Give an agent its own copy of your project with git, so its work never touches yours until you merge it:',
      cmds: ['git worktree add ../myapp-agent -b agent/first-task', 'cd ../myapp-agent'],
      after: 'Start your agent there, give it one small task, then review with `git diff main`. Done with it? `git worktree remove ../myapp-agent`.',
    },
  },
  {
    slug: 'skills',
    title: 'What are skills and Super Skills?',
    lead: 'A skill is a folder with a SKILL.md file that teaches an agent how to do one kind of job. A Super Skill also carries the code and the checks to do it and prove it.',
    urdu: 'Skill ek folder ha jis mein SKILL.md hoti ha, jo agent ko ek kaam ka tareeqa sikhati ha. Super Skill us kaam ka code aur checks bhi saath laati ha.',
    sections: [
      ['The SKILL.md format', [
        'Agent Skills is an open format first published by Anthropic and now read by several agents. A skill is a folder:',
        '- `SKILL.md`: a short header with a `name` and a `description`, then plain instructions.',
        '- Optional scripts, templates or reference files next to it.',
        'The agent only reads the description at first. When a task matches, it opens the full instructions. So you can have many skills installed without filling the agent\'s memory.',
      ]],
      ['Skills vs AGENTS.md vs a pack', [
        '- **AGENTS.md** is one file of house rules for a project ("use pnpm", "never edit migrations").',
        '- **A skill** is reusable know-how for one kind of job, across projects.',
        '- **A Super Skill** is a LogicPacks pack exported as a standard skill: the instructions plus the code and the checks, so it does the whole job and proves it. The logicpacks CLI writes one with `logicpacks superskill export <pack>`.',
      ]],
      ['Write good skills', [
        'Be specific in the description (when to use it), keep steps short, and say how to check the result. If a step needs a secret, name the key, never paste its value.',
      ]],
    ],
    tryIt: {
      intro: 'Write your first skill for Claude Code (other agents that support skills have their own folder; check their docs):',
      cmds: ['mkdir -p ~/.claude/skills/commit-message', 'printf -- "---\\nname: commit-message\\ndescription: Write a git commit message for the staged changes.\\n---\\nRead git diff --staged. Write one short summary line, then a blank line, then why the change was made.\\n" > ~/.claude/skills/commit-message/SKILL.md'],
      after: 'Stage a change and ask your agent: "write a commit message". Then open the file and improve it. That is the whole loop.',
    },
  },
  {
    slug: 'mcp',
    title: 'What is MCP, and how do agents use tools?',
    lead: 'MCP, the Model Context Protocol, is an open standard for plugging tools into any agent: one server, every agent that speaks MCP.',
    urdu: 'MCP ek open standard ha jis se koi bhi tool har agent mein lag jata ha. Ek server banao, har MCP agent use kr sakta ha.',
    sections: [
      ['Tools, not just text', [
        'On its own a model can only write text. Tools let it act: search the web, query a database, open a ticket. MCP is the plug: an MCP server lists its tools with a name, a description and the inputs it takes, and the agent (the client) calls them when it needs to.',
      ]],
      ['Local and remote servers', [
        '- **Local** servers run on your computer as a small program the agent starts.',
        '- **Remote** servers live at a URL. Public tools can work without an account; private ones sign in, usually with OAuth.',
        'Most agents (Claude Code, Codex, Cursor, Gemini CLI, OpenCode) and chat apps like Claude.ai and ChatGPT can connect to MCP servers.',
      ]],
      ['Be careful what you connect', [
        'A tool can do whatever its server allows. Connect servers you trust, give them the least access they need, and never put a raw API key where the agent can read it (' + ln('share-safely') + ').',
      ]],
    ],
    tryIt: {
      intro: 'Connect the LogicPacks remote MCP server to Claude Code. Its public tools (search_packs, get_pack, convert_repo) need no account:',
      cmds: ['claude mcp add --transport http logicpacks https://mcp.logicpacks.io/mcp'],
      after: 'Then ask: "Use the logicpacks tools to look up the repo Tech-Realm/pack-protocol as a pack." In Claude.ai or ChatGPT, add the same URL under Settings > Connectors.',
    },
    more: [['Pack Mode over MCP', '/docs/mcp']],
  },
  {
    slug: 'packs',
    title: 'What is a pack?',
    lead: 'A pack is everything the next agent or developer needs to take over a codebase safely, written down in an open format.',
    urdu: 'Pack mein woh sab hota ha jo agle agent ya developer ko codebase sambhalne ke liye chahiye: maqsad, playbooks, mocks aur keys jo woh use kr sake magar dekh na sake.',
    sections: [
      ['What is inside', [
        'Code alone is not enough. The next person also needs to know what it is for, how to run it, which services it calls and how to change it without breaking things. A pack carries:',
        '- the core logic and purpose, in plain words;',
        '- playbooks for design, deploy, CI/CD and security;',
        '- the names of the keys it needs (never the values), with local mocks for the ones you do not have;',
        '- rules for the agent working on it.',
      ]],
      ['The Pack Protocol is open', [
        'The format is the Pack Protocol: open source under Apache-2.0, with JSON schemas, a registry API and a conformance suite, at [github.com/Tech-Realm/pack-protocol](https://github.com/Tech-Realm/pack-protocol). Anyone can read packs, host a registry or build it into an agent.',
      ]],
      ['From any GitHub repo', [
        'Swap github.com for logicpacks.io in a public repo link and you get it as a pack. No account needed.',
      ]],
    ],
    tryIt: {
      intro: 'Open a real repo as a pack, in the browser or as markdown your agent can read:',
      cmds: ['curl -s https://logicpacks.io/Tech-Realm/pack-protocol.md | head -40'],
      after: 'Or open [logicpacks.io/Tech-Realm/pack-protocol](/Tech-Realm/pack-protocol). Try it with any public repo you like.',
    },
    more: [['The pack format', '/docs/packs'], ['Pack Protocol', '/protocol']],
  },
  {
    slug: 'share-safely',
    title: 'Sharing a codebase with a person and their agent, safely',
    lead: 'GitHub shares the code. The hard part is the keys: never paste them into a chat, a .env you send, or an agent\'s context.',
    urdu: 'Code share krna aasan ha, keys mushkil. Keys kabhi chat ya .env mein na bhejein. Har banday ko apni alag key do jo woh use kre magar dekh na sake, aur jab chaho wapas le lo.',
    sections: [
      ['Why sending keys goes wrong', [
        'A Stripe, Supabase or OpenAI secret key usually gives full access. Once someone has it, you cannot take it back without rotating it everywhere, and you cannot tell their calls from yours. An agent that sees a key can also leak it into logs, commits or chats.',
      ]],
      ['The safe pattern', [
        '- **Mocks first:** they run the app on local mocks with demo data (' + ln('mocks') + '). Often that is all they need.',
        '- **One key per person:** when they need the live service, give them their own access, not your key.',
        '- **Use, never see:** their agent gets a placeholder; the real value is added on your machine, only for hosts you allow.',
        '- **Expire and revoke:** access ends by itself, or at once when you say so.',
      ]],
      ['How LogicPacks does it', [
        'Your key sits in an encrypted vault on your machine. A teammate\'s calls go through your machine, which adds the key and scrubs it from the response, so access pauses while your machine is offline. You can cap what each person spends (logicpacks keys cap), but the cap is an estimate, so for metered APIs also set a spending limit at the provider.',
      ]],
    ],
    tryIt: {
      intro: 'Install the CLI, store a key once (hidden prompt), then share it with someone for a week and take it back:',
      cmds: ['pipx install logicpacks', 'logicpacks login', 'logicpacks key add OPENAI_API_KEY --hosts api.openai.com --rate 60', 'logicpacks share OPENAI_API_KEY @friend --ttl 7d', 'logicpacks revoke OPENAI_API_KEY --from @friend'],
      after: 'Before you push anything, `logicpacks scan` checks your files, .env included, for keys.',
    },
    more: [['Keys in plain words', '/docs/security'], ['Sharing docs', '/docs/sharing']],
  },
  {
    slug: 'mocks',
    title: 'Mocks and demo data: building without paid API keys',
    lead: 'A mock is a fake version of an API that answers like the real one. With mocks, anyone can run and change an app before a single paid key is shared.',
    urdu: 'Mock ek nakli API ha jo asli jaisa jawab deti ha. Is se app bina paid keys ke chal jati ha, aur koi paisa kharch nahi hota.',
    sections: [
      ['Why mock', [
        '- New contributors can start in minutes instead of waiting for access.',
        '- Nobody burns your credits while experimenting.',
        '- Tests run the same way every time, offline.',
      ]],
      ['Stateful mocks', [
        'A simple mock returns the same canned answer. A stateful mock remembers: create a customer, then list customers, and it is there. That is enough to click through most of an app. LogicPacks starts a local stateful mock with demo data for every key you do not have.',
        'Many providers also have a test mode (Stripe test keys, a separate staging Supabase project). Use those when you need the real behaviour, and share them through LogicPacks too.',
      ]],
      ['Know the limits', [
        'A mock is not the real service. Before you ship, test the parts that matter against the real API or its test mode.',
      ]],
    ],
    tryIt: {
      intro: 'Clone one of our open-source apps with a pack and local mocks for its six AI keys (needs uv):',
      cmds: ['uvx logicpacks@latest add github.com/waleedsworld/ai-seo-tool --clone', 'cd ai-seo-tool && cat LOGICPACKS.md', './lp-mock.sh &'],
      after: 'Then run the app through `./lp-run.sh <command>` with the run command listed in LOGICPACKS.md. The key table there shows which services are on mocks.',
    },
  },
  {
    slug: 'add-a-contributor',
    title: 'Adding a contributor, and removing them',
    lead: 'Adding someone should take one step, and removing them should leave nothing to clean up.',
    urdu: 'Kisi ko project mein add krna ek step ho, aur nikalna bhi aasan: un ki access wapas lo aur GitHub se hata do, koi key rotate nahi krni.',
    sections: [
      ['Invite', [
        'Open `logicpacks.io/<owner>/<repo>/invite` for your repo (or use the MCP tool `invite_contributor`). It invites them on GitHub with your own login, gives them the pack and the keys they need inside your rules, and sends a link their agent checks and confirms. LogicPacks never stores your keys or your GitHub token.',
        'Their agent then runs `uvx logicpacks@latest add github.com/<owner>/<repo> --clone` and can run the app on mocks right away.',
      ]],
      ['Set the rules up front', [
        '- Which keys, and only for which hosts.',
        '- How long: keys expire.',
        '- How fast: a rate limit per key.',
        '- Dev or test keys where you can, so even a mistake stays small.',
      ]],
      ['Offboard', [
        'Take back each key and remove them from the repo. Your real keys never left your machine, so there is nothing to rotate.',
      ]],
    ],
    tryIt: {
      intro: 'See who has access to what, then remove someone:',
      cmds: ['logicpacks grants', 'logicpacks revoke OPENAI_API_KEY --from @friend', 'gh api -X DELETE repos/<owner>/<repo>/collaborators/<their-github-user>'],
      after: 'The last line uses the GitHub CLI with your own login. You can also remove them in the repo\'s Settings > Collaborators.',
    },
  },
  {
    slug: 'remix',
    title: 'Remixing an app: the Edit button',
    lead: 'Found an open-source app you like? Make your own version of it, with your own keys, and keep credit to the original.',
    urdu: 'Koi open-source app pasand aai? Us ka apna version banao, apni keys ke saath, aur asal banane walon ko credit do.',
    sections: [
      ['What a remix is', [
        'A remix is a fork you actually run and change. Every public repo has an Edit page at `logicpacks.io/<owner>/<repo>/edit`. It shows the licence, then one command that forks the repo to your GitHub with your own login, clones it, builds the pack and starts the app on local mocks.',
      ]],
      ['Check the licence first', [
        'MIT and Apache-2.0 let you change and share your version if you keep the notice. No licence means you may read the code, not reuse it. The Edit page tells you which one applies.',
      ]],
      ['Your keys, never the owner\'s', [
        'The original owner\'s keys are never part of a remix. Your version runs on mocks until you add your own keys with `logicpacks key add NAME`.',
      ]],
      ['Give credit, get credit', [
        'Your fork\'s README gets a "Remixed from" line and its own Edit button, so others can remix yours. Owners can show the badge too: `https://logicpacks.io/badge/edit.svg`.',
      ]],
    ],
    tryIt: {
      intro: 'Remix the Pack Protocol repo with the GitHub CLI and the logicpacks CLI:',
      cmds: ['gh repo fork Tech-Realm/pack-protocol --clone=false', 'gh repo clone <you>/pack-protocol && cd pack-protocol', 'uvx logicpacks@latest add github.com/Tech-Realm/pack-protocol --clone'],
      after: 'Or open [logicpacks.io/Tech-Realm/pack-protocol/edit](/Tech-Realm/pack-protocol/edit) and follow it.',
    },
  },
  {
    slug: 'put-it-live',
    title: 'Putting it live',
    lead: 'Deploy with `logicpacks deploy` where it is available, or host anywhere. Either way, live keys are yours and set on the host, never in the code.',
    urdu: 'App ko live krne ke liye `logicpacks deploy` use kro jahan available ho, warna kahin bhi host kro. Keys host pe set kro, code mein kabhi nahi.',
    sections: [
      ['Your agent can do it for you', [
        'You do not need to know GitHub or Cloudflare first. Ask your agent to put the site online with a pack: `github-ops-public/github-pages` publishes a static site on GitHub Pages under your own free GitHub account, and `cloudflare-public/tunnel-quick` gives a temporary public link straight from your computer with no account at all. You only sign up for a free account when the agent asks. Every pack also includes a deploy playbook (`.logicpacks/pack/playbooks/deploy.md`) so the agent knows how this app is meant to run.',
      ]],
      ['Host anywhere', [
        '- **Static sites and front ends:** Vercel, Netlify or Cloudflare Pages all have free plans.',
        '- **Servers and APIs:** Render, Fly.io, Railway, or a small server of your own.',
        'Check each one\'s current free limits before you choose.',
      ]],
      ['Keys in production', [
        'Set live keys as environment variables in the host\'s dashboard. Use your own keys, never a key someone shared with you for development. Keep `.env` in `.gitignore`, and run `logicpacks scan` before you push.',
      ]],
    ],
    tryIt: {
      intro: 'Build a front end and put it on Vercel from the terminal (it asks you to log in the first time):',
      cmds: ['npm run build', 'npx vercel'],
      after: 'Netlify: `npx netlify-cli deploy`. Cloudflare Pages: `npx wrangler pages deploy dist`. Ask your agent to follow the deploy playbook in the pack.',
    },
  },
  {
    slug: 'prompt-and-review',
    title: 'Prompting and reviewing agent work: verify, don\'t trust',
    lead: 'An agent saying "done" is a claim. Your job is to check it.',
    urdu: 'Agent "done" kahe toh woh sirf daawa ha. Khud check kro: diff parho, app chalao, tests chalao.',
    sections: [
      ['Prompt like a good manager', [
        '- **One task at a time,** small enough to review in a few minutes.',
        '- **Say what done means:** "the signup form rejects an empty email and the test passes".',
        '- **Ask for a plan first** on anything big, and correct the plan before it writes code.',
        '- **Give context:** the file, the error message, a screenshot.',
      ]],
      ['Review like it is someone else\'s code', [
        '- Read the diff. Look for files it should not have touched.',
        '- Run the app yourself and click through the change.',
        '- Run the tests. Ask it to add one for the bug it fixed.',
        '- Watch for invented things: functions, packages or API fields that do not exist.',
        '- Never let a key end up in a commit.',
      ]],
      ['When it goes in circles', [
        'Stop it. Undo with git, write down what you learned in the prompt, and start a fresh session. A clean start with a better prompt beats ten corrections.',
      ]],
    ],
    tryIt: {
      intro: 'Make reviewing a habit: see what changed, and block keys from ever being committed:',
      cmds: ['git diff --stat', 'logicpacks scan --install-hook'],
      after: 'The hook runs `logicpacks scan --staged` before every commit and refuses anything that looks like a key.',
    },
  },
  {
    slug: 'costs',
    title: 'Costs: free tiers, student options, staying within budget',
    lead: 'You can learn and build a lot for free. The money goes to model use and paid APIs, so watch those two.',
    urdu: 'Seekhna aur banana kaafi had tak free ho sakta ha. Paisa model aur paid APIs pe lagta ha, un pe nazar rakho aur limit lagao.',
    sections: [
      ['Free to start', [
        '- **LogicPacks:** free, no account needed for public packs, the URL swap or local mocks.',
        '- **Agents:** Gemini CLI has a free tier with a Google account; GitHub Copilot has a free plan; OpenCode and Gemini CLI are open source.',
        '- **Local models:** tools like Ollama run open models on your own computer at no cost beyond your hardware.',
        '- **Hosting:** Vercel, Netlify and Cloudflare Pages have free plans (' + ln('put-it-live') + ').',
        ...(GPU_GRANTS_LIVE ? [`- **GPUs:** ${GPU_LINE} Live hourly prices: [logicpacks.io/gpu](/gpu).`] : []),
      ]],
      ['Students', [
        'The GitHub Student Developer Pack ([education.github.com/pack](https://education.github.com/pack)) gives verified students free access to GitHub Copilot and offers from other developer tools. Check the current list there.',
      ]],
      ['Stay within budget', [
        '- Build on mocks (' + ln('mocks') + ') so experiments cost nothing.',
        '- Set a monthly spending limit in every provider\'s dashboard (OpenAI, Anthropic, Google and others have one).',
        '- Share per-person, rate-limited keys instead of your main key (' + ln('share-safely') + ').',
        '- Use a smaller, cheaper model for simple or bulk tasks.',
        '- Free tiers change: check the provider\'s pricing page before you rely on one.',
      ]],
    ],
    tryIt: {
      intro: 'Run a small open model on your own computer for free with Ollama (install it from ollama.com first):',
      cmds: ['ollama run llama3.2'],
      after: 'Then open your provider dashboards and set a spending limit today, before you need it.',
    },
    more: [['LogicPacks pricing', '/pricing'], ...(GPU_GRANTS_LIVE ? [['GPU prices and grants', '/gpu']] : [])],
  },
  {
    slug: 'github-and-cloudflare',
    title: 'GitHub and Cloudflare, in plain words',
    lead: 'Two names you will hear all the time. GitHub keeps your code and its history. Cloudflare sits in front of websites and can put one online.',
    urdu: 'GitHub aap ka code aur us ki history sambhalta ha. Cloudflare websites ke aage baithta ha aur site ko online bhi kr sakta ha. Dono ke free plans hein.',
    sections: [
      ['GitHub: where code lives', [
        '- **Repository (repo):** a project folder with its full history. Every change is a commit you can look at or undo.',
        '- **Public or private:** a public repo anyone can read; a private one only people you invite.',
        '- **Collaborators:** people you add to a repo, and remove again (' + ln('add-a-contributor') + ').',
        '- **Pull request:** a proposed change that someone reviews before it goes in.',
        '- **GitHub Pages:** free hosting for a static site (HTML, CSS, JavaScript) straight from a repo.',
      ]],
      ['Cloudflare: in front of websites', [
        '- **DNS:** turns a name like logicpacks.io into the address of the computer that serves it.',
        '- **Cloudflare Pages:** free hosting for static sites and front ends, much like GitHub Pages.',
        '- **Tunnels:** a public link to something running on your own computer, without opening your router. A quick tunnel needs no account and gives a temporary `trycloudflare.com` link.',
      ]],
      ['Your agent can drive both', [
        'You do not have to learn every button. With the GitHub CLI (`gh`) your agent can make repos, open pull requests and turn on Pages using your own login. The public packs `github-ops-public/github-pages` and `cloudflare-public/tunnel-quick` give it the steps. You stay the owner: the accounts and keys are yours.',
      ]],
    ],
    tryIt: {
      intro: 'Make your first repo with the GitHub CLI (it asks you to log in once), then share something from your computer with a quick tunnel (install `cloudflared` from Cloudflare first):',
      cmds: ['gh auth login', 'gh repo create my-first-site --public --clone', 'cloudflared tunnel --url http://localhost:8000'],
      after: 'The tunnel prints a `trycloudflare.com` link that works while the command runs. Stop it with Ctrl+C and the link stops too.',
    },
    more: [['Putting it live', '/learn/put-it-live'], ['Packs', '/packs']],
  },
  {
    slug: 'license-your-code',
    title: 'Licensing your own code',
    lead: 'A licence says what other people may do with your code. Without one, nobody may reuse it, even if they can see it.',
    urdu: 'License batata ha ke log aap ke code ke saath kya kr sakte hein. License na ho toh code dekh sakte hein magar use nahi kr sakte. Kisi ko repo mein add krna license nahi hota.',
    sections: [
      ['No licence means all rights reserved', [
        'Code you write is yours by copyright, unless a job or a contract says otherwise. If your repo has no licence, others may read it on GitHub but may not copy, change or share it. That is a fine choice for client work and private projects. It is a bad one for open source: nobody can safely build on it.',
      ]],
      ['The common choices', [
        '- **MIT:** short and permissive. Anyone may use, change and sell it if they keep your copyright notice.',
        '- **Apache-2.0:** permissive like MIT, plus an explicit patent grant. Pack Protocol uses it.',
        '- **GPL-3.0:** anyone who shares a changed version must share its source under the same licence.',
        '- **Proprietary:** no public licence; you decide case by case, in writing.',
        'Not sure? [choosealicense.com](https://choosealicense.com) explains each one in plain words.',
      ]],
      ['Access is not a licence', [
        'Inviting someone to a private repo gives them access, not rights. If a teammate, student or freelancer works on your code, write down who owns the work and what they may do with it, even in a short email. And when the work ends, take the access back (' + ln('add-a-contributor') + ').',
      ]],
      ['Licence, then share', [
        'Pick the licence before you make a repo public or share it as a pack. The Edit page of a public repo shows its licence to everyone who wants to remix it (' + ln('remix') + '). This is general information, not legal advice.',
      ]],
    ],
    tryIt: {
      intro: 'See the licences GitHub knows, read one, and add it to your repo as a LICENSE file:',
      cmds: ['gh repo license list', 'gh repo license view MIT', 'gh repo license view MIT > LICENSE'],
      after: 'Open LICENSE and fill in the year and your name, then commit it. On github.com: Add file, Create new file, name it LICENSE and pick a template.',
    },
    more: [['Remixing an app', '/learn/remix'], ['Sharing safely', '/learn/share-safely']],
  },
];

export const LESSONS = ORDER.map((slug) => ALL.find((l) => l.slug === slug));

// Modules (Waleed 2026-12-05: "proper modules, Coursera kind of effect"), in ORDER.
export const MODULES = [
  { n: 1, title: 'Agents & tools', lessons: ['ai-coding-agents', 'ade-vs-ide', 'skills', 'mcp', 'github-and-cloudflare'] },
  { n: 2, title: 'Packs & sharing', lessons: ['packs', 'share-safely', 'license-your-code', 'mocks', 'add-a-contributor'] },
  { n: 3, title: 'Build & ship', lessons: ['remix', 'put-it-live', 'prompt-and-review', 'costs'] },
];
export const moduleOf = (slug) => MODULES.find((m) => m.lessons.includes(slug)) ?? null;
export const LESSON_MINUTES = 5;

export const lessonPath = (l) => `${COURSE.path}/${l.slug}`;
export const lessonBySlug = (slug) => LESSONS.find((l) => l.slug === slug) ?? null;
export const lessonIndex = (slug) => LESSONS.findIndex((l) => l.slug === slug);

// Split `code` and [text](href) out of a string, for the page and for markdown.
export function tokens(s) {
  const out = [];
  const re = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: 'text', v: s.slice(last, m.index) });
    if (m[1] != null) out.push({ t: 'code', v: m[1] });
    else if (m[2] != null) out.push({ t: 'link', v: m[2], href: m[3] });
    else out.push({ t: 'b', v: m[4] });
    last = re.lastIndex;
  }
  if (last < s.length) out.push({ t: 'text', v: s.slice(last) });
  return out;
}
