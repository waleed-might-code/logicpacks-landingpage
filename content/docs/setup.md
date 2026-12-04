# Set up LogicPacks (for AI agents)

You are an AI agent (Claude Code, Codex, OpenCode or similar) and your user wants LogicPacks on this computer.
Run these steps yourself with your shell tool, in order. No licence, account or API key is needed.
If you cannot run commands, show each one to your user and ask them to run it.

LogicPacks gives agents tested packs (spec + code + outcome checks) in spaces, and keeps API keys in a local
vault that agents use without seeing them. Everything goes through one command line tool, `lp`.

Scripts below are on `https://logicpacks.io`. If your user or the installer named another site, use that base URL instead.

{{STATUS}}

Setting up the LogicPacks workspace app instead (the earlier product, with its own `lp` helper)? Use https://logicpacks.io/workspace-setup.md

## 1. Install lp

macOS and Linux:

```sh
curl -fsSL https://logicpacks.io/lp.sh | sh
```

Windows (PowerShell):

```powershell
irm https://logicpacks.io/lp.ps1 | iex
```

It installs to `~/.logicpacks/bin` (Windows: `%USERPROFILE%\.logicpacks\bin`), checks the SHA-256 of the download,
and brings its own Python 3.12 if the computer has no Python 3.9+. No sudo or admin.

Important: macOS and Linux have a printer command `/usr/bin/lp`. In this session always call
`~/.logicpacks/bin/lp` by its full path. New shells get `~/.logicpacks/bin` first on PATH.
On Windows call `%USERPROFILE%\.logicpacks\bin\lp.cmd` (in Windows PowerShell 5.1 a plain `lp` is the Out-Printer alias).

## 2. Start the key service (keyd)

```sh
~/.logicpacks/bin/lp keyd install
sleep 3
~/.logicpacks/bin/lp keyd status
```

`keyd install` registers keyd to start at login (launchd on macOS, a scheduled task on Windows, a systemd user
unit on Linux) and starts it; it takes a second or two to come up. If `keyd status` still says it is not running
(for example in a container without systemd), run `~/.logicpacks/bin/lp keyd start`.


## 3. Check and report

```sh
~/.logicpacks/bin/lp doctor
```

Show your user the full doctor output and say what you installed and where. `python`, `lp`, `home`, `vault`
and `keyd` must be `ok`. Lines marked `--` are optional or created later (for example `ca` on the first `lp run`,
`identity` only for sharing, `cloudflared` only for `lp host up`, `git` for cloning spaces); if `registry`
(api.logicpacks.io) shows `--`, local spaces, packs and keys still work. Say what each `--` line means for your user.

## Next

- `lp pack find <words>` finds packs; `lp pack use <space>/<pack>` prints the spec and which keys are ready.
- `lp key add NAME --hosts api.example.com` stores a key (the value is read from stdin or a hidden prompt, never argv).
- `lp run -- <command>` runs a command with sealed key placeholders; `lp pack check <space>/<pack>` proves a pack works.


---

# Agent phrasebook: what the user says, what you run

You are an AI agent. Your user says things like "use logicpacks.io to ...". This page tells you which `lp` command does it.
`lp` is one command line tool (Python 3.9+, nothing else), also installed as `logicpacks`. Run the commands yourself with your shell tool.
If `lp --version` does not print `lp 1.x`, your shell found the printer command `/usr/bin/lp`: use `logicpacks` (same tool) or `~/.logicpacks/bin/lp`.

**First, every session: run `logicpacks me` and follow what it says.** It is how your user works (approval rules, don'ts,
technical level, writing style, budget/free-first). When they correct you or tell you how they like something, save it:
`logicpacks me learn "<the preference>" --why "<what happened>"`. Before running a pack for the first time, tell the user
what it will do and ask.

## Ledgers (notes): the user's notebooks, shared with people and their agents

