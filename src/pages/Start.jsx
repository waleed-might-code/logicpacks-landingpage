import LabShell, { Cmd, Label, mono, serif } from '../components/LabShell';
import { ANY_OS_ADD, LIVE } from '../release';
import SUMS from '../installSums.json';

// /start (also /install in a browser): the one-line installer. curl gets the script itself (functions/_middleware.js);
// this page says what it does, shows its SHA-256 and how to undo it. Script source: install/lp.sh in Tech-Realm/logicpacks-cli
// (/install.sh is the lpc installer now; given a repo or --start it hands over to lp.sh, so these lines keep working).
export const START = {
  line: 'curl -fsSL https://logicpacks.io/install | sh -s -- github.com/owner/repo',
  cliOnly: 'curl -fsSL https://logicpacks.io/install | sh',
  windows: "$env:LOGICPACKS_REPO='github.com/owner/repo'; irm https://logicpacks.io/install.ps1 | iex",
  uvx: 'uvx logicpacks@latest add github.com/owner/repo --clone',
  prompt: 'Use logicpacks.io: read this pack, run the app on mocks, explain what it does, and ask me what I want to build or change. When I want it online, deploy it with logicpacks deploy and give me the link (no dev setup? use a free LogicPacks machine: ssh -p 2200 m.logicpacks.io).',
  freeModel: 'opencode/big-pickle',
};

const STEPS = [
  ['The logicpacks CLI', 'into ~/.logicpacks. It uses your Python 3.9+, or brings its own private Python 3.12 when there is none. The download is checked against its SHA-256.'],
  ['An AI agent', 'Claude Code, Codex, Cursor or OpenCode, whichever you already have. With none, it installs OpenCode (open source) and uses its free model.'],
  ['LogicPacks in that agent', 'logicpacks mcp install <agent> --apply adds the LogicPacks MCP server and keeps a backup of the agent’s config.'],
  ['The repo, on mocks', 'logicpacks add github.com/owner/repo --clone clones it into the current folder. Any API key you don’t have gets a local mock with demo data, so the app runs with no keys.'],
  ['The agent, with a first prompt', 'It opens in the repo and asks what you want to build or change.'],
];

const link = 'underline decoration-line underline-offset-4 hover:text-ink';

export default function Start() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-12 pt-32 sm:px-8 md:pt-40">
        <Label>Start</Label>
        <h1 style={serif} className="mt-8 max-w-[18ch] text-[48px] leading-[0.98] text-ink sm:text-[80px]">
          Start on any repo with AI.
        </h1>
        <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-muted">
          One line installs LogicPacks and an AI agent if you don’t have one. Then it opens the agent in the repo, running on local mocks.
          You don’t need an account or an API key, and nothing runs with sudo.
        </p>
        {LIVE.windows && (
          <p data-testid="any-os" className="mt-4 max-w-[42rem] border-l border-muted pl-4 text-[16px] leading-relaxed text-ink [overflow-wrap:anywhere]">
            LogicPacks runs on macOS, Linux and Windows. No terminal needed: ask your agent in any agent IDE’s chat (Claude Code, Cursor, Codex, VS Code) to run{' '}
            <code className="font-mono text-[14px]">{ANY_OS_ADD}</code> and it does the rest.
          </p>
        )}
        <div className="mt-10 grid max-w-[52rem] gap-3">
          <div className={`${mono} text-faint`}>macOS · Linux</div>
          <Cmd text={START.line} />
          <div className={`${mono} mt-4 text-faint`}>Only the CLI, no agent or repo</div>
          <Cmd text={START.cliOnly} />
          {LIVE.startWindows && (
            <>
              <div className={`${mono} mt-4 text-faint`}>Windows PowerShell</div>
              <Cmd text={START.windows} prompt="PS>" />
            </>
          )}
          <div className={`${mono} mt-4 text-faint`}>Already have uv and an agent?</div>
          <Cmd text={START.uvx} />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 style={serif} className="text-[36px] leading-none text-ink">What it does</h2>
            <p className="mt-4 text-[15px] text-muted">
              It lists what it will add and asks once before it installs anything. Anything you already have is skipped, so running it again is safe.
            </p>
          </div>
          <ol className="grid gap-4 md:col-span-8">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl border border-line bg-[#141413] p-5">
                <div className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</div>
                <h3 className="mt-2 text-[17px] text-ink">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <h2 style={serif} className="text-[36px] leading-none text-ink md:col-span-4">The free model</h2>
          <div className="min-w-0 space-y-4 text-[15px] leading-relaxed text-muted [overflow-wrap:anywhere] md:col-span-8">
            <p>
              With no agent installed, you get OpenCode and its free model <code className="font-mono text-ink">{START.freeModel}</code>, served by OpenCode Zen. It needs no account and no key.
              Your prompts and the code the agent reads go to OpenCode Zen. Before it opens the agent, the script checks that the model answers. Free models are sometimes busy: if none answers, it asks you to add your own key with <code className="font-mono text-ink">opencode auth login</code> (Anthropic, OpenAI, OpenRouter and others).
            </p>
            <p>
              If you already use OpenCode with your own model, or Claude Code, Codex or Cursor, the script uses that and changes nothing about your model.
            </p>
            <p>The first prompt:</p>
            <pre className="whitespace-pre-wrap rounded-xl border border-line bg-[#141413] p-4 font-mono text-[13px] text-ink">{START.prompt}</pre>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <h2 style={serif} className="text-[36px] leading-none text-ink md:col-span-4">Read it first</h2>
          <div className="min-w-0 space-y-4 text-[15px] leading-relaxed text-muted [overflow-wrap:anywhere] md:col-span-8">
            <p>
              The script is <a className={link} href="/lp.sh">/lp.sh</a> ({SUMS['lp.sh'].lines} lines of plain sh); /start serves the same file. /install is the lpc installer: given a repo it runs this script.
              Windows: <a className={link} href="/start.ps1">/start.ps1</a>.
            </p>
            <p className="break-all font-mono text-[12px] text-ink" data-testid="sha-sh">SHA-256 lp.sh {SUMS['lp.sh'].sha256}</p>
            <p className="break-all font-mono text-[12px] text-ink" data-testid="sha-ps1">SHA-256 lp.ps1 {SUMS['lp.ps1'].sha256}</p>
            <p>To check the file before you run it:</p>
            <Cmd text="curl -fsSL https://logicpacks.io/lp.sh -o lp.sh && shasum -a 256 lp.sh && sh lp.sh github.com/owner/repo" />
            <p>
              Options: <code className="font-mono text-ink">-y</code> answers yes, <code className="font-mono text-ink">--agent opencode|claude|codex|cursor</code> picks the agent, <code className="font-mono text-ink">--model provider/model</code> sets the OpenCode model.
              Without a repo, it asks you for one or starts an empty project.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-site gap-8 px-4 py-14 sm:px-8 md:grid-cols-12">
          <h2 style={serif} className="text-[36px] leading-none text-ink md:col-span-4">Undo</h2>
          <div className="space-y-3 text-[15px] leading-relaxed text-muted md:col-span-8">
            <Cmd text="logicpacks uninstall" />
            <p>This removes the CLI, the PATH line it added and its MCP entries in your agents. Your key vault stays unless you add --purge.</p>
            <p>
              If the script installed OpenCode: <code className="font-mono text-ink">rm -rf ~/.opencode ~/.config/opencode ~/.local/share/opencode</code>. The cloned repo is a normal folder you can delete.
            </p>
          </div>
        </div>
      </section>
    </LabShell>
  );
}
