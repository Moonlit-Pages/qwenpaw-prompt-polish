#!/usr/bin/env bash
# Build the frontend bundle and produce a publisher-ready ZIP.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$here"

version="$(python3 -c 'import json,sys; print(json.load(open("plugin.json"))["version"])')"

echo "==> typecheck + build frontend"
(cd frontend && npx tsc --noEmit && npm run build)

echo "==> stage clean plugin directory"
stage="$here/build/prompt-polish"
rm -rf "$stage"
mkdir -p "$stage"
cp plugin.json plugin.py README.md CHANGELOG.md LICENSE "$stage/"
mkdir -p "$stage/dist"
cp dist/index.js "$stage/dist/index.js"

echo "==> validate"
"${PYTHON:-python3}" -m qwenpaw.plugins.check "$stage"

echo "==> zip"
(cd "$here/build" && rm -f "prompt-polish-${version}.zip" && zip -qr "prompt-polish-${version}.zip" prompt-polish)

ls -lh "$here/build/prompt-polish-${version}.zip"
