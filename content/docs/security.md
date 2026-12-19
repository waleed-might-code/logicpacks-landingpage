# Security

LogicPacks has two parts with different rules: **hosted workspaces and managed API keys** (we run them), and the
**lp command and its local key vault** (runs on your computer). This page says what each protects and what it does not.

## Hosted workspaces (machines.techrealm.online)

- **Sandbox.** Each workspace is a container that runs in gVisor, a sandbox kernel between your programs and the server's
  kernel. You get root inside your workspace; it is not root on the server.
- **Network.** Workspaces can reach the internet but not our local network, the server itself or cloud metadata addresses.
  Mail ports (25, 465, 587) are blocked, outbound speed and new connections are limited, and the Cyber image may only use
  web and DNS. Scans, mass mail and mining stop the workspace, and a guest is blocked for a day.
- **Your files.** A workspace's disk is its own. Stopping keeps it. An automatic snapshot is taken at the end of each
  session (the last 3 are kept), and you can take named ones. A workspace left stopped is archived, not deleted (guest archives go after 30 days). Delete
  workspace (you type its name) removes it.
- **Keys are never shown to agents.** Model, image, video and GPU calls in your workspace use a managed key that the
  launcher puts in `/lpm-run/ai`, outside the workspace's disk, so it is never in a snapshot or archive. It is a new key at
  each start and is revoked when the workspace stops, when you delete it, when you sign out everywhere, and while someone
  else has developer access. Guest workspaces get no key.
- **Sharing.** An app in your workspace is private until you share it. Viewers get read-only access at our proxy; developers
  get a shell as you. See [sharing.md](sharing.md).
- **Admin routes are admin-only.** The operator console and the launcher's admin routes accept only requests signed by
  our admin service. Every operator change, and every time an operator opens a workspace's logs, is written to a ledger.
- **Guests and abuse.** New guests pass a human check (Cloudflare Turnstile in the browser). Starts are rate limited per
  address and network, and a surge of new guests pauses guest starts for everyone until it is quiet again.

## Managed API keys

- We store a hash and a short hint of each key, never the key itself. The secret is shown once.
- Each key has its own services and limits, can be changed, given a new secret or deleted on logicpacks.io/access.
  A deleted key stops at once for AI, and within about a minute for workspaces and GPUs.
- A key can only use the listed routes. It cannot read or change grants, make keys, see other accounts or admin anything.
- The keys for the AI and media providers behind our API are LogicPacks' own, kept on our server. They never reach a
  workspace or a user. Details: [api.md](api.md).

## Your local vault (the lp command)

**Keys in your local vault never leave your machine. When you share one, calls are made from your machine, so access
pauses when it is offline.**

- The real key sits in an encrypted vault in your workspace; the vault's master key is in your OS keychain. LogicPacks
  servers never receive it.
- Agents and programs get a sealed placeholder (`lp_sealed_...`), never the key. A guest's agent gets the same.
- The CLI and the keys service are open source (Apache-2.0): https://github.com/Tech-Realm/logicpacks-cli, with release
  notes and checksums. The hosted registry, MCP server, workspaces and API gateway are not open source.
- A shared key is used through your workspace: the guest's lp sends the request, with a ticket signed by the registry,
  through a tunnel to you. Your workspace checks the ticket, the grant, the allowed hosts and the rate, adds the key, calls
  the provider and scrubs the key out of the answer. Revoke takes effect on the next request.
- A call log per person (`lp calls --who @dev`) holds names only, never values, bodies or headers.
- Caps and rules per person: `lp keys cap KEY @dev --usd 5`, `lp overlay rule add KEY --deny refunds --for @dev`. They are
  signed in your workspace, so a hand-edited file never loosens them.
- For a key you share, the registry keeps only its name and rules. Its hint is "…***": no characters of the key.

The details:

- **Vault.** AES-256-GCM on disk (`~/.logicpacks/vault.bin`, key derived with HKDF-SHA256); master key in the macOS
  Keychain, Windows Credential Manager or libsecret (a 0600 file only when none exists). `keys.json` holds names, masked
  hints, hosts and packs only.
- **Crypto library.** lp writes no cipher or signature code of its own: AES-256-GCM, X25519 + HKDF-SHA256 and Ed25519 all
  come from the open-source `cryptography` library (pyca, OpenSSL-backed). Map:
  https://github.com/Tech-Realm/logicpacks-cli/blob/main/SECURITY-CRYPTO.md.
- **Input.** `lp key add` reads from a hidden prompt or stdin, never from arguments.
- **Use.** The local key service (127.0.0.1 only) swaps placeholders only for hosts the key allows, only for sessions
  `lp run` opened, and scrubs answers (raw, URL-encoded and base64 forms).
- **Scanning.** `lp scan`, the pre-commit hook, `lp push` and the registry refuse secret-looking values (422).
- **Identity.** `lp login` makes an Ed25519 key per workspace; every registry request is signed (method, path, time, body
  hash; 5 minute window).
- **Limits.** `--inject` gives real values to the child process (logged and flagged). A teammate's request content is
  visible to your key service while it is forwarded. Anyone with your OS account can use your keys.

Threat model in full: https://github.com/Tech-Realm/logicpacks-cli/blob/main/docs/threat-model.md.

## What is not covered

- **We can read workspace disks.** Workspaces are not encrypted against us: the people who run the server could read them.
  Do not keep anything there you could not afford to have seen; keep your own keys in your local vault.
- **gVisor is a sandbox, not a separate computer.** It narrows what a program can reach on the server; it is not a VM.
- **Cloud servers take over, but they start empty.** Free workspaces run on production-grade servers. If the main server goes
  down, a cloud server takes over for signed-in people only; workspaces made there are deleted when it goes, and your own
  come back with the main server. Snapshot often.
- **What you type is not recorded,** but the launcher logs the address and path of web requests to workspaces and keeps
  workspace events (start, stop, share, admin actions).
- **Developer access is full access.** A developer you invite has a shell as you in that workspace.
- **Read-only viewers** are enforced at our proxy for the apps we ship; an app that changes data on a plain page load is
  not covered.
- **Invites are bound to whoever accepts first.** We do not prove the accepting account owns the invited email.
- **Spend limits are ours, not the provider's.** Dollar caps on vault keys are estimates from provider prices: keep a
  limit at the provider too.
- No third-party security audit yet, and no public bug bounty.

## Report a vulnerability

Write to security@logicpacks.io, or report privately on GitHub
(https://github.com/Tech-Realm/logicpacks-cli/security/advisories/new). Both are in /.well-known/security.txt. We confirm we
got it, fix it, and tell you when it is done.

## Try a shared vault key safely

1. Make a spare key at your provider with a low hard cap.
2. `lp key add TEST_KEY --hosts api.openai.com --rate 10` (the value is read from a hidden prompt).
3. `lp share TEST_KEY @teammate --ttl 1d`, then `lp host up`.
4. On the guest side, ask the agent to print its environment: it should see only `lp_sealed_…`.
5. Compare the provider's usage page with `lp calls --who @teammate`.
6. `lp revoke TEST_KEY --from teammate`; the next call fails. Delete the spare key at the provider.
