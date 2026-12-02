#!/usr/bin/env bash
# Publish with a fine-grained PAT limited to this repository.
# The token is read from $TOKEN_FILE, passed to gh via GH_TOKEN, and used for
# git over HTTPS via a one-off Authorization header (never written to git config).
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$here"

version="$(python3 -c 'import json; print(json.load(open("plugin.json"))["version"])')"
tag="v${version}"
asset="build/prompt-polish-${version}.zip"

owner="Moonlit-Pages"
repo="qwenpaw-prompt-polish"
token_file="${TOKEN_FILE:-/tmp/gh_pat}"

if [ ! -s "$token_file" ]; then
  echo "ERROR: no PAT at $token_file" >&2
  exit 1
fi

token="$(cat "$token_file")"
export GH_TOKEN="$token"
auth_b64="$(printf 'x-access-token:%s' "$token" | base64 -w0)"
git_auth=(git -c credential.helper= -c "http.extraheader=Authorization: Basic $auth_b64")

if ! gh repo view "$owner/$repo" >/dev/null 2>&1; then
  echo "ERROR: $owner/$repo does not exist" >&2
  exit 1
fi

git remote get-url origin >/dev/null 2>&1 || \
  git remote add origin "https://github.com/$owner/$repo.git"

echo "==> push main"
"${git_auth[@]}" push -u origin main

if ! git rev-parse -q --verify "refs/tags/${tag}" >/dev/null; then
  git tag -a "${tag}" -m "${tag}"
fi
echo "==> push tag ${tag}"
"${git_auth[@]}" push origin "${tag}"

if ! gh release view "${tag}" >/dev/null 2>&1; then
  echo "==> create release ${tag}"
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
