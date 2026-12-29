# Images and video

Make pictures and short videos with your LogicPacks credits: in **Creative Studio** in a workspace (no code), with `lpm-ai`
inside a workspace (one command), or by API from anywhere with a LogicPacks key. All three use the same models, the
same prices and the same credits.

- **Creative Studio:** the Creative Studio tile on [machines.techrealm.online](https://machines.techrealm.online) (sign in first).
  Results are saved in the workspace in `~/70mm/images` and `~/70mm/videos`. Its **API** button shows whatever you set
  up there as a ready `curl`, Python, JavaScript or `lpm-ai` command.
- **By API:** base URL `https://api.logicpacks.io/ai/v1`, header `Authorization: Bearer $LOGICPACKS_API_KEY`. Make a
  key at [logicpacks.io/access](https://logicpacks.io/access) → **API keys** with **Images and video** turned on (see
  [api.md](api.md)). Inside a workspace the key is already there, in `~/.logicpacks/machine.env`.

## Models and prices

Prices are in credits, per picture or per second of video. They follow the provider's price, so they can change;
Creative Studio and its API panel always show the current one before you start. A price is rounded up to the next tenth
of a credit, never shown below what a call takes. With pay as you go credits, a call costs the model
maker's public list price in dollars (Billing, **What a call costs**).

| Model | id | Kind | Price (credits) | Takes |
|---|---|---|---|---|
| Nano Banana Lite | `nanobanana-lite-MF` | image | 4.5 per picture (512, 1K) | up to 6 reference pictures |
| GPT Image 2 | `gpt-image-2-MF` | image | 6.3 (1K), 8.7 (2K), 22.4 (4K) | text in pictures; up to 9 reference pictures |
| Nano Banana 2 | `nanobanana-2-MF` | image | 6.9 (1K), 9.2 (2K), 11.5 (4K) | edits well; up to 9 reference pictures |
| Seedream 5.5 | `seedream-5.5-MF` | image | 10.3 (always 2K) | 16:9, 9:16, 21:9; up to 9 reference pictures |
| Seedance Mini | `seedance-2.0-mini-YH` | video | 7.3/s (480p), 11.3/s (720p) | start + end frame, or references |
| Seedance Fast | `seedance-2.0-fast-YH` | video | 10.2/s (480p), 12.0/s (720p) | start + end frame, or references |
| Seedance 2.5 Flash | `seedance-2.5-flash-YH` | video | 12.7/s (480p), 18.0/s (720p) | start + end frame, or references |
| Seedance 2.0 | `seedance-2.0-YH` | video | 13.3/s (480p), 20.5/s (720p), 41.9/s (1080p), 139.5/s (4k) | start + end frame, or references |
| Seedance 2.5 Pro | `seedance-2.5-YH` | video | 20.8/s (480p) up to 114.8/s (4k) | start + end frame, or references |
| Muse Video 2 | `muse-video-2-x-MF` | video | 5.4/s (720p, with sound) | text only (no frames or references); 4 to 15 s |

A 4 second 480p clip on Seedance Mini is about 29 credits; a Nano Banana Lite picture is 4.5. `GET /models` lists
what is on right now. A model the provider has paused is listed with `"available": false` and the reason, and a call
to it is refused before anything is charged (`503 model_unavailable`).

Video: 4 to 15 seconds; shapes 16:9, 9:16, 1:1, 4:3, 3:4, 21:9. Pictures: `aspect_ratio` from the model's list
(1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3, 4:5, 5:4, 21:9).

## Image vs video

- **A picture** is one call. `POST /images/generations` answers with the picture: `data[0].url` (download it right
  away; the address does not last) or `data[0].b64_json`. You are charged when it arrives.
- **A video** is a job. `POST /videos` answers at once with an `id`; you poll it, then download it. It is charged when
  you submit it and **given back if it fails**. Most clips take 2 to 6 minutes; some take 10.

Send an `Idempotency-Key` header with each new picture or video, and the same one again if you retry: the same key
within 48 hours returns the same result and charges nothing extra. Never submit a video again because a status check
failed; poll again.

## Start and end frames

A video can start on a picture, and on Seedance models also end on one (`first_image_url`, `last_image_url`). The same
picture as start and end makes a loop. Frames and references are either/or for video: send frames, or references, not
both.

```json
{"model": "seedance-2.0-mini-YH", "prompt": "the robot waves hello, then returns to its pose",
 "seconds": 4, "resolution": "480p", "ratio": "16:9",
 "first_image_url": "https://api.logicpacks.io/ai/v1/files/....jpeg",
 "last_image_url": "https://api.logicpacks.io/ai/v1/files/....jpeg"}
```

## References and uploads

References are pictures (and for video, clips) the model should follow: a character, a product, a style.

- Pictures: `"image": [url, ...]` on `/images/generations`.
- Video: `"images": [url, ...]` and `"videos": [url, ...]` on `/videos` (Seedance takes up to 9 pictures and 3 clips).

The provider reads every file from a public https address. If yours is on your computer, put it up first:

1. `POST /uploads` with `{"type": "image/jpeg", "bytes": <size>}` → `{"id", "part_max"}`
2. `PUT /uploads/<id>?offset=<n>` with the raw bytes, in parts up to `part_max` (about 1.5 MB)
3. `POST /uploads/<id>/done` → `{"url": "https://api.logicpacks.io/ai/v1/files/<name>"}`

The address works for 6 hours, only for this. Types: png, jpeg, webp, mp4, mov, webm. Up to 20 MB a picture and
60 MB a clip; 80 files and 600 MB per account per day. Only accounts with images-and-video credit can upload.

## Polling a job and downloading the result

```sh
curl -s $API/videos/vid_... -H "$AUTH"
# {"id": "vid_...", "status": "queued" | "in_progress" | "completed" | "failed", "progress": 0-100, ...}
curl -sL $API/videos/vid_.../content -H "$AUTH" -o video.mp4     # once it is completed
```

Poll every 10 to 15 seconds. Wait at least 15 minutes before you give up on a job; one that never finishes is given
back. A `failed` job says why and shows `"refunded": true`. `GET /videos` lists your own jobs.

## Asset packs

Creative Studio keeps reusable inputs in **packs**: characters, products, logos, backgrounds and style snippets, with
thumbnails, tags and the prompt that made them. Every workspace has the read-only **Starter pack** (made for LogicPacks:
4 characters, 4 products, a logo, 4 backgrounds, 6 styles). In the **Assets** tab:

- one click puts an item in as the start frame, end frame or a reference, or adds a style to the prompt;
- **Save to pack** on any result, **New pack**, **Add pictures**;
- **Export zip** and **Import zip** (a file, or an https link to a zip) to share a pack.

A pack is a folder `~/70mm/packs/<name>/` with the files and a `manifest.json`:

```json
{"format": "70mm-pack/1", "title": "Launch kit", "description": "", "by": "",
 "items": [{"id": "maya", "file": "maya.jpg", "thumb": "maya.thumb.jpg", "kind": "image",
            "type": "character", "title": "Maya", "tags": ["founder"], "prompt": "..."}],
 "styles": [{"id": "cinematic", "title": "Cinematic", "prompt": "cinematic film still, anamorphic lens, ..."}]}
```

`type` is one of character, product, logo, background, style, other. A zip without a manifest still imports: its
pictures and clips become the items. Up to 300 items per pack.

## Inside a workspace: lpm-ai

No key to set:

```sh
lpm-ai image "a sticker of a green hexagon mascot, thumbs up" sticker.png --model nanobanana-lite-MF --ratio 1:1
lpm-ai video "the robot waves hello" robot.mp4 --model seedance-2.0-mini-YH --seconds 4 --res 480p \
  --start ~/robot.jpg --end ~/robot.jpg --avoid "text"
lpm-ai video "slow push in on the product" ad.mp4 --ref ~/bottle.jpg --ratio 9:16
```

`--start`/`--end`/`--ref` files are uploaded for you. `--avoid` adds "Avoid: ..." to the prompt (none of these models
takes a separate negative prompt). Without `--model` it picks the first model on.

## Limits and running out of credits

- Every call is checked against your balance first. Out of credits answers `402 out_of_credits` and **nothing is
  charged**. Add pay as you go credits ($5, $25 or any amount up to $500; they never expire) at
  [logicpacks.io/access/?credits=1](https://logicpacks.io/access/?credits=1), or ask for a grant on the Grants tab. In
  Creative Studio the Generate button pauses with that message until credits arrive.
- Your key's own limits (spend per day and in total) and a daily limit per account apply; the error names the limit
  and when it resets (`resets_at`).
- A provider failure on a picture is not charged. A failed video is given back.
- There is no seed and no negative prompt: ask for several (Creative Studio **How many**, or several calls) and each comes
  out different; put what to keep out into the prompt.

## Examples

A picture with curl:

```sh
API=https://api.logicpacks.io/ai/v1
AUTH="Authorization: Bearer $LOGICPACKS_API_KEY"
curl -s $API/images/generations -H "$AUTH" -H 'Content-Type: application/json' \
  -H "Idempotency-Key: $(date +%s)-$RANDOM" \
  -d '{"model": "nanobanana-lite-MF", "prompt": "a small green hexagon mascot sticker, thumbs up, flat colors", "resolution": "1K", "aspect_ratio": "1:1"}'
```

A video in Python:

```python
import os, time, uuid, requests
API = "https://api.logicpacks.io/ai/v1"
H = {"Authorization": "Bearer " + os.environ["LOGICPACKS_API_KEY"]}
job = requests.post(API + "/videos", headers=dict(H, **{"Idempotency-Key": str(uuid.uuid4())}),
                    json={"model": "seedance-2.0-mini-YH", "prompt": "waves at sunset", "seconds": 4, "resolution": "480p", "ratio": "16:9"}).json()
if "id" not in job: raise SystemExit(job)
while job.get("status") not in ("completed", "failed"):
    time.sleep(15)
    job = requests.get(f"{API}/videos/{job['id']}", headers=H).json()
if job["status"] == "completed":
    open("waves.mp4", "wb").write(requests.get(f"{API}/videos/{job['id']}/content", headers=H).content)
```

For anything you set up in Creative Studio (frames, references, packs), press **API** there: it writes the full script,
uploads included.