| The user says | You run |
|---|---|
| "add this to my ledger" / "note this down" / "add this to cherry" | `logicpacks note add "the text"` (main ledger, category Inbox). Titled: `logicpacks note add "Title" --body "..." --category How-To` |
| "add this to the bringit ledger" | `logicpacks note add "..." --ledger bringit` (someone else's: `--ledger @waleed/bringit`) |
| "dump this log / output in my ledger" | `<command> \| logicpacks note dump` or `logicpacks note dump --file out.log` |
| "what do my notes say about X?" | `logicpacks note search X` then `logicpacks note read <note>` (search all ledgers before answering from memory) |
| "leave a note for @haroon's agent that ..." | `logicpacks comment add <note> "..." --ledger <ledger you share with @haroon>`, or `logicpacks note add "..." --ledger <that ledger>` |
| "pack X fails / report a bug in X" | `logicpacks comment add <space>/<pack>@<version> "what fails, the error" --kind issue` |
| "I fixed X" (your own pack, after editing it) | `logicpacks comment add <space>/<pack>@<version> "what you fixed" --kind fix --closes <issue id>` (pushes the new version) |
| "any new comments for me?" / "what's new?" | `logicpacks inbox` |
| "remember that I like X" / "don't do Y again" | `logicpacks me learn "X" --why "..."` (shows up for every agent next time) |
| "how do I like things?" / start of any task | `logicpacks me` |
| "make a skill from how I like X" | `logicpacks skill draft --section style` (or `--note <how-to note>`); the user confirms, then `logicpacks skill sync` installs it into Claude Code, Codex, OpenCode |
| "share my bringit ledger with @haroon" | `logicpacks ledger share bringit --to @haroon [--role read\|comment\|write]`; they run `logicpacks ledger accept <id>` |
| "which ledgers do I have?" | `logicpacks ledger ls` |

Every command takes `--json`. Never put key values in notes: they are refused; write `{{key:NAME}}`. More: [ledgers.md](ledgers.md).

## Agent phrasebook (packs, keys, sharing)

| The user says | You run |
|---|---|
| "save / push this as a pack" | `lp push [folder]` (default: current folder). One line back, e.g. `Pushed @waleed/invoice-reconciliation v0.1.0 (private). 2 checks passed. Level L2 test-verified.` |
| "push it publicly" | `lp push [folder] --space <new-space-id> --public` (listed after review) |
| "update the pack" (after editing files) | `lp push [folder]` again: patch bump + a CHANGELOG.md line, checks re-run |
| "share X with @haroon" | `lp share <pack or space or KEY_NAME> @haroon [--role read\|write] [--ttl 7d]`. Nothing is shared until @haroon accepts. |
| "what was shared with me / any invites?" | `lp invites` (`--json` for machines) |
| "accept / reject that invite" | `lp invite accept <id>` / `lp invite reject <id>` |
| "cancel the invite I sent" | `lp invite cancel <id>` |
| "stop sharing with @haroon" | `lp unshare <thing> @haroon` (immediate) |
| "what packs do I have?" | `lp packs` (`--json`). The first number is your own packs; packs shared with you are counted separately ("1 space shared with you (1 pack)"). |
| "find a pack for X" | `lp pack find <words>`, `lp spaces search <words> [--category <slug>]` |
| "use pack X" / "how do I run X?" | `lp pack use <space>/<pack>` (spec, keys needed, which route runs) |
| "does X work?" / "verify X" | `lp pack check <space>/<pack>` (exit 0 = DONE: every automated check passed). A printed rubric is for you (the agent) or the user to judge by reading the result against the pack's spec/SPEC.md Goal; to record that judgment, use `lp review`. |
| "open / edit pack X" | `lp edit <space>/<pack>` prints the local folder (downloads it if needed) |
| "delete pack X" | `lp pack rm <space>/<pack>` (asks; `--yes` to skip) |
| "get the latest version of what was shared" | `lp space sync --all` |
| "run the workflow X" | `lp workflow run <space>/<pack> [--with name=value]` |
| "add my OpenAI key" | ask the user to run `lp key add OPENAI_API_KEY --provider openai` themselves (it reads the value from the prompt or stdin) |
| "which keys can I use?" | `lp keys` (`--json`): names, masked hints, where they work. Never the values. |
| "call the API with my key" | `lp run --keys OPENAI_API_KEY -- <command>` (the command sees a placeholder; keyd puts the real key on the wire) |
| "let @haroon use my key" | `lp share OPENAI_API_KEY @haroon --ttl 7d`, then `lp host up` on this machine |
| "remove / kill that key" | `lp key kill <NAME>` (deletes it and revokes every grant) |
| "review pack X" | `lp review <space>/<pack>@<version> --verdict approve\|reject\|needs-work --notes "<what you checked and saw>"` |
| "tell the team on Discord/Slack/Telegram/email" | `lp channel add ...` once, then `lp notify <channel> "<text>"` |
| "update lp" | `lp self-update` |
| "turn on Pack Mode in Claude Code / Codex / OpenCode / Cursor / Gemini" | `lp mcp install <client> --apply` (Claude Code: `claude mcp add --scope user logicpacks -- ~/.logicpacks/bin/logicpacks mcp`). See [mcp.md](mcp.md). |
| (Pack Mode, MCP tools present) "use logicpacks.io to do X" | `search_packs` then `get_pack` then `run_pack` then `check_pack`; ask before `push_pack`, `share`, `accept_invite` and `review_pack` |

Rules for agents:
- Never print, write or ask for a key value. Use key NAMES; `lp run` and `lp pack check` give your process placeholders (`lp_sealed_...`).
- Never paste secrets into packs: `lp push` and the registry refuse anything that looks like one.
- If a command prints a notice like `lp: 1 invite from @waleed: ...`, tell the user and ask before accepting.

## Install

macOS / Linux:

```sh
curl -fsSL https://logicpacks.io/lp.sh | sh
```

Windows (PowerShell):

```powershell
irm https://logicpacks.io/lp.ps1 | iex
```

It installs into `~/.logicpacks/bin` (Windows: `%USERPROFILE%\.logicpacks\bin`) as `lp` and `logicpacks`, checks the download's SHA-256, and puts that folder
first on PATH (ahead of /usr/bin) for new shells. macOS and Linux have a printer command `/usr/bin/lp`: in the shell that ran the installer, call
`~/.logicpacks/bin/lp` by its full path (or open a new shell). Check with `lp --version` (prints `lp 1.0.0` or later).

Then:

```sh
lp login                 # pick your @handle (asks, with a suggestion); registers this machine's key
lp doctor                # checks install, PATH (`lp` vs the printer), vault, keyd, registry, cloudflared
```

Without the script: `pipx install logicpacks` (or `uv tool install logicpacks`, `uvx logicpacks --help`): same tool, no
shell rc edits; update with `pipx upgrade logicpacks`.

**What gets installed, exactly:** `~/.logicpacks/bin/lp` and `logicpacks` (the program, plus a private Python only if you have
none), one PATH line in your shell rc file (marked `# LogicPacks`), and your data in `~/.logicpacks` (vault, identity, notes).
Nothing starts at login: the key service (keyd) starts when a run needs keys and stops after 15 idle minutes
(`logicpacks keyd install --at-login` only if you host keys for others). `logicpacks mcp install <agent> --apply` adds one MCP
entry and the small `logicpacks` skill to that agent. Remove everything: `logicpacks uninstall` (keeps your vault and notes;
`--purge` deletes them too).

Handles: lowercase, 3-30 characters, `a-z 0-9 _`, starting with a letter; words like `admin` and `logicpacks` are reserved.
Your profile is `logicpacks.io/@<handle>`. Signing in on a second machine with the same handle prints a code; approve it from the
first machine with `lp device approve <code>`.

Registry API: `https://api.logicpacks.io` (override with `LP_REGISTRY` or `lp login --registry <url>`).

More: [packs.md](packs.md) (format, routes, verification levels), [spaces.md](spaces.md), [keys.md](keys.md),
[sharing.md](sharing.md), [security.md](security.md), [updating.md](updating.md), [mcp.md](mcp.md), [protocol.md](protocol.md).
