# Pack Mode over MCP (`lp mcp`)

`logicpacks` is the same program as `lp`. Configs use it because `lp` is also the printer command on macOS and Linux.

`lp mcp` is an MCP server. Any MCP client (Claude Code, Codex, OpenCode, Cursor, Gemini CLI) can then find, run, check,
push and share packs. Keys stay in keyd: the model sees key NAMES, masked hints and `lp_sealed_*` placeholders, never values.

## Add it to your client

| client | command |
|---|---|
| Claude Code | `claude mcp add --scope user logicpacks -- ~/.logicpacks/bin/logicpacks mcp` (or `logicpacks mcp install claude --apply`), or the plugin in `integrations/claude-plugin` (MCP server + Pack Mode skill) |
| Codex | `logicpacks mcp install codex --apply` (adds `[mcp_servers.logicpacks]` to `~/.codex/config.toml`) |
| OpenCode | `logicpacks mcp install opencode --apply` (`mcp.logicpacks` in `~/.config/opencode/opencode.json`) |
| Cursor | `logicpacks mcp install cursor --apply` (`~/.cursor/mcp.json`) |
| Gemini CLI | `logicpacks mcp install gemini --apply` (`~/.gemini/settings.json`) |

Without `--apply`, the command only prints the config. With `--apply`, lp first copies the file to `<file>.lp-backup` and then adds
only the `logicpacks` entry. `lp mcp config <client>` prints the raw snippet. To undo: remove the `logicpacks` entry, or
`claude mcp remove --scope user logicpacks`.

Codex asks for approval before tools that aren't read-only. For non-interactive `codex exec`, allow them per tool:
`-c mcp_servers.logicpacks.tools.run_pack.approval_mode="approve"`. Read-only tools never need it.

## Tools

| tool | read-only | what it does |
|---|---|---|
| `search_packs(query, category?)` | yes | plain-words search over your packs, shared packs and public packs; returns refs, level, keys needed |
| `get_pack(pack)` | yes | spec, routes (which one will run here), key readiness, code preview, `how_to_run` |
| `run_pack(pack, inputs?, route?, command?)` | no | runs the pack's route (free first) via `lp run`; `inputs` become `LP_IN_<NAME>` |
| `check_pack(pack, route?, inputs?)` | no | runs the outcome checks, records the result (L1/L2) |
| `push_pack(path, public?, space?)` | no | `lp push`: scaffold if needed, secret scan, checks, upload (private by default) |
| `share(thing, user, role?, ttl?)` | no | invite to a pack, space or key; nothing is shared until accepted |
| `list_invites()` | yes | incoming and sent invites |
| `accept_invite(id)` / `reject_invite(id)` | no | answer an invite |
| `review_pack(pack@version, verdict, notes, evidence?)` | no | signed human review (L3) in the user's name |
| `my_packs()` | yes | own and shared packs with counts |
| `list_keys()` | yes | key names, masked hints, which packs can use them |

Tools that aren't read-only say what they do in their description (for example "RUNS CODE ON THIS COMPUTER") and return a
`did` line. Every call is logged to `~/.logicpacks/mcp.log` (tool and arguments; anything that looks like a secret is withheld).

## Transports

- stdio (default): `lp mcp`.
- Streamable HTTP: `lp mcp --http [--port 7490] [--host 127.0.0.1] [--token-file FILE]`; send JSON-RPC as `POST /mcp`,
  health check at `GET /health`. With a token, every request needs `Authorization: Bearer <token>`. lp refuses to listen on
  anything other than localhost without a token.
- Remote connector for ChatGPT / Claude.ai (`mcp.logicpacks.io`): not live yet. It needs OAuth sign-in, which is not built.
