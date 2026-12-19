# Sharing

Everything is shared by invite. Nothing is shared until the other person accepts.

There are two kinds: an app running in one of your workspaces (below), and packs, spaces and vault keys with the `lp` command
(further down).

## Share an app from your workspace

On [machines.techrealm.online](https://machines.techrealm.online), open the workspace, then **Share** on the app. Each app
port has one of three settings:

- **Only you** (the default).
- **People you invited.** Type their email and pick a role. You get an invite link; the person opens it, signs in and
  accepts. From then on the invite belongs to that account (you see which one).
- **Public link.** Anyone with the address, optionally view-only.

| Role | What they get |
|---|---|
| viewer | that app only, read-only: our proxy lets through only page loads (GET), not changes |
| developer | the app plus the workspace's terminal and OpenCode, with a shell as you, for 30 days |

You can change a role, make a new link or remove someone at any time; removal works on their next request. An invite
not accepted within 14 days expires. People you invited see your workspace under "Shared with you".

Good to know:

- A developer can do anything you can do in that workspace. While someone has developer access, your managed AI key is
  taken out of the workspace (so they cannot spend your credits); remove the invite to get it back.
- An invite is bound to the account that accepts it first. We do not check that this account owns the email you typed.
- By default a viewer cannot wake a stopped workspace and a public link can. You and your developers always can.
- To put an app online for everyone, run `lpm-serve <port> -- <command>` in the workspace: it prints a public address. The
  workspace sleeps when idle and wakes when someone opens the link.

## Packs, spaces and keys (lp)

```sh
lp share OPENAI_API_KEY @ahmed --ttl 7d           # a key (use only, never the value; see keys.md)
```

Packs and spaces are shared on your space page, https://logicpacks.io/u, signed in. One pack: Edit, then Share. A whole space:
Manage apps and shelves, the space, Share. Pick "Can open it" (viewer) or "Can change it" (editor), then invite by @handle
or make a join link. An `lp` sign-in can be copied from a computer, so it can't change who gets into your account's packs.

The person invited accepts a pack or space on their own space page. `lp invites` shows what is waiting. For a key or a ledger:

```sh
lp invites                      # incoming and sent (--json)
lp invite accept i_0123456789   # key grants start now and last --ttl
lp invite reject i_0123456789
```

The sender can `lp invite cancel <id>` while a key or ledger invite is pending. To take back a pack or space, open Share on your
space page and remove the person; access ends at once and a pending invite is cancelled. A rejected or cancelled invite gives no access and can't be accepted later.

Roles: `read` (see, download, run checks), `write` (also push to the space), `use` (keys only).

## Notifications

```sh
printf %s "$WEBHOOK_URL" | lp key add TEAM_DISCORD_WEBHOOK --hosts discord.com
lp channel add team-discord --type discord --key TEAM_DISCORD_WEBHOOK
lp notify team-discord "invoice-reconciliation 0.1.1 is out"
lp notify team-discord --run <workflow-run-id>
```

Types: `discord`, `slack` (webhook URL in the vault), `telegram` (`--chat-id`, bot token in the vault), `email` (Resend;
`--to`, `--from`). Channel files hold names and key NAMES only.
