# Workspaces

Two kinds:

- **Hosted workspaces** at [machines.techrealm.online](https://machines.techrealm.online): a Linux computer in the cloud, in your browser,
  nothing to install. Start as a guest or sign in.
- **`lp machine`**: the lp command starts machines on your own computers, or rents a GPU when you allow it (further down).

## Hosted workspaces

### What you can start

| | Guest | Signed in | Full access (invite code) |
|---|---|---|---|
| Terminal, Cyber, Python, Jupyter, Excalidraw | yes | yes | yes |
| OpenCode | no | yes | yes |
| Your own apps and ports, `lp deploy` | no | yes | yes |
| AI models, images and video, GPUs | no | with a grant | yes |
| Workspaces | 1 | 1 | 5 (3 awake at once) |

Other apps (n8n, WordPress, VS Code and more) show "Coming soon" and cannot be started yet.

Sign in with Google or an email code at https://logicpacks.io/access. The same account works in the workspaces page.

### Time

- Workspace time is counted in active hours per calendar month (UTC): guests 10, Free 40, the $1 plan 200, a grant 160.
  Guests need no sign-in.
- Signed-in workspaces: new accounts need an invite code or credits. Older accounts keep their monthly hours; the Billing
  page shows yours.
- At your monthly hours the workspace pauses (nothing is lost) until the 1st at 00:00 UTC. With pay as you go credits a
  signed-in account gets extra hours instead.
- After that time, workspace credits are used: 1 credit is 1 hour of a small workspace. Pay as you go credits pay for
  extra hours too: 20 hours of a small workspace per $1 (medium uses them twice as fast).
- Only awake time counts. An idle tab sleeps after 15 quiet minutes, and asleep time does not count.

### Stop, snapshots, delete

- **Stop:** the Stop button in the terminal bar (Terminal, Python and Cyber pages), or type `stop-machine` in the
  terminal. Files are kept. An open tab does not start it again; press Start again when you want it.
- **Snapshots:** one is taken by itself at the end of each session (the last 3 are kept). Over ssh: `snapshot <name>`,
  `snapshots`, `restore <name>`.
- **Delete workspace:** in the workspaces page; you type the workspace's name to confirm.

### Get your files out

- **Download a snapshot:** in the workspaces page open the **Snapshots** tab and press **Download** on a snapshot, or
  **Download .tar.gz / .zip** for your files as they are now. You get `home`, `root` and `srv` (your files; the system
  that came with the workspace is left out). The size shows before the download starts. The link works for 15 minutes and
  only for your account. One download at a time.
- **Snapshots of an archived workspace** are fetched from storage first: the page says "Preparing" for a minute or two,
  then the Download button appears.
- **One file or folder:** press **Browse** on a snapshot (or pick it in the **Show** menu of the **Files** tab). It opens
  read-only. Download a file or a folder, or press **Restore** to copy it back into the workspace at the same place. What
  is there now is kept next to it as `name.before-restore-<time>`.
- **SFTP and scp** reach the workspace's current files with your ssh key (no password):

  ```sh
  sftp -P 2200 <machine>@m.logicpacks.io
  scp -P 2200 <machine>@m.logicpacks.io:project/report.pdf .
  ```

  In FileZilla or Cyberduck: protocol SFTP, host `m.logicpacks.io`, port `2200`, user = the workspace's name, key file =
  your ssh private key (for example `~/.ssh/id_ed25519`). For a snapshot's files, Restore them into the workspace first.
  Plain FTP is not offered: it sends passwords in clear text.
- Big downloads are faster in the browser than over port 2200. After running `curl -fsSL https://ssh.logicpacks.io | sh`
  once, sftp can use the same fast route:
  `sftp -o ProxyCommand="python3 ~/.logicpacks/ssh/lpws-1.py" -P 2200 <machine>@m.logicpacks.io`.

### Billing & grants

The **Billing** link in the workspaces page shows: workspace time left (if your account has some) and when it comes back; your credits (Compute,
GPU, AI tokens, video generation); the grants you received; your limits; which of your workspaces hold an API key; your
email sending account and invite codes. **Request a grant** opens https://logicpacks.io/access, where all requests are
made and answered. API keys: [api.md](api.md).

### Pay as you go

Anyone signed in can add credits, on Free too (guests sign in first).

- Open **Billing** (https://machines.techrealm.online/?view=billing) or https://logicpacks.io/access/?credits=1 and
  press **Add $5**, **Add $25**, or type any amount from $5 to $500.
- A card fee is added on top and shown before you pay ($5 of credits is $5.60).
- Credits never expire. Your monthly plan is used first, then these credits.
- They pay for AI, images, video, GPUs and extra workspace hours (20 hours per $1), at the model makers' public list
  prices. **What a call costs** in Billing lists them.
- New accounts can add up to $25 a day in their first week.
- A declined card shows in Billing as "didn't go through, nothing was charged". Try again or use another card.
- If a payment is refunded or disputed, its credits are taken back. A balance below zero has to be topped up before it
  can be used again.

### Ways in

- Browser: https://machines.techrealm.online, then Start.
- ssh: `ssh -p 2200 m.logicpacks.io` (your ssh key is your login), or the faster `curl -fsSL https://ssh.logicpacks.io | sh`.
- In the workspace: `lp` is installed and signed in as you, `lpm-ai` for AI (see [api.md](api.md)), `lp agent` for a small
  coding agent, `opencode` when signed in.

### Put an app online

```sh
lpm-serve 8080 -- python3 app.py        # prints https://<machine>-8080-<you>.techrealm.online/
```

The app must listen on 0.0.0.0. The workspace sleeps when idle and wakes when someone opens the link (a few seconds).
Share it with chosen people instead: [sharing.md](sharing.md). For an app that stays up, deploy it ([deploys.md](deploys.md)):
the $1 plan includes 1 always-on app, and on Free an app stays on by spending workspace hours.

### When the server is full or down

- When guest places are full, the start page says "Sign in to start now": signed-in people can use places guests cannot.
- When everything is full you get a place in line with the wait, or "out of compute" when no wait can be given.
- If our server is down for a while, we may switch on a temporary server. It is for signed-in people only (no guests,
  no Cyber), and workspaces made there are deleted when it is switched off. Your workspaces on the main server come back
  when it does.

### GPUs

With a GPU grant, GPU credits or pay as you go credits, from inside a workspace:

```sh
lp gpu prices                 # what each GPU costs now
lp gpu credits                # your GPU credits
lp gpu launch --gpu 3060      # a GPU box; lp gpu --help for the options
lp gpu status                 # check nothing is still running
```

GPU credits are GPU time: a bigger card uses them faster, per started minute while the box runs, rounded up to a whole credit at the end (at least 1 credit a run). The box stops at zero credits or at
its time limit, and everything on it is deleted: copy results off first. Apply for a grant or add credits at https://logicpacks.io/access.
More: [/gpu](https://logicpacks.io/gpu).

### Email sending

Accounts with full access or an email grant can make a LogicPacks Email account on https://logicpacks.io/access: send
from your apps by API or SMTP, 50 recipients a day to start, with your own domain if you add its DNS records. Manage it at
https://mail.logicpacks.io/dashboard. New senders often land in spam at first.

## `lp machine`: your own computers and rented GPUs

`lp workspace …` is the same command under its new name (lp 1.0.26 and later); `lp machine …` keeps working.

Need a GPU, Blender, a real browser, DaVinci Resolve, ComfyUI, ffmpeg/whisper, a clean dev box or an Android phone?
Don't set one up. Ask for one:

```bash
lp machine up chrome                      # headless Chrome + CDP + Playwright        (your own server, free)
lp machine up media                       # ffmpeg, yt-dlp, faster-whisper, ImageMagick (your own server, free)
lp machine up dev                         # node, python, bun, git, gh, docker          (your own server, free)
lp machine up android                     # fresh Android 11 emulator + adb + Chrome    (your own server, free)
lp machine up blender-gpu --gpu any --max-price 0.30 --max-hours 1      # Blender + Cycles on a rented GPU
lp machine up comfyui --gpu 4090 --max-price 0.50 --max-hours 1         # ComfyUI + Wan 2.2 on a rented GPU
lp machine up davinci --gpu any --max-price 0.30 --max-hours 2          # DaVinci Resolve free on a GPU (see DaVinci below)
```

`up` picks the machine, installs the image, runs the image's **health check** (its outcome), and prints an id.
It fails (and destroys the machine) when the health check fails, so a machine you get is a machine that works.

Then:

```bash
lp machine exec <id> -- <command>              # run it there (stdout/exit code come back)
lp machine exec <id> --detach -- <long job>    # background job;  lp machine jobs|wait|logs <id> <job>
lp machine cp ./input <id>:/work/              # upload  (files or folders)
lp machine cp <id>:/work/out ./out             # download
lp machine tunnel <id> 9222                    # a machine port on your localhost (ssh tunnel; nothing public)
lp machine ssh <id>                            # interactive shell
lp machine down <id>                           # destroy (do this when done; it also happens automatically)
lp machine ls | status <id> | spend | images | offers --gpu 4090
```

## Which provider runs it: bring your own compute first

`lp machine up IMAGE` (auto) never spends money unless the owner opted in. Order:

1. **this computer** (`local`): Docker / Podman / Colima on a Mac, Docker (or WSL) on Windows, Docker on Linux;
   with no container engine, a folder machine (bare recipe) where the image has one.
2. **your own machines over ssh** (`lp machine add NAME --ssh user@host [--jump j] [--key k] [--port p]`), in the
   order you added them. Uses your ssh config and keys; a container when the box has docker/podman, else bare.
3. your own Proxmox node or sandbox VM (non-GPU images, when configured).
4. **a rented GPU** only if BOTH: the owner ran `lp machine config allow_rent true` at a terminal (agents
   cannot set it), and the job passes `--allow-rent` (a pack declares it). Otherwise `up` fails and lists why each
   own machine could not run the image.

`--on local|NAME` picks one machine; `--provider` still forces one provider.

Nothing about anyone's network is built in: every machine is yours, in `~/.logicpacks/machines/config.json`.

```
lp machine add box1 --ssh me@box1.lan                       # any Linux/Mac box with docker/podman (or bare)
# a Proxmox node you own (LXC per machine, optional Android emulators and sandbox VM): see `lp machine add --help`
lp machine config desktop.zone example.com                   # lp machine desktop: a Cloudflare zone you own
lp machine config desktop.zone_id <id>; lp machine config desktop.account_id <id>
lp machine config android.base_image <emulator image>; lp machine config android.sdk_src <SDK path on the node>
```

GPU detection: NVIDIA (driver + container runtime, `--gpus all`; podman uses CDI) runs every GPU image on your own
box. Apple Silicon: containers cannot reach Metal, so GPU work runs bare with MLX (today: `train-llm`).

`lp machine doctor [NAME] [--fix]` shows engine, GPU, KVM, free disk and which images fit, per machine. Facts are
cached for an hour; `--fix` starts Colima on a Mac.

| provider | what you get | cost |
|---|---|---|
| `local` | a container on this computer (or a folder machine under ~/.logicpacks/machines/bare) | free |
| `ssh` | a container (or folder) on your own machine over ssh | free |
| Proxmox node | Proxmox LXC container cloned from a per-image template | free |
| sandbox VM | a locked-down docker container inside the sandbox VM `lp-sandbox` | free |
| `vast` | a rented GPU from a GPU cloud provider, opt-in only, on-demand by default (`--spot` for interruptible) | $/h, capped |
| `android` | a fresh Android 11 emulator (KVM) per task | free |

Local/ssh containers: caps dropped, no-new-privileges, CPU and memory capped (memory at most 75% of the host), the
same lp-guard (idle 15 min, deadline) inside. Images are built once per recipe hash (`lp/<image>:<hash>`); later
machines start in seconds. Persistent model caches are named volumes (`lp-models`), never host paths.

`lp machine sync ID /work/out ./out [--every 300] [--until-job JOB]` pulls a folder (checkpoints) home while a job
runs: rsync over ssh when possible, else a tar copy. Each round counts as an lp heartbeat.

## Images

| image | contents | outcome check (health) |
|---|---|---|
| `chrome` | Google Chrome headless, CDP on 127.0.0.1:9222, Playwright (node + python), `lp-chrome`, `shot.mjs` | Chrome opens a page through CDP and screenshots it |
| `media` | ffmpeg, yt-dlp, faster-whisper (`lp-whisper`), ImageMagick, espeak-ng, sox | speech -> video -> transcribed back by whisper |
| `dev` | Node 22, Python 3 + uv, Bun, git, gh, Docker (Proxmox node / sandbox VM only, not inside containers) | node/bun/python run, git works, docker runs hello-world |
| `blender-gpu` | Blender 4.5 LTS, `lp-blender-render`, Cycles on OptiX/CUDA, logicpacks_bridge add-on when present | Blender renders a frame (reports the device) |
| `comfyui` | ComfyUI, `lp-comfy` (start, models, run API workflows), Wan 2.2 TI2V 5B models + workflow (`wan22-14b-i2v` set also available) | makes a 49-frame 640x352 clip on the GPU |
| `davinci` | DaVinci Resolve free, Xvfb + VirtualGL (EGL on the NVIDIA GPU), `lp-resolve`, noVNC | builds a timeline from two clips and renders it on the GPU |
| `android` | Android 11 (Google APIs x86_64), adb, Chrome | boots and opens a page in Chrome |
| `train-llm` | `lp-train-llm`: LoRA (MLX on Apple Silicon) / QLoRA (NVIDIA, peft + bitsandbytes), eval, GGUF export via llama.cpp | a 0.5B model learns a made-up answer format from 100 rows (held-out exact match up), GGUF written |
| `train-diffusion` | `lp-train-diffusion`: ostris ai-toolkit, FLUX.1-schnell LoRA (quantized, 24 GB) | 100-step style LoRA trains and renders a sample |

`chrome` on arm64 uses Playwright's Chromium as `google-chrome` (Google ships no Linux arm64 Chrome). `davinci`
shows `needs-zip` in `lp machine images` until it is verified end to end: bring the free Linux zip.

## Spend safety (always on, no flag turns it off)

- Every paid machine has a **$/h ceiling** (`--max-price`, default $1.00, hard ceiling $3.00) and a **lifetime** (`--max-hours`,
  default 4, hard ceiling 12). At the deadline the machine destroys itself.
- **Idle = destroyed**: no CPU/GPU/network activity for 15 min, **or** no `lp` heartbeat for 15 min while no `lp` job is running.
  Every `lp machine` call is a heartbeat; `exec` and `--detach` jobs keep the machine alive while they run; a busy GPU counts as activity.
  This runs **on the machine** (`lp-guard`), so it works even if your computer or the agent is gone. On a rented GPU it destroys the instance
  with the provider's per-instance key; the account key is never on the box.
- A **reaper** on your computer (every `lp machine` call + every 5 min: `lp machine reaper install`) destroys past-deadline and orphaned
  `lp-*` instances and records machines that ended themselves.
- **Daily cap** (default $20/day UTC): today's spend + the worst case of every live machine + the new one must fit.
- **Provider credit floor** (default $5): no rental if credit minus the new machine's worst case would drop below it.
- Every rental, destroy and self-end goes to the ledger: `lp machine spend` (also `~/.logicpacks/machines/SPEND.md`).
  The ledger counts $/h x time. The provider also bills bandwidth per GB and disk, so big model downloads cost extra; the credit floor
  check uses the real credit, so that is still capped.
- Caps can be tightened by anyone; **loosening a cap needs a person at a terminal** (`lp machine config daily_cap_usd 30`); agents get
  `refused` (exit 3).

Pattern for long jobs (copy results, then destroy, in the same turn):

```bash
id=$(lp machine up blender-gpu --gpu any --max-price 0.30 --max-hours 2 --json | python3 -c 'import json,sys;print(json.load(sys.stdin)["id"])')
lp machine cp ./scene.blend $id:/work/
lp machine exec $id --detach -- lp-blender-render /work/scene.blend --anim --out /work/out/
lp machine wait $id <job>                  # blocks until done (heartbeats while waiting)
lp machine cp $id:/work/out ./renders
lp machine down $id
```

## Keys

Machines never get key values. `lp machine exec <id> --keys GITHUB_TOKEN,OPENAI_API_KEY -- <cmd>` gives the command
`lp_sealed_*` placeholders plus an HTTPS proxy that reaches **your** LogicPacks keys through the ssh connection (`ssh -R`); LogicPacks keys swaps the
real value in on the way out (same policy: allowed hosts, packs, rate). When the command ends, the session closes.
The provider account key itself comes from the vault (`lp key add VAST_API_KEY --hosts console.vast.ai`) through LogicPacks keys; it is never printed.

## Isolation

- One task = one machine. Destroy it when done (`down`, or the guard does it).
- No host mounts in task machines; no owner secrets on GPU rentals; persistent browser profiles are per space
  (`--space NAME`) and are saved to your computer at `down` and restored at the next `up` (never baked into an image).
- Proxmox containers, the sandbox VM and Android instances reach the **internet only**: an nftables/iptables rule drops traffic to
  private ranges (the LAN, other boxes on it, the phone gateway) except DHCP/DNS to the router.
- adb for Android stays inside its instance; you reach it only through `lp machine tunnel <id> adb` (authenticated ssh tunnel),
  then `adb -P 5091 connect 127.0.0.1:<port>` (a private adb server: never the shared one some Macs forward on 5037).
  Simple commands work without a tunnel: `lp machine exec <id> -- shell getprop ro.product.model` runs `adb <args>` inside the instance.
- The sandbox VM is a separate VM (`lp-sandbox`, VMID 7699 on the Proxmox node you mark as its host), never a production server; containers there run without NET_RAW/NET_ADMIN/SYS_ADMIN and with
  no-new-privileges, no host mounts, no inter-container traffic, and cannot open connections to the sandbox VM itself. It is kept isolated so it can later run untrusted code
  (e.g. an MCP verification harvester).

## Desktop (watch / take over)

`lp machine desktop <id> on --email you@example.com` starts noVNC on the machine and publishes it as
`https://desk-<id>.<your zone>` behind Cloudflare Access (only that email). `off` (or `down`) removes the hostname, tunnel and Access app.

Measured: tunnel registered and the hostname answered with the Cloudflare Access login (302) within ~10 s of `on`;
`down` left no tunnel, DNS record or Access app behind.

## DaVinci Resolve (free): headless vs streamed

- Resolve has no true headless mode. The image runs it on a virtual X display (Xvfb :99) with OpenGL sent to the NVIDIA GPU through
  VirtualGL/EGL, so it needs a GPU box even when nobody watches.
- **Scripted** (`lp-resolve render IN OUT`): external scripting (`DaVinciResolveScript` from outside the app) is a Studio feature;
  on the free version the image triggers its Lua script from inside the app (Workspace > Scripts > lp_render), which builds a
  timeline from the clips and renders DNxHR .mov. The free Linux build cannot decode/encode H.264/AAC: give it DNxHR/ProRes + PCM.
- **Streamed** (`lp machine desktop <id> on --email ...`): the same display in a browser via noVNC behind Cloudflare Access, for a
  person to edit by hand.
- EULA: one end user per machine; the machine is single-use and destroyed after the task; the install is never snapshotted,
  committed to an image or copied elsewhere.
- **Install (2026-12-04): bring your own zip.** Blackmagic's registration API answers 403 "Must register" to scripted
  requests, so the person who will use the seat downloads `DaVinci_Resolve_<ver>_Linux.zip` (free, not Studio) from
  blackmagicdesign.com and runs:

  ```bash
  lp machine setup davinci --zip ~/Downloads/DaVinci_Resolve_21.2.1_Linux.zip --gpu any --max-price 0.30 --max-hours 2
  lp machine setup <id> --zip ~/Downloads/DaVinci_Resolve_21.2.1_Linux.zip     # re-run setup on a live machine
  ```

  The zip is streamed over ssh (no copy in memory, no mirror) and dies with the machine.

## Real runs (2026-12-03/04)

| image | where | result |
|---|---|---|
| blender-gpu | Rented RTX 3090; GTX 1070 via the pack check | OptiX render 960x540 / 128 samples in 5.5 s (3090), 11.2 s (1070) |
| comfyui | Rented RTX 4090 | Wan 2.2 TI2V 5B, 49 frames 640x352 in 22.5 s (after 21 GB of model downloads) |
| chrome | own server (LXC) | Chrome 158 via CDP opened example.com and screenshotted it (also the pack check) |
| dev | own server (LXC) | node 22.12, bun 1.4.5, python 3.11, uv, docker hello-world |
| android | own server (emulator) | Android 11 booted in ~64 s, Chrome opened a page; adb worked through the tunnel |
| media | sandbox VM and own server | espeak -> ffmpeg -> faster-whisper tiny transcribed "hello from the logic packs media machine" |
| idle guard | Rented GPU | an idle machine destroyed itself through the provider's API ~15 min after the last activity (verified: instance gone); a box `lp` could not reach also ended itself after 15 min |

GPU notes: images based on `nvidia/cuda` register CUDA "compat" libraries that break `cuInit` on GeForce cards with an older
host driver; `lib.sh` (`gpu_fix`) removes them on consumer GPUs. The comfyui image upgrades torch to >= 2.7 (cu126 wheels,
any host driver >= 525).

