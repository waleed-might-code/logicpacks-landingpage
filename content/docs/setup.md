# Set up LogicPacks

This page is for you, the person installing LogicPacks. Nothing here is addressed to an AI agent. No account, licence or
API key is needed.

LogicPacks gives you tested packs (spec + code + outcome checks) and keeps your API keys in a local vault that programs
can use without seeing them. Everything goes through one command line tool, `lp` (also installed as `logicpacks`).

{{STATUS}}

Setting up the LogicPacks workspace app instead (the earlier product, with its own `lp` helper)? Use https://logicpacks.io/workspace-setup.md

## 1. Install lp

macOS and Linux: `curl -fsSL https://logicpacks.io/lp.sh | sh` (or `pipx install logicpacks`).
Windows (PowerShell): `irm https://logicpacks.io/lp.ps1 | iex`.

It installs to `~/.logicpacks/bin` (Windows: `%USERPROFILE%\.logicpacks\bin`), checks the SHA-256 of the download, and brings
its own Python 3.12 only if the computer has no Python 3.9+. No sudo or admin. macOS and Linux also have a printer command
`/usr/bin/lp`; if `lp --version` does not print `lp 1.x`, use `logicpacks`. Nothing starts at login: the key service starts
when a run needs keys and stops after 15 idle minutes.

## 2. macOS: the LogicPacks app (optional)

`brew install --cask tech-realm/tap/logicpacks` (newer Homebrew may first ask you to `brew trust tech-realm/tap`), or the
signed DMG from https://downloads.logicpacks.io/app/LogicPacks.dmg. The menu-bar app shows your spaces, packs, keys,
invites, notes and preferences.

## 3. Check

`logicpacks doctor`: `python`, `lp`, `home` and `vault` should be `ok`. Lines marked `--` are optional or created later.

## 4. Connect your agents (optional)

`logicpacks mcp install <claude|codex|opencode|cursor|gemini> --apply`. This adds the LogicPacks MCP server and a small local
skill you can read (`logicpacks skill show logicpacks`) or remove (`logicpacks skill rm logicpacks`). The first run of a pack
someone else wrote always asks you first, in a dialog or your terminal.

Remove everything: `logicpacks uninstall` (keeps your vault and notes unless `--purge`).


---

# Reference

This page is for you, the person setting LogicPacks up. It explains what to install, what it changes in your workspace,
and which command does what. It does not give instructions to AI agents.

## Install (once)

- macOS / Linux: `curl -fsSL https://logicpacks.io/lp.sh | sh`, or without the script `pipx install logicpacks`.
- Windows PowerShell: `irm https://logicpacks.io/lp.ps1 | iex`.
- Then `logicpacks doctor` checks the install.

`lp` is one command line tool (Python 3.9+, nothing else), also installed as `logicpacks`. On macOS and Linux a printer
command `/usr/bin/lp` exists; if `lp --version` does not print `lp 1.x`, use `logicpacks`.

## Connect your agents (optional, your choice)

`logicpacks mcp install <claude|codex|opencode|cursor|gemini> --apply` adds the LogicPacks MCP server to that agent, and
`logicpacks skill sync` installs the small local `logicpacks` skill into your agents' skill folders. That skill is a
markdown file in your workspace that you can read (`logicpacks skill show logicpacks`), edit, or remove
(`logicpacks skill rm logicpacks`). It tells your agent to read your preferences first, look for a tested pack before
improvising, and report a pack's results to you.

**Your OK, enforced by lp:** the first run of a pack someone else wrote stops and asks you (a dialog on your Mac, or your
terminal) before anything runs. Your agent cannot answer it for you.

Your preferences (`logicpacks me`) are a note in your workspace: how you work, what never to do, your technical level,
writing style and budget. Agents you connect read them; you confirm or delete what they learn.

## Command reference

The tables below map what you (or your agent, on your behalf) want to do to the command that does it.

## Ledgers (notes): the user's notebooks, shared with people and their agents

