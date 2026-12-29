# API and keys

A LogicPacks API key is one key for AI models, images and video, GPUs, and your own workspaces and apps. You make it on
[logicpacks.io/access](https://logicpacks.io/access) under the **API keys** tab, after you sign in.

This page is about keys we manage for you. Keys you already have (OpenAI, Stripe, ...) stay in your local vault: see [keys.md](keys.md).

## Make a key

1. Sign in at https://logicpacks.io/access (Google or an email code).
2. Open **API keys**, press **New key**, give it a name.
3. Turn each service on or off, set limits if you want them, press **Make the key**.
4. Copy the key. It is shown once; we keep only a hash and a short hint.

A key looks like `lpk_<16 characters>_<43 characters>`. You can have up to 10 keys.

| Service | What it can do | Paid from |
|---|---|---|
| AI models | chat and code models | your AI tokens, then pay as you go credits |
| Images and video | image and video models | your video generation (creative) credit, then pay as you go credits |
| GPUs | launch, check and stop a GPU box | GPU credits, then pay as you go credits |
| Workspaces and apps | list, start and stop your own workspaces and apps | compute credits, then pay as you go credits |

A service you have no grant for is greyed out, with the reason. Ask for a grant on the **Grants** tab of the
same page, or add pay as you go credits (https://logicpacks.io/access/?credits=1; see [machines.md](machines.md#pay-as-you-go)).
With pay as you go credits, each call costs the model maker's public list price (Billing, **What a call costs**).

Limits per key (leave empty for no limit; the key then stops when your own balance runs out):

- AI spend per day, and in total (models plus images and video together)
- GPU credits per day
- compute credits per day

On each key: **Change** (name, services, limits), **New secret** (the old secret stops working at once), **Delete**
(it stops working; AI calls at once, workspace and GPU calls within about a minute).

A key can never do more than your account. It cannot read or change grants, make other keys, see other people or do
anything as an admin. If your account is blocked, all its keys stop.

## AI models, images and video (OpenAI format)

Base URL: `https://api.logicpacks.io/ai/v1`. Any app or SDK that talks to OpenAI works with these two settings:

```sh
export OPENAI_BASE_URL=https://api.logicpacks.io/ai/v1
export OPENAI_API_KEY=lpk_...        # your LogicPacks key
```

Models and current prices:

```sh
curl -s https://api.logicpacks.io/ai/v1/models -H "Authorization: Bearer $OPENAI_API_KEY"
```

Chat (`gpt-oss-20b` is Default; `mistral-5-nano` is Smarter; `/ai/v1/models` lists the ones your key can use):

```sh
curl -s https://api.logicpacks.io/ai/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_API_KEY" -H "Content-Type: application/json" \
  -d '{"model": "gpt-oss-20b", "messages": [{"role": "user", "content": "Say hi in five words"}]}'
```

```python
import os
from openai import OpenAI
client = OpenAI(base_url="https://api.logicpacks.io/ai/v1", api_key=os.environ["OPENAI_API_KEY"])
r = client.chat.completions.create(model="gpt-oss-20b", messages=[{"role": "user", "content": "hi"}])
```

- `max_tokens` is capped at 8192. Without it, the answer is capped to what your balance covers.
- Use `"stream": true` for long answers: a request that sends nothing back for about 100 seconds is cut.
- Send a User-Agent header. Python's default `Python-urllib` agent is blocked; the OpenAI SDKs set their own.

Image (one image per call; pick a model with `"kind": "image"` from `/models`):

```sh
curl -s https://api.logicpacks.io/ai/v1/images/generations \
  -H "Authorization: Bearer $OPENAI_API_KEY" -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"model": "<image model>", "prompt": "a red cube on white", "resolution": "1K"}'
```

Video (4 to 15 seconds; pick a model with `"kind": "video"`):

```sh
curl -s https://api.logicpacks.io/ai/v1/videos \
  -H "Authorization: Bearer $OPENAI_API_KEY" -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"model": "<video model>", "prompt": "waves at sunset", "seconds": 4, "resolution": "480p", "ratio": "16:9"}'
# -> {"id": "vid_...", "status": "queued", ...}
curl -s https://api.logicpacks.io/ai/v1/videos/vid_... -H "Authorization: Bearer $OPENAI_API_KEY"
# status: queued | in_progress | completed | failed; then download /ai/v1/videos/vid_.../content
```

- A video is charged when you submit it and refunded if it fails. A clip can take 10 minutes: poll every 15 seconds and wait
  at least 15 minutes before you give up. If a status check fails, poll again; never submit the same job again.
- Send the same `Idempotency-Key` when you retry an image or video. The same key within 48 hours returns the same job and
  charges nothing extra.
- Add `"first_image_url"` (a public https address) to start a video from a picture.
- `GET /ai/v1/videos` lists your own video jobs.
- Models, prices, start and end frames, uploads for references, asset packs and full examples: [media.md](media.md).

## Workspaces and GPUs

Base URL: `https://deploy.logicpacks.io/v1`, same key, header `Authorization: Bearer`. The key needs the
**Workspaces and apps** service for workspaces and the **GPUs** service for GPUs.

```sh
H="Authorization: Bearer $LOGICPACKS_API_KEY"
curl -s  https://deploy.logicpacks.io/v1/machines -H "$H"                     # your machines
curl -sX POST https://deploy.logicpacks.io/v1/machines/<name>/start -H "$H"
curl -sX POST https://deploy.logicpacks.io/v1/machines/<name>/stop -H "$H"
curl -s  https://deploy.logicpacks.io/v1/gpu/launch -H "$H"                   # your GPU launches
curl -sX POST https://deploy.logicpacks.io/v1/gpu/launch/<id>/stop -H "$H"
```

Only these routes (and the same for your own apps: list, start, stop, deploy, site upload and rollback, logs, env; see
[deploys.md](deploys.md)) accept a key. Anything else answers that a
LogicPacks key can't do it. To start a GPU, the simplest way is `lp gpu launch` inside a workspace (below), or see
[/gpu](https://logicpacks.io/gpu).

To launch a GPU with the API, ask for the download and upload limit first, then say that you saw it:

1. Send `POST /v1/gpu/launch` with your launch and `"preview": true`. Nothing is rented. The answer has `limit_gb` and what
   happens at the limit.
2. Send the launch again without `preview` and with `"shown_limit_gb": <limit_gb>`. If only machines with a lower limit are
   left, the answer is 409 with the new `limit_gb`, and nothing is rented.

Launches without `shown_limit_gb` work for 7 days after the first `lp` release that asks about the limit. After that the answer
is 426, and nothing is rented or charged. While a GPU runs, `traffic` in `GET /v1/gpu/launch/<id>` shows `gb`, `limit_gb` and,
from 50%, a `note`. 1 GB is 1,000,000,000 bytes; downloads and uploads count
together. At 150% of the limit the machine ends at once, also when
not everything is saved yet.

A workspace or GPU that a key started is stopped when that key's daily credit limit is used up. Deleting a key starts nothing
new; what it already started runs until its own stop or deadline.

## Inside a LogicPacks workspace: no key to paste

When you are signed in, every workspace you start at [machines.techrealm.online](https://machines.techrealm.online) gets its
own key. It is a new key at each start and it stops working when the workspace stops. Guest workspaces get none.

```sh
lpm-ai                                  # what is ready, and what to ask for when something is not
lpm-ai ask "explain this error"         # a model answers (--model mistral-5-nano for Smarter)
lpm-ai image "a red cube" cube.png
lpm-ai video "waves at sunset" waves.mp4 --seconds 4
lp gpu launch --gpu 3060                # a GPU box (lp gpu --help, lp gpu prices, lp gpu credits)
lp agent                                # a small coding agent on your AI tokens
```

In code, `LOGICPACKS_API_KEY` and `LOGICPACKS_BASE_URL` are set in every terminal (OpenAI format: pass them as `api_key`
and `base_url`). A program that runs as a service loads them at its start:

```sh
set -a; . /lpm-run/ai; set +a
```

The key lives in `/lpm-run/ai`, outside the workspace's disk, so it is never in a snapshot or an archive. It is also taken
back when you delete the workspace, when you sign out everywhere, and while another person has developer access to that
workspace. It is listed on the API keys tab as "In your workspace"; deleting it there takes AI out of that workspace.

## When you run out

Every refusal keeps the OpenAI error shape. Out of allowance, it adds these fields:

```json
{"error": {
  "message": "out of credits: your AI allowance is used up. Add pay as you go credits at logicpacks.io/access/?credits=1, or ask for a grant at logicpacks.io/access",
  "type": "insufficient_quota",
  "code": "out_of_credits",
  "limit": "balance",
  "resets_at": null,
  "resets_in_s": null,
  "request_grant_url": "https://logicpacks.io/access?request=ai",
  "subscription": "coming_soon"
}}
```

- `limit` is `balance` (allowance used up), `daily` (a daily limit; `resets_at` and `resets_in_s` say when it resets, and
  the answer has a `Retry-After` header), `key_total` (the key's total limit) or `no_grant` (no grant for this service).
- `request_grant_url` is where to ask for a grant. You can also add pay as you go credits at
  https://logicpacks.io/access/?credits=1. The `subscription` field is left over from before the $1 plan; ignore it.

Pay as you go answers carry `add_url` (where to add credits):

- `402 payg_used_up`: not enough pay as you go credits for this call. `balance_usd` and `needed_usd` say how much.
- `402 payg_negative`: the balance is below zero because a payment was refunded or disputed. Add credits to use it again.
- `429 payg_day_max`: today's pay as you go limit for your account is reached; it opens again at 00:00 UTC (`Retry-After`).
- `400 payg_not_priced`: that model is not on pay as you go. Pick another model.

Other answers: 401 bad or deleted key, 403 service off for this key or no grant, 400 model not allowed, 413 request too
large, 429 too fast or a limit reached, 503 the daily limit for everyone is reached (try after the reset time).

## AI credits

AI is shown in credits and tokens, not money. Invited people and approved requests get an AI credits grant; it works with
Default and Smarter. Ask for one at https://logicpacks.io/access?request=ai. Your tokens left show on the Grants tab, on the
Billing page of your workspaces, and in `lp agent` (`/usage`).

## Prompts

The **Ask your AI** tab on the same page has ready prompts (a short video, product images, an app that uses AI, a GPU
render, putting an app online, learning Linux) that tell any AI which of these routes to use and to prove the result.
