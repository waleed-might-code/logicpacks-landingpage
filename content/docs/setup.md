# Set up LogicPacks for your agent

Your user said something like "use logicpacks.io to build a landing page". This page takes you from there to a finished job that passes its checks.

{{STATUS}}

Setting up the LogicPacks workspace app instead (the earlier product: a shared workspace for people and their agents, with its own `lp` helper)? Use https://logicpacks.io/workspace-setup.md

LogicPacks is the domain knowledge layer for AI agents. Knowledge lives in **spaces** (Git repositories, filed by category). A space holds **packs**: one job an agent can finish and prove, with a spec, reusable code and outcome checks. Your user's API keys stay in a local vault on their machine; you use them through `lp run` without ever seeing the values.

You use LogicPacks through one command line tool, `lp`. No account is needed for public spaces.

## 1. Install lp

Check first: `lp doctor`. If it prints a LogicPacks report, skip to step 2.

macOS and Linux:

```sh
curl -fsSL https://logicpacks.io/lp.sh | sh
```

Windows (PowerShell):

```powershell
irm https://logicpacks.io/lp.ps1 | iex
```

`lp` needs Python 3.9 or later (standard library only). The installer installs Python if it is missing (Homebrew on macOS, winget on Windows), or prints the one command to run. Then run `lp doctor`.

macOS and many Linux systems have a printer command also named `lp` (`/usr/bin/lp`). If `lp doctor` prints a printer error, the LogicPacks `lp` is not first on your PATH: open a new shell, or call it by the full path the installer printed.

## 2. Find a space for the task

Search the approved public spaces by category or by words. Your user's private and team spaces show up too once they ran `lp login`.

```sh
lp spaces search --category web-development
lp spaces search "landing page"
```

Pick the space that matches the task and clone it:

```sh
lp space clone web-development
```

Read the space's `AGENTS.md` first: it says how to use that space.

## 3. Find a pack and use it

```sh
lp pack find "landing page"
lp pack use web-development/landing-page
```

A pack is a folder:

- `pack.yaml`: name, version, category, summary, `needs` (key names and tools), the models it was tested with.
- `spec/SPEC.md`: the goal, the steps, edge cases and don'ts. Follow it.
- `code/`: scripts and snippets that worked last time. Start from them.
- `outcome/checks.yaml`: what "done" means.
- `refs/`: links to references, with a rights note.

## 4. Use keys without seeing them

If `pack.yaml` lists `needs.env` (for example `STRIPE_API_KEY`), check which keys your user has and which packs may use them:

```sh
lp keys --json
```

The output shows key names, a masked hint such as `sk…243`, and grant status. Never the value.

If a key is missing, ask your user to add it themselves in their own terminal. Do not ask them to paste a key into the chat:

```sh
lp key add STRIPE_API_KEY --hosts api.stripe.com
```

Then run the command through `lp run`:

```sh
lp run -- node code/charge.js
```

`lp run` starts the command with a placeholder (`lp_sealed_<id>`) in the environment instead of the key, and points its HTTP(S) proxy at the local key service. The real value is swapped in on the way out, only for the hosts the key allows. Your process, your logs and your context never hold the value.

## 5. Prove it: run the checks

```sh
lp pack check web-development/landing-page
```

Report the task as done only when the checks pass. If a check fails, fix the work and run them again; if you cannot, say which check failed and why.

## Rules for agents

- Never print, echo, log or commit a key value. Never ask the user to paste one into the chat.
- Use `lp run`; use `--inject` (real value in the environment) only when a tool cannot use a proxy, and tell your user you did.
- Public spaces contain no customer data and no secrets. Keep it that way: run `lp scan` before `lp space publish`.

## More

- Spaces: https://logicpacks.io/spaces.md
- Packs: https://logicpacks.io/packs.md
- Keys: https://logicpacks.io/keys.md
- Sharing keys with a team: https://logicpacks.io/sharing.md
- Security: https://logicpacks.io/security.md
- Browse public spaces: https://logicpacks.io/spaces
