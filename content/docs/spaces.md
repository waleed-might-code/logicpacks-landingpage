# Spaces

{{STATUS}}

A **space** is a Git repository of know-how for one domain. It is private by default.

## What a space has

- A **category**, so agents can find it (for example `web-development`, `cloud-devops`, `integrations`).
- A **visibility**: `private` (default), `team` (named people or a team), or `public-approved` (reviewed by us, then listed for everyone).
- **Members**, for private and team spaces.
- **Packs**: one folder per job. See https://logicpacks.io/packs.md
- An **env manifest**: the NAMES of the keys its packs need, and which packs use them. Never the values.

## Files at the root

```text
space.yaml   id, title, category, visibility, owner, env: [key names + which packs use them]
README.md    for people
AGENTS.md    for agents: how to use this space
<pack>/      one folder per pack
```

## Commands

```sh
lp spaces search --category web-development   # approved public spaces in a category, plus yours
lp spaces search "landing page"               # by words
lp space clone web-development                # clone a space you can read
lp space init my-space --category integrations  # start a private space
lp space publish                               # push; runs lp scan first
```

## Public spaces

A space is listed publicly only after review. Public spaces never contain secrets, customer data or third-party material we have no rights to. Reading them needs no account.

Browse them: https://logicpacks.io/spaces
