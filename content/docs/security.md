# Security

## In plain words

**Your real keys never leave your machine. LogicPacks never sees them.**

- Your machine holds the real key, encrypted in a local vault. It never goes to LogicPacks, the registry or your teammate.
- A teammate (or their agent) gets their own per-person key. Their calls go through your machine, which adds the real key and sends the request straight to the API.
- You choose which hosts each key may reach and how long a grant lasts, and you can revoke it at once.
- Protected: the key value. It is never shown to an agent, written to a log, a ticket, git or the registry.
- Not protected: what the API itself allows that key to do on the allowed hosts, and anyone who already has your OS account. Your machine has to be on for a teammate's calls to work.

## The details

What lp promises: a key VALUE is never in a command line, a log, the registry, a ticket, git, or a markdown file.

- **Vault.** Values are encrypted on disk (`~/.logicpacks/vault.bin`: HKDF-SHA256 keys, HMAC-SHA256 keystream, encrypt-then-MAC).
  The master key is in the OS keychain (macOS Keychain, Windows DPAPI, libsecret on Linux; a 0600 file only when none exists).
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
  owner's LogicPacks keys service checks signature, expiry, revocations, its own grant record, hosts, packs and rate before injecting.
  Revoke, unshare and `lp key kill` take effect on the next request.
- **Registry.** Stores handles, public keys, space/pack metadata, pack files you push (secret-scanned), invites, grants and
  masked key metadata. Never values. Logs hold method, path, status and time only.
- **Known limits.** `--inject` exposes real values to the child process (logged and flagged). A teammate's request content is
  visible to the owner's LogicPacks keys service while it is forwarded. Anyone with your OS account can use your keys through LogicPacks keys.

## Roadmap (not built yet)

- Allow or block specific endpoints per person (today: per host).
- Block specific queries.
- A call log you can view per person (today: local log lines on your machine).
- Changing the rules by asking your agent.
- The github.com to logicpacks.io converter, with mock endpoints and demo data.
