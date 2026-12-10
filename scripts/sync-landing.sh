#!/bin/sh
# Copy the new landing (a plain static page built outside this repo) into landing/. The build then puts it at "/"
# (scripts/landing-home.mjs). Re-sync: sh scripts/sync-landing.sh && git add landing && git commit -m "Landing sync" && git push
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
echo "landing/: $(find landing -type f | wc -l | tr -d ' ') files, $(du -sh landing | cut -f1)"
