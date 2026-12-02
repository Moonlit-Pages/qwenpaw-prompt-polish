#!/usr/bin/env bash
# Publish the plugin repository to GitHub using the classic OAuth token
# produced by the device flow in /tmp/gh_token_classic.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$here"

version="$(python3 -c 'import json; print(json.load(open("plugin.json"))["version"])')"
tag="v${version}"
asset="build/prompt-polish-${version}.zip"

owner="Moonlit-Pages"
repo="qwenpaw-prompt-polish"
token_file="${TOKEN_FILE:-/tmp/gh_token_classic}"

if [ ! -s "$token_file" ]; then
  echo "ERROR: no token at $token_file (device flow not authorized yet)" >&2
  exit 1
fi

token="$(cat "$token_file")"

# Replace the stored gh token so git's credential helper uses this one.
printf '%s' "$token" | gh auth login --with-token
gh auth setup-git

if ! gh repo view "$owner/$repo" >/dev/null 2>&1; then
  echo "ERROR: $owner/$repo does not exist." >&2
  echo "GitHub App tokens cannot call CreateRepository; create the empty" >&2
  echo "public repo in the web UI first, then rerun this script." >&2
  exit 1
fi

echo "repo exists; ensuring remote"
git remote get-url origin >/dev/null 2>&1 || \
  git remote add origin "https://github.com/$owner/$repo.git"

git push -u origin main

if ! git rev-parse -q --verify "refs/tags/${tag}" >/dev/null; then
  git tag -a "${tag}" -m "${tag}"
fi
git push origin "${tag}"

if ! gh release view "${tag}" >/dev/null 2>&1; then
  gh release create "${tag}" "${asset}" \
    --title "${tag}" \
    --notes-file CHANGELOG.md
fi

gh repo edit "$owner/$repo" \
  --add-topic qwenpaw --add-topic plugin --add-topic prompt-engineering --add-topic ai \
  >/dev/null 2>&1 || true

echo "==> repo"
gh repo view "$owner/$repo" --json name,visibility,url,description
echo "==> release"
gh release view "${tag}" --json url,tagName,assets
