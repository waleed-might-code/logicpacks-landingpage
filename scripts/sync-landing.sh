#!/bin/sh
# Copy the new landing (a plain static page built outside this repo) into landing/. The build then puts it at "/"
# (scripts/landing-home.mjs). Re-sync: sh scripts/sync-landing.sh && git add landing && git commit -m "Landing sync" && git push
# Data-only syncs (catalog.json, pricing.json, apps.live.json, assets/) need nothing else: the build stamps the cache
# value from the file contents. The script says which kind of sync it was.
# Source: $1, or $LANDING_SRC, or the usual folder next to this checkout.
set -eu
cd "$(dirname "$0")/.."
SRC="${1:-${LANDING_SRC:-$HOME/Desktop/waleed_codes/lp/landing-editable}}"
[ -f "$SRC/index.html" ] || { echo "no index.html in $SRC" >&2; exit 1; }
mkdir -p landing
rsync -a --delete --delete-excluded \
  --exclude '.DS_Store' --exclude '.git' --exclude 'v1/' --exclude 'v2/' --exclude 'assets/_orig/' \
  --exclude '*.md' --exclude '*.map' --exclude 'node_modules/' \
  "$SRC"/ landing/
CODE=$(git status --porcelain -uall landing | grep -E "\.(js|css|html)$" | grep -v " landing/vendor/" | wc -l | tr -d " ")
DATA=$(git status --porcelain -uall landing | grep -v -E "\.(js|css|html)$" | wc -l | tr -d " ")
echo "changed: $CODE code files, $DATA data or asset files$([ "$CODE" = 0 ] && [ "$DATA" != 0 ] && echo " (data-only sync)")"
echo "landing/: $(find landing -type f | wc -l | tr -d ' ') files, $(du -sh landing | cut -f1)"
