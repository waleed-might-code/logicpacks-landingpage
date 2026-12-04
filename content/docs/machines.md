# Machines: `lp machine` (for agents)

Need a GPU, Blender, a real browser, DaVinci Resolve, ComfyUI, ffmpeg/whisper, a clean dev box or an Android phone?
Don't set one up. Ask for one:

```bash
lp machine up chrome                      # headless Chrome + CDP + Playwright        (homelab, free)
lp machine up media                       # ffmpeg, yt-dlp, faster-whisper, ImageMagick (homelab, free)
lp machine up dev                         # node, python, bun, git, gh, docker          (homelab, free)
lp machine up android                     # fresh Android 11 emulator + adb + Chrome    (homelab, free)
lp machine up blender-gpu --gpu any --max-price 0.30 --max-hours 1      # Blender + Cycles on a rented GPU (Vast)
lp machine up comfyui --gpu 4090 --max-price 0.50 --max-hours 1         # ComfyUI + Wan 2.2 (Vast)
lp machine up davinci --gpu any --max-price 0.30 --max-hours 2          # DaVinci Resolve free on a GPU (Vast; see DaVinci below)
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

## Which provider runs it

`--provider auto` (default): **homelab first (free)**, then the vps sandbox, and **Vast only when a GPU is needed**
(the image needs one, or you pass `--gpu`). Android images always run on the homelab emulator host.

| provider | what you get | cost |
|---|---|---|
| `homelab` | Proxmox LXC container cloned from a per-image template on the healthiest node (T430 now; T7500 when it is up) | free |
| `vps` | a locked-down docker container inside the dedicated sandbox VM `lp-sandbox` (a VM boundary, for untrusted code) | free |
| `vast` | a rented GPU on Vast.ai, on-demand by default (`--spot` for interruptible) | $/h, capped |
| `android` | a fresh Android 11 emulator (KVM) per task | free |

## Images

| image | contents | outcome check (health) |
|---|---|---|
| `chrome` | Google Chrome headless, CDP on 127.0.0.1:9222, Playwright (node + python), `lp-chrome`, `shot.mjs` | Chrome opens a page through CDP and screenshots it |
| `media` | ffmpeg, yt-dlp, faster-whisper (`lp-whisper`), ImageMagick, espeak-ng, sox | speech -> video -> transcribed back by whisper |
| `dev` | Node 22, Python 3 + uv, Bun, git, gh, Docker (homelab only) | node/bun/python run, git works, docker runs hello-world |
| `blender-gpu` | Blender 4.5 LTS, `lp-blender-render`, Cycles on OptiX/CUDA, logicpacks_bridge add-on when present | Blender renders a frame (reports the device) |
| `comfyui` | ComfyUI, `lp-comfy` (start, models, run API workflows), Wan 2.2 TI2V 5B models + workflow (`wan22-14b-i2v` set also available) | makes a 49-frame 640x352 clip on the GPU |
| `davinci` | DaVinci Resolve free, Xvfb + VirtualGL (EGL on the NVIDIA GPU), `lp-resolve`, noVNC | builds a timeline from two clips and renders it on the GPU |
| `android` | Android 11 (Google APIs x86_64), adb, Chrome | boots and opens a page in Chrome |

## Spend safety (always on, no flag turns it off)

- Every paid machine has a **$/h ceiling** (`--max-price`, default $1.00, hard ceiling $3.00) and a **lifetime** (`--max-hours`,
  default 4, hard ceiling 12). At the deadline the machine destroys itself.
- **Idle = destroyed**: no CPU/GPU/network activity for 15 min, **or** no `lp` heartbeat for 15 min while no `lp` job is running.
  Every `lp machine` call is a heartbeat; `exec` and `--detach` jobs keep the machine alive while they run; a busy GPU counts as activity.
  This runs **on the machine** (`lp-guard`), so it works even if your computer or the agent is gone. On Vast it destroys the instance
  with Vast's per-instance key; the account key is never on the box.
- A **reaper** on your computer (every `lp machine` call + every 5 min: `lp machine reaper install`) destroys past-deadline and orphaned
  `lp-*` instances and records machines that ended themselves.
- **Daily cap** (default $20/day UTC): today's spend + the worst case of every live machine + the new one must fit.
- **Vast credit floor** (default $5): no rental if credit minus the new machine's worst case would drop below it.
- Every rental, destroy and self-end goes to the ledger: `lp machine spend` (also `~/.logicpacks/machines/SPEND.md`).
  The ledger counts $/h x time. Vast also bills bandwidth per GB and disk, so big model downloads cost extra; the credit floor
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
`lp_sealed_*` placeholders plus an HTTPS proxy that reaches **your** keyd through the ssh connection (`ssh -R`); keyd swaps the
real value in on the way out (same policy: allowed hosts, packs, rate). When the command ends, the session closes.
The Vast account key itself comes from the vault (`lp key add VAST_API_KEY --hosts console.vast.ai`) through keyd; it is never printed.

## Isolation

- One task = one machine. Destroy it when done (`down`, or the guard does it).
- No host mounts in task machines; no Waleed secrets on GPU rentals; persistent browser profiles are per space
  (`--space NAME`) and are saved to your computer at `down` and restored at the next `up` (never baked into an image).
- Homelab CTs, the sandbox VM and Android instances reach the **internet only**: an nftables/iptables rule drops traffic to
  private ranges (the LAN, other homelab boxes, the phone gateway) except DHCP/DNS to the router.
- adb for Android stays inside its instance; you reach it only through `lp machine tunnel <id> adb` (authenticated ssh tunnel),
  then `adb -P 5091 connect 127.0.0.1:<port>` (a private adb server: never the shared one some Macs forward on 5037).
  Simple commands work without a tunnel: `lp machine exec <id> -- shell getprop ro.product.model` runs `adb <args>` inside the instance.
- The `vps` sandbox is a separate VM (`lp-sandbox`, VMID 7699 on the T430), not the bringit VPS; containers there run without NET_RAW/NET_ADMIN/SYS_ADMIN and with
  no-new-privileges, no host mounts, no inter-container traffic, and cannot open connections to the sandbox VM itself. It is kept isolated so it can later run untrusted code
  (e.g. an MCP verification harvester).

## Desktop (watch / take over)

`lp machine desktop <id> on --email you@example.com` starts noVNC on the machine and publishes it as
`https://desk-<id>.waleeds.world` behind Cloudflare Access (only that email). `off` (or `down`) removes the hostname, tunnel and Access app.

