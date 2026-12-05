// /managed: the transparency page for the LogicPacks managed key host (opt-in, $2/month per owner).
// Truth rule: every line here matches lp/keyhost.py + lp/managed.py (logicpacks-spaces, hand/managed) and the deploy on
// the managed server. Until LIVE.managedHost is true the page says "not live yet" at the top; the facts below describe
// how it is built. The server has no confidential-computing hardware (no SEV/TDX), so we do NOT claim an enclave.
export const MANAGED_PAGE = {
  title: 'Managed key host',
  lead: 'Opt-in, per key. Guests keep using a key you shared while your machine is off. We hold the key only as ciphertext and decrypt it in memory for one call at a time. Here is everything we store, when we decrypt, who could get at it, and how to take it back.',
  notLive: 'Not live yet. Managed is launching soon at $2 per month per owner, unlimited guests. Until it is on for your account, nothing of yours is on our servers: shared keys are served by your own machine, your own always-on host, or a Worker in your own Cloudflare account (all free).',
  honest: 'The honest limit: our server has no hardware enclave. While the managed host is running, someone with root on that server could read a key from memory during a call. That is TechRealm\'s operators, or an attacker who takes over the server. Ciphertext on disk, in backups or in logs is useless without the host key, which exists only in memory. If that limit is not acceptable for a key, keep it self-hosted: your own machine, your own VPS (lp keys host install) or your own Cloudflare account.',
  sections: [
    ['What we store', [
      'Per key: the value sealed on your machine to the managed host\'s public key (X25519 + a per-key data key bound to your @handle and the key name). We never receive the plain value.',
      'Key names, the API hosts each key may reach, your grants (guest @handle, expiry), revocations, caps and endpoint rules: signed by your identity key, so we cannot change them.',
      'Counters for caps (calls and estimated dollars per guest per day and month) and a call log (below).',
      'An on/off flag for your account. No card details: billing is not built yet.',
    ]],
    ['When we decrypt', [
      'Only when a call arrives with a ticket the registry signed for a guest you granted (or for you), for that key, to a host the key allows, within its caps.',
      'A sealer process holds the host key in memory only and derives that one key\'s data key. Your injector process (one per owner, started on demand, stopped after 10 idle minutes) decrypts the value, puts it in that one upstream request, and drops it. The response is scrubbed of the value before it goes back.',
      'Never at rest, never in bulk, never for other owners\' calls.',
    ]],
    ['Who could access it', [
      'Guests: never. They get a placeholder; the value is swapped in on our side and scrubbed out of responses.',
      'Other owners: no. Owners are isolated from each other by the sealer itself: it runs as its own system user, and before it derives any data key it checks that the request carries a ticket the registry signed for a guest of THAT owner, for THAT key, still valid. A fault or bug in one owner\'s injector cannot unseal another owner\'s keys. (Our release tests try exactly that and expect a refusal.)',
      'The one shared part is the public router: if someone took it over, they could misuse tickets passing through it while those are valid (15 minutes at most). That is covered by the honest limit above.',
      'Someone holding a disk image, a backup or the logs: no, they get ciphertext and the host key is not on disk.',
      'Root on the running server (TechRealm operators, or an attacker who takes it over): yes, from memory during calls. See the honest limit above.',
      'After a server restart the host key stays locked until an operator unseals it; until then managed calls fail closed (503), they never fall back to anything weaker.',
    ]],
    ['Logs', [
      'Per call: time, key name, guest @handle, API host, HTTP status, ticket id, and the estimated cost for caps. The method and path too when the key has endpoint rules.',
      'Never: header values, request or response bodies, or the key value. Our release tests put a canary value through the managed host and search every store, log and backup copy for it; any hit fails the release.',
      'You get the same log: lp keys managed log pulls it into your own call log, marked as served by managed.',
    ]],
    ['Deletion', [
      'lp keys managed off KEY: the key goes back to your machine and its ciphertext is deleted on our side at once. lp keys managed status shows what is left.',
      'When no key of yours is left on managed, lp first pulls your call log to your machine, then everything of yours on our side is deleted: call log, cap counters, grants and settings.',
      'Managed ciphertext is not copied into our backups, so the deleted copy is the only copy.',
      'Revoking a guest reaches the managed host when you revoke (lp pushes it), and the host also re-checks every grant with the registry at least every 15 seconds. Tickets for a revoked grant are refused.',
    ]],
    ['If something goes wrong', [
      'If we suspect the managed server is compromised, we stop it and throw away the host key, which makes every stored ciphertext useless. We post it on logicpacks.io/status and tell affected owners. You then rotate the key at the provider and seal it again, or keep it self-hosted.',
      'Report a problem: security@logicpacks.io.',
    ]],
    ['Your controls', [
      'lp keys managed on KEY (asks you once; agents pass --yes only after you said yes), lp keys managed off KEY, lp keys managed status, lp keys managed log.',
      'Caps work the same on managed as on your machine: lp keys cap KEY @sara --usd 5, or in words through your agent ("cap Sara at $5 a day"). At the cap the guest\'s agent gets a do-not-retry error and you are notified.',
      'lp keys status shows, for every key, where it is served from and whether it keeps working when your laptop is off.',
    ]],
  ],
};
