# Research: lpws, an agent workspace in a 2.9 MB binary, on a 1 vCPU / 1 GB sandboxed machine

LogicPacks (Tech Realm). Technical report, December 2026. Human page with recordings and figures: https://logicpacks.io/research/

Only measured numbers. Every number below says when and where it was measured.

## Summary

A LogicPacks machine has 1 vCPU and 1 GiB of memory, runs in a gVisor sandbox and keeps its files on a ZFS dataset with snapshots. The browser workspace for coding agents used to be T3 Code + OpenCode. It is now lpws: one static Rust binary (2.9 MB, musl) per workspace that serves the page, runs the chat agent through the LogicPacks AI gateway, watches files with inotify, hosts shared terminals over a pty, and handles people, roles and per-person billing.

## Results measured on 2026-12-18 (1 vCPU / 1 GB machine, gVisor, our QA machine and QA account)

| Measure | T3 Code + OpenCode | lpws | Plain terminal (ttyd + bash) |
| --- | --- | --- | --- |
| Click "new workspace" to chat box ready | 36.5 s | 8.4 s (most of it is a leftover T3 project-registration step) | 3.6 s to a shell prompt (median of 2.7, 3.6, 4.9 s) |
| Reopen an existing workspace | not measured | 2.8 to 3.3 s (3 runs) | |
| Container memory, peak in the run | 867 MiB of 1024 | 301 MiB during creation (the leftover T3 step), 99 MiB once lpws serves and through the chat turn | 104 MiB |
| One chat turn, Enter to hello.txt on disk | 11.1 s | 1.7 s | |
| Program size on disk | 296 MB bundle | 2.9 MB binary | 2.8 MB |

One recorded run per engine for start and turn. Memory is docker stats of the machine container (includes page cache, an upper bound).

A guest opening a viewer link is in after 3.6 s and appears as a name chip in the owner's tab. The walkthrough turn on 2026-12-18 cost 2 steps, 2.4k input tokens (2.0k cached), 197 output tokens, 2.5 s.

## lpws resource gate (2026-12-18, 1 vCPU / 1 GB machine)

| lpws | Baseline (07:52) | Later build (08:50) | Gate |
| --- | --- | --- | --- |
| Resident memory, idle | 6.7 MB | 7.9 MB | ~15 MB |
| Resident memory, 3 guests | 8.3 MB | 9.2 MB | machine total under 100 MB in chat |
| Peak resident memory in a 2-step turn | 9.4 MB | 12.5 MB | same |
| Idle CPU | 0.03% | 0.03% | ~0 |
| First contentful paint | 104 ms | 248 ms | no slower |
| app.js + app.css gzip | 39.9 KB | 44.8 KB | growth reported |

## Day of the switch (2026-12-17, 1 vCPU / 1 GB machine, no memory boost)

| Measure | T3 Code + OpenCode | lpws |
| --- | --- | --- |
| Open to composer | 33.8 s | 3.8 s (reopen incl. wake + history import) |
| Container memory idle | 656 MiB | 94.5 MiB |
| Container memory peak in a turn | 953 MiB | 101 MiB |
| lpws peak RSS (VmHWM) | | 13.9 MB |
| Invitee in after opening the email invite | | 4.8 s |

## Token cost of a small ask (2026-12-17, gateway ledger)

"can u create an html file?" cost 148,813 input tokens over 14 model steps and 69.8 s (each step re-sent a growing context, 4.5k to 17k tokens, about 90% from the provider's prompt cache). After the prompt fix: about 2.5k tokens, 2 steps, 2.5 s. Same QA prompt: 8.6k tokens / 4 steps before, 2.8k / 2 steps after (charged 3,018 to 1,087 units).

## Snapshot downloads (2026-12-17, 1 vCPU / 1 GB machine, ZFS)

| Path | Speed |
| --- | --- |
| HTTPS .tar.gz download, to a test client | 3.2 MB/s (~8 MB/s of files), client network bound |
| Archive pipeline on the host, 1 core | ~26 MB/s |
| SFTP direct port 2200 | 0.17 MB/s |
| SFTP through the fast route | 2.5 MB/s |
| Archived machine, snapshot ready | 6 s |

## Key relay (lp CLI)

Apps hold a placeholder key (`lp_sealed_...`), never the real one. The relay swaps in the real key only for allowed hosts, applies the owner's rules (overlay, Beta: allow or deny by method, path, params, per person, quotas), logs every decision in a call log on the owner's machine, and scrubs the real value from responses.

## Limitations

- Single recorded runs on one machine on one day; network time to our host is included.
- Workspace creation still runs one step of the old T3 server; it is most of lpws's 8.4 s.
- No video of the token fix "before": the old build is no longer deployed; the ledger numbers are used instead.
- lpws runs no MCP servers; the model is text only.
- The lpws source is not public yet; the lp CLI is: https://github.com/Tech-Realm/logicpacks-cli
