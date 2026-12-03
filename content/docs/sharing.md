# Sharing keys with a team

{{STATUS}}

A teammate can use your key without ever holding it.

## How it works

1. The key owner (or a team host machine) runs `lp host up`. This exposes the owner's keyd to the team through a Cloudflare tunnel.
2. The owner grants the key: `lp share STRIPE_API_KEY --to alex --ttl 7d`.
3. When Alex's `lp run` needs the key, Alex's keyd asks the registry (api.logicpacks.io) for a **run ticket**: signed (ed25519), short-lived (15 minutes at most), naming the key, the grantee, the space, the pack and the host.
4. Alex's request goes through the owner's tunnel. The owner's keyd checks the ticket signature, its own local grant list and the key's policy, swaps in the real value, forwards the request upstream and returns the response.

Alex never receives the value. The registry never receives it either: it only signs tickets.

## Revoke and kill

```sh
lp grants                          # who can use what
lp revoke STRIPE_API_KEY --from alex   # immediate on the owner's machine; the registry refuses new tickets
lp key kill STRIPE_API_KEY         # delete the key and revoke every grant
```

Policy changes (allowed hosts, packs, rate) are signed by the owner's local key, so the registry cannot loosen them.

## When the owner's machine is off

Shared keys work while the machine holding them is on and `lp host up` is running. For always-on sharing, keep the keys on a team host machine.