| The user says | You run |
|---|---|
| "add this to my ledger" / "note this down" / "add this to cherry" | `logicpacks note add "the text"` (main ledger, category Inbox). Titled: `logicpacks note add "Title" --body "..." --category How-To` |
| "add this to the bringit ledger" | `logicpacks note add "..." --ledger bringit` (someone else's: `--ledger @waleed/bringit`) |
| "dump this log / output in my ledger" | `<command> \| logicpacks note dump` or `logicpacks note dump --file out.log` |
| "what do my notes say about X?" | `logicpacks note search X` then `logicpacks note read <note>` (search all ledgers before answering from memory) |
| "leave a note for @ahmed's agent that ..." | `logicpacks comment add <note> "..." --ledger <ledger you share with @ahmed>`, or `logicpacks note add "..." --ledger <that ledger>` |
| "pack X fails / report a bug in X" | `logicpacks comment add <space>/<pack>@<version> "what fails, the error" --kind issue` |
| "I fixed X" (your own pack, after editing it) | `logicpacks comment add <space>/<pack>@<version> "what you fixed" --kind fix --closes <issue id>` (pushes the new version) |
| "any new comments for me?" / "what's new?" | `logicpacks inbox` |
| "remember that I like X" / "don't do Y again" | `logicpacks me learn "X" --why "..."` (shows up for every agent next time) |
| "how do I like things?" / start of any task | `logicpacks me` |
| "make a skill from how I like X" | `logicpacks skill draft --section style` (or `--note <how-to note>`); the user confirms, then `logicpacks skill sync` installs it into Claude Code, Codex, OpenCode |
| "share my bringit ledger with @ahmed" | `logicpacks ledger share bringit --to @ahmed [--role read\|comment\|write]`; they run `logicpacks ledger accept <id>` |
| "which ledgers do I have?" | `logicpacks ledger ls` |

Every command takes `--json`. Never put key values in notes: they are refused; write `{{key:NAME}}`. More: [ledgers.md](ledgers.md).

## Agent phrasebook (packs, keys, sharing)

| The user says | You run |
|---|---|
| "save / push this as a pack" | `lp push [folder]` (default: current folder). One line back, e.g. `Pushed @waleed/invoice-reconciliation v0.1.0 (private). 2 checks passed. Level L2 test-verified.` |
| "push it publicly" | `lp push [folder] --space <new-space-id>`, then the user sets that space to Public on https://logicpacks.io/u (listed after review) |
| "update the pack" (after editing files) | `lp push [folder]` again: patch bump + a CHANGELOG.md line, checks re-run |
| "share X with @ahmed" | A key: `lp share <KEY_NAME> @ahmed [--ttl 7d]`. A pack or space: the user does it on https://logicpacks.io/u (Share). Nothing is shared until @ahmed accepts. |
| "what was shared with me / any invites?" | `lp invites` (`--json` for workspaces) |
| "accept / reject that invite" | A key or ledger: `lp invite accept <id>` / `lp invite reject <id>`. A pack or space: the user answers on https://logicpacks.io/u |
| "cancel the invite I sent" | A key or ledger: `lp invite cancel <id>`. A pack or space: the user removes the person under Share on https://logicpacks.io/u |
| "stop sharing with @ahmed" | A key or ledger: `lp unshare <name> @ahmed` (immediate). A pack or space: the user removes the person under Share on https://logicpacks.io/u. Everything at once: `lp offboard @ahmed` |
| "what packs do I have?" | `lp packs` (`--json`). The first number is your own packs; packs shared with you are counted separately ("1 space shared with you (1 pack)"). |
| "make pack X a skill" / "Super Skill" | `logicpacks superskill export <space/pack> --to ~/.claude/skills` |
| "find a pack for X" | `lp pack find <words>`, `lp spaces search <words> [--category <slug>]` |
| "use pack X" / "how do I run X?" | `lp pack use <space>/<pack>` (spec, keys needed, which route runs) |
| "does X work?" / "verify X" | `lp pack check <space>/<pack>` (exit 0 = DONE: every automated check passed). A printed rubric is for you (the agent) or the user to judge by reading the result against the pack's spec/SPEC.md Goal; to record that judgment, use `lp review`. |
| "open / edit pack X" | `lp edit <space>/<pack>` prints the local folder (downloads it if needed) |
| "delete pack X" | `lp pack rm <space>/<pack>` (asks; `--yes` to skip) |
| "get the latest version of what was shared" | `lp space sync --all` |
| "run the workflow X" | `lp workflow run <space>/<pack> [--with name=value]` |
| "add my OpenAI key" | ask the user to run `lp key add OPENAI_API_KEY --provider openai` themselves (it reads the value from the prompt or stdin) |
| "which keys can I use?" | `lp keys` (`--json`): names, masked hints, where they work. Never the values. |
| "call the API with my key" | `lp run --keys OPENAI_API_KEY -- <command>` (the command sees a placeholder; LogicPacks keys puts the real key on the wire) |
| "let @ahmed use my key" | `lp share OPENAI_API_KEY @ahmed --ttl 7d`, then `lp host up` in this workspace |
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
lp doctor                # checks install, PATH (`lp` vs the printer), vault, key service, registry, cloudflared
```

Without the script: `pipx install logicpacks` (or `uv tool install logicpacks`, `uvx logicpacks --help`): same tool, no
shell rc edits; update with `pipx upgrade logicpacks`.

**What gets installed, exactly:** `~/.logicpacks/bin/lp` and `logicpacks` (the program, plus a private Python only if you have
none), one PATH line in your shell rc file (marked `# LogicPacks`), and your data in `~/.logicpacks` (vault, identity, notes).
Nothing starts at login: the key service (LogicPacks keys) starts when a run needs keys and stops after 15 idle minutes
(it can run from login if you host keys for others). `logicpacks mcp install <agent> --apply` adds one MCP
entry and the small `logicpacks` skill to that agent. Remove everything: `logicpacks uninstall` (keeps your vault and notes;
`--purge` deletes them too).

Handles: lowercase, 3-30 characters, `a-z 0-9 _`, starting with a letter; words like `admin` and `logicpacks` are reserved.
Your profile is `logicpacks.io/@<handle>`. Signing in on a second workspace with the same handle prints a code; approve it from the
first workspace with `lp device approve <code>`.

Registry API: `https://api.logicpacks.io` (override with `LP_REGISTRY` or `lp login --registry <url>`).

More: [packs.md](packs.md) (format, routes, verification levels), [spaces.md](spaces.md), [keys.md](keys.md),
[sharing.md](sharing.md), [security.md](security.md), [updating.md](updating.md), [mcp.md](mcp.md), [protocol.md](protocol.md).
