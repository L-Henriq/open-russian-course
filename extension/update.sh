#!/bin/sh
# macOS / Linux: makes THIS folder match the latest Lupa on GitHub. The extension then reloads itself within a minute.
# Using your own copy of the project? Change REPO below.
set -eu
REPO="L-Henriq/open-russian-course"
URL="${LUPA_URL:-https://github.com/$REPO/archive/refs/heads/main.zip}"
DEST=$(cd "$(dirname "$0")" && pwd)
[ -f "$DEST/manifest.json" ] || { echo "Run this from inside the Lupa folder (the one with manifest.json)."; exit 1; }
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
curl -fsSL --retry 3 -o "$WORK/repo.zip" "$URL"
unzip -q "$WORK/repo.zip" -d "$WORK/x"
MANIFEST=$(find "$WORK/x" -path '*/extension/manifest.json' | head -n 1)
[ -n "$MANIFEST" ] || { echo "The download does not contain the extension."; exit 1; }
SRC=$(dirname "$MANIFEST")
# manifest.json goes last: it is what tells the extension that everything is in place.
(cd "$SRC" && find . -type f ! -name manifest.json ! -name update.sh -exec sh -c 'mkdir -p "$2/$(dirname "$1")" && cp "$1" "$2/$1"' _ {} "$DEST" \;)
cp "$SRC/manifest.json" "$DEST/manifest.json"
echo "Done. Lupa reloads by itself within a minute. Then press F5 on tabs that were already open."
