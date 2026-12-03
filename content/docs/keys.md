# Keys

{{STATUS}}

Add a key once. Every agent and teammate you allow reuses it. Nobody sees it.

## Where a key lives

Only in a local vault on the owner's machine (or a team host machine they choose). The vault is an encrypted file; its master key is kept in the operating system's key store (the macOS keychain, Windows DPAPI, Linux libsecret, or a 0600 file with a warning where none exists).

The LogicPacks server stores **metadata only**: the key's name, a masked hint (`sk…243`: the first 2 or 3 characters and the last 3), provider, owner, which host holds it, when it was created, who has a grant, and whether it is revoked. Never the value.

## How a command uses a key it cannot see

`lp keyd` is a small local service, listening on 127.0.0.1 only. `lp run -- <command>`:

1. starts the command with placeholders (`lp_sealed_<id>`) in its environment instead of key values,
2. points the command's `HTTPS_PROXY` and `HTTP_PROXY` at keyd, with a locally generated certificate trusted only by that command,
3. keyd swaps each placeholder for the real value in headers, query or body on the way out, only to the hosts the key allows, and only for the packs it allows.

The command, its logs and the agent's context only ever hold the placeholder.

`--inject` puts the real value in the environment, for the rare tool that cannot use a proxy. It is logged and flagged; avoid it.

## Commands

```sh
lp key add STRIPE_API_KEY --provider stripe --hosts api.stripe.com   # value from a prompt or stdin, never the command line
lp key ls                    # names and masked hints
lp keys --json               # what an agent checks: key names, hints, which spaces and packs may use them, grant status
lp run -- python code/sync.py
lp key kill STRIPE_API_KEY   # delete it locally and revoke every grant
```

## Rules for agents

- Never ask a user to paste a key into the chat. Ask them to run `lp key add NAME` in their own terminal.
- Never print the environment of a command started by `lp run`; it only holds placeholders, but treat it as secret anyway.

Sharing a key with a teammate: https://logicpacks.io/sharing.md
