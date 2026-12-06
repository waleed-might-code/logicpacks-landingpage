# Security

## In plain words

**We never store your keys. Your real key never leaves your machine: calls made with a guest’s key are made from your machine, so access pauses when your machine is offline.**

- The real key sits in an encrypted vault on your machine; the vault’s master key is in your OS keychain. LogicPacks servers never receive it.
- A guest’s agent only ever gets a sealed placeholder, never the key.
- The CLI and the keys daemon that hold your keys are open source (Apache-2.0); audit them yourself: https://github.com/Tech-Realm/logicpacks-cli. Releases come with notes and checksums on GitHub (https://github.com/Tech-Realm/logicpacks-cli/releases) and a CHANGELOG.md. The hosted registry, MCP server and converter service are not open source.
- When the guest’s agent calls the API, their lp sends the request, with a ticket signed by the registry, through a tunnel to your machine. Your machine checks the ticket, the grant, the allowed hosts and the rate limit, adds the key, calls the provider and scrubs the key out of the response.
- So calls made with a guest’s key are made from your machine, and access pauses while your machine is offline. For a contributor in another time zone, run the key host on an always-on Mac or Linux machine of yours. You can revoke a grant at once.
- Your machine keeps a call log per person: who called which endpoint, when, and whether it was allowed (`lp calls --who @dev`). It holds names only, never values, bodies or headers.
- Each key can carry a spend cap and a request quota per person, per day or month (`lp keys cap KEY @dev --usd 5`), and rules per API endpoint for each person (`lp overlay rule add KEY --deny refunds --for @dev`). Your agent can set these from plain words. Caps and rules are signed on your machine, so a hand-edited file never loosens them.
- For a key you share, the registry keeps only its name and its rules. Its hint is just “…***”: no characters of the key ever reach the registry.

## Report a vulnerability

Write to security@logicpacks.io, or report privately on GitHub (https://github.com/Tech-Realm/logicpacks-cli/security/advisories/new). Both are in /.well-known/security.txt. We confirm we got it, fix it, and tell you when it is done.

## What is not done yet

- No third-party security audit yet. The code that holds your keys is open source, so you can read it.
- Our disclosure program is private: there is no public bug bounty yet.

## Try it safely

Test it before you hand a real key to anyone.

1. **Use a spare key with a spending limit.** Create a new key at your provider just for this, with a low hard cap set in the provider's dashboard. Then add a LogicPacks cap on top (`lp keys cap TEST_KEY @teammate --usd 1`): ours is an estimate from provider prices, the provider's cap is the real bill.
2. **Store it with one allowed host and a rate.** `lp key add TEST_KEY --hosts api.openai.com --rate 10` (the value is read from a hidden prompt).
3. **Share it for a short time.** `lp share TEST_KEY @teammate --ttl 1d`, then `lp host up` on your machine. Use a second account of your own if you have no teammate yet.
4. **Check the key stays hidden.** On the guest side, ask the agent to print its environment and the request headers: it should see only `lp_sealed_…`. A call to a host you did not allow should not get the key.
5. **Check usage matches.** Compare the provider's usage page with the call log on your machine (`lp calls --who @teammate`).
6. **Revoke and confirm.** `lp revoke TEST_KEY --from teammate`; the next call from the guest fails. Then delete the spare key at the provider.

## The details

What lp promises: a key VALUE is never in a command line, a log, the registry, a ticket, git, or a markdown file.

- **Vault.** Values are encrypted on disk with AES-256-GCM (`~/.logicpacks/vault.bin`, format LPV2; key derived with HKDF-SHA256).
  The master key is in the OS keychain (macOS Keychain, Windows Credential Manager, libsecret on Linux; a 0600 file only when none exists).
- **Encryption library.** lp writes no cipher or signature code of its own: AES-256-GCM, X25519 + HKDF-SHA256 (sharing files and
  keys with a person) and Ed25519 (identity and signatures) all come from the standard open-source `cryptography` library (pyca,
  OpenSSL-backed). The full map: https://github.com/Tech-Realm/logicpacks-cli/blob/main/SECURITY-CRYPTO.md.
  `keys.json` holds names, masked hints, hosts and packs only.
- **Input.** `lp key add` reads from a hidden prompt or stdin, never from arguments.
- **Use.** Programs get `lp_sealed_*` placeholders. LogicPacks keys (127.0.0.1 only) swaps them only for hosts the key allows, and only for
  sessions that `lp run` opened; responses are scrubbed (raw, URL-encoded and base64 forms). Control calls need a secret kept in a
  0600 file under `~/.logicpacks`.
- **Scanning.** `lp scan` (and the pre-commit hook, `lp push`, `lp pack lint`) refuse secret-looking values. The registry scans every
  request body and query with the same rules and answers 422 on a hit. Values are shown masked (`sk-…f3Q`).
- **Identity.** `lp login` makes an Ed25519 key per machine (sealed in the vault); every registry request is signed
  (method, path, time, body hash; 5 minute window). Reviews and key invites are signed with it too.
- **Teammates.** A shared key is used through the owner's LogicPacks keys service only. The registry issues signed tickets (15 minutes at most); the
  owner's LogicPacks keys service checks signature, expiry, revocations, its own grant record, hosts, packs, rate, endpoint rules
  and caps before injecting, and writes the call to the call log.
  Revoke, unshare and `lp key kill` take effect on the next request.
- **Registry.** Stores handles, public keys, space/pack metadata, pack files you push (secret-scanned), invites, grants and
  masked key metadata. Never values. Logs hold method, path, status and time only.
- **Known limits.** `--inject` exposes real values to the child process (logged and flagged). A teammate's request content is
  visible to the owner's LogicPacks keys service while it is forwarded. Anyone with your OS account can use your keys through LogicPacks keys.

## Threat model

What this protects against and what it does not, in full: https://github.com/Tech-Realm/logicpacks-cli/blob/main/docs/threat-model.md.
In short, it does not protect against malware running as your OS user, `--inject` runs, or what a key can do at an allowed
host beyond your endpoint rules. Spend caps are estimates from provider prices, so keep a spending limit at the provider too.

## Roadmap (not built yet)

- An always-on managed key host, so guests keep working when your machine is off (today: your machine, or your own server with `lp keys host install user@host`).
- A third-party security audit and a public bug bounty.