Measured: tunnel registered and the hostname answered with the Cloudflare Access login (302) within ~10 s of `on`;
`down` left no tunnel, DNS record or Access app behind.

## DaVinci Resolve (free): headless vs streamed

- Resolve has no true headless mode. The image runs it on a virtual X display (Xvfb :99) with OpenGL sent to the NVIDIA GPU through
  VirtualGL/EGL, so it needs a GPU box (Vast) even when nobody watches.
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
| blender-gpu | Vast RTX 3090 ($0.195/h); GTX 1070 via the pack check ($0.005 total) | OptiX render 960x540 / 128 samples in 5.5 s (3090), 11.2 s (1070) |
| comfyui | Vast RTX 4090 ($0.408/h) | Wan 2.2 TI2V 5B, 49 frames 640x352 in 22.5 s (after 21 GB of model downloads) |
| chrome | homelab LXC (T430) | Chrome 158 via CDP opened example.com and screenshotted it (also the pack check) |
| dev | homelab LXC (T430) | node 22.12, bun 1.4.5, python 3.11, uv, docker hello-world |
| android | homelab emulator (T430) | Android 11 booted in ~64 s, Chrome opened a page; adb worked through the tunnel |
| media | vps sandbox and homelab | espeak -> ffmpeg -> faster-whisper tiny transcribed "hello from the logic packs media machine" |
| idle guard | Vast | an idle machine destroyed itself through the Vast API ~15 min after the last activity (verified: instance gone); a box `lp` could not reach also ended itself after 15 min ($0.014) |

GPU notes: images based on `nvidia/cuda` register CUDA "compat" libraries that break `cuInit` on GeForce cards with an older
host driver; `lib.sh` (`gpu_fix`) removes them on consumer GPUs. The comfyui image upgrades torch to >= 2.7 (cu126 wheels,
any host driver >= 525).

