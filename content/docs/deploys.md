# Deploy your app

Two steps: sign in once, then deploy. No Cloudflare account, no tokens to paste.

```sh
lp login      # opens logicpacks.io in your browser: sign in, check the code, press Allow
lp deploy     # in your project folder: builds and deploys, prints your URL
```

Inside a LogicPacks workspace you skip `lp login`: the workspace already carries your key. Run `lp deploy`.

Installed with pip, pipx or uvx? Those install only the `logicpacks` command (a plain `lp` on macOS is the printer command), so
type `logicpacks login` and `logicpacks deploy`. The curl installer adds `lp` as well.

## What happens

`lp deploy` looks for a frontend (Vite, plain HTML, a Next.js static export) in `.`, `frontend/`, `web/`, `client/`, `site/`,
`app/` or `ui/`, and a backend (FastAPI, Flask, Express and friends) in `.`, `backend/`, `api/` or `server/`.

- **Backend**: uploaded and run on LogicPacks Deploy (Python or Node; it must listen on `$PORT`).
- **Frontend**: built on your computer (`npm run build`), and the build output is uploaded. It gets the app's URL as
  `VITE_API_URL` (also `NEXT_PUBLIC_API_URL`, `REACT_APP_API_URL`, `PUBLIC_API_URL`).
- Both live at one URL: `https://<app>-<you>.techrealm.online`. A file of the frontend is answered from the site; every
  other path goes to your backend, so `fetch("/api/...")` works without CORS. Unknown page paths get `index.html`
  (single-page apps); turn that off with `--no-spa` (then `404.html` or a plain 404).

The app name is the folder name, or `--app <name>`. It is saved in `.logicpacks/deploy.json`.

## Previews and rollback

Any branch other than `main`/`master` gets its own URL: `https://<branch>--<app>-<you>.techrealm.online`.

```sh
lp deploy status                      # URLs, releases, what is live
lp deploy rollback                    # back one release (frontend and backend)
lp deploy rollback --site-to 3        # the frontend to release 3 (the last 5 are kept)
lp deploy delete --branch feature-x   # remove a preview
lp deploy delete                      # remove the whole app
lp deploy logs | env set K=V | stop | start
```

A frontend deploy or rollback shows at once: pages are checked on every view. Hashed files (`assets/index-a1B2c3D4.js`)
are cached by Cloudflare and in browsers.

## From GitHub Actions

```sh
lp deploy ci --set-secrets    # writes .github/workflows/logicpacks-deploy.yml and sets ONE secret
```

The only secret is `LOGICPACKS_API_KEY`. `--set-secrets` uses this computer's key; a separate key per repo is cleaner:
make one on [logicpacks.io/access](https://logicpacks.io/access?tab=keys) with only **Workspaces and apps** on, then
`gh secret set LOGICPACKS_API_KEY`. main goes to production, other branches to previews, a deleted branch removes its preview.

## Your key

`lp login` gives this computer its own key, named `lp login: <computer>`, with **Workspaces and apps** (and **AI models** when
your account has AI tokens). It sits in your local vault; `lp deploy`, `lp agent`, `lp mcp` and CI use it. `lp whoami` shows
who you are; `lp logout` forgets the key here. Switch a key off any time under **API keys** on logicpacks.io/access.

For agents: `lp login --start` prints the link and code as JSON; after the person pressed Allow, `lp login --finish`.
On a server over SSH: `lp login --no-browser` prints the link.

## Limits (free plan)

| | |
|---|---|
| Apps (sites and backends together) | 3 (students 5) |
| Branch previews | 4 sites and 4 backends (students 10) |
| One site | 25 MB, 3,000 files |
| All your sites (last 5 releases each) | 150 MB |
| Site traffic | 2 GB a day; after that the site rests until 00:00 UTC |
| Deploys | 30 an hour |

Sites are free. Backends use compute credits while awake: from an invite code, a grant, your plan's hours or pay as you go
credits (see [machines.md](machines.md)). A backend sleeps when idle and wakes when someone opens it. To keep one always on,
deploy it with `lp deploy --always-on`: the $1 plan includes 1 always-on app; on Free its awake time uses workspace hours.

Uploads are checked. Pages that copy another company's sign-in or payment form, ask for a wallet recovery phrase, mine
coins, or send form data to a chat bot are refused, and so are programs (`.exe`, `.apk`, `.msi`, ...). If a real page is
refused by mistake, write to support from logicpacks.io/access.

## Custom domains (your own Cloudflare account)

Your domain is attached in YOUR Cloudflare account. You sign in to Cloudflare once; there is no API token to make.

```sh
lp cloudflare login                       # prints a Cloudflare link and a code; open it, enter the code, approve
lp deploy domain add www.example.com      # Cloudflare makes the DNS record and the certificate
lp deploy domain check www.example.com    # live yet?
lp deploy domain ls | rm www.example.com
lp cloudflare status | logout             # use <account> when you have several
```

`lp deploy domain add` starts the Cloudflare sign-in by itself when you are not signed in. In a LogicPacks workspace you can
also connect from the workspace page: **Share** tab, **Connect Cloudflare**.

How it works: lp puts a small Worker on your domain, in your account, that passes every request to your app at
`<app>-<you>.techrealm.online`. The domain must be a zone in your Cloudflare account (the free plan is fine). If it is not
there yet, lp says how to add it: add the site on dash.cloudflare.com, then switch the nameservers at your registrar.
Workers on the free plan answer 100,000 requests a day; that limit is on your account.

The sign-in is Cloudflare's own (the same as `wrangler login`) and stays on your computer or in your workspace. LogicPacks
never sees it.

## Your own Cloudflare Pages instead

`lp deploy --cloudflare` sends the frontend to Cloudflare Pages in your own account (signs you in to Cloudflare first if
needed). `lp deploy --hosted` switches back. A domain on a Pages frontend: `lp deploy domain add www.example.com`; when the
domain's DNS is not in that Cloudflare account, lp prints the CNAME to add at your DNS provider.

## For agents and tools: JSON lines

`lp cloudflare login|status|logout --json` and `lp deploy domain add|check|ls|rm --json` print one JSON object per line,
with no terminal needed. Sign-in lines look like
`{"event": "login", "state": "waiting", "url": "...", "code": "...", "expires_in": 300}`, then
`{"event": "status", "state": "connected", "account": {"id": "...", "name": "..."}}`. Errors are
`{"event": "error", "state": "failed", "error": "..."}`. `lp cloudflare login --start` returns once the link is out;
`lp cloudflare login --wait` waits for the approval.
