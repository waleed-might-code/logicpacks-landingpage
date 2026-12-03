# Security

{{STATUS}}

## What never leaves your machine

- **Key values.** They live only in your local vault (or the team host you chose). They are swapped into requests by your own keyd, on your machine.
- They are not sent to the LogicPacks registry, not written into any space or pack, not put in logs, and not put in run tickets.

## What the registry (api.logicpacks.io) stores

- Spaces you publish or share: their index entry (id, title, category, visibility, members) and pack index.
- Key **metadata**: name, masked hint (`sk…243`), provider, owner, host id, created date, grants, revocations.
- Signed run tickets, valid for 15 minutes at most.

The registry rejects any request body that looks like a secret, and that rule is tested.

## Safeguards

- keyd listens on 127.0.0.1 only. Its TLS certificate is generated on your machine and trusted only by the command `lp run` started.
- Each key has a policy: which hosts it may be sent to, which packs may use it, and a rate. A placeholder sent to any other host is not swapped.
- Policy changes are signed by the owner's local key.
- `lp scan` (a secret scanner) runs before every `lp space publish`; public spaces are reviewed before listing.
- `lp revoke` is immediate on the owner's machine; `lp key kill` deletes and revokes everything.

## Not covered

- A command you run with `lp run` can still misuse a key against the hosts it is allowed to reach. Limit hosts and packs per key.
- `--inject` mode puts the real value in the command's environment. Use it only when a tool cannot use a proxy.
- If your machine itself is compromised, the vault on it is too.
- Shared keys depend on the owner's machine (or team host) being on.
