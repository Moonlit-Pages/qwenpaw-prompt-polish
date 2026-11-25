#!/usr/bin/env bash
# Publish the plugin repository to GitHub using the classic OAuth token
# produced by the device flow in /tmp/gh_token_classic.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$here"

owner="Moonlit-Pages"
repo="qwenpaw-prompt-polish"
token_file="${TOKEN_FILE:-/tmp/gh_token_classic}"

if [ ! -s "$token_file" ]; then
  echo "ERROR: no token at $token_file (device flow not authorized yet)" >&2
  exit 1
fi

token="$(cat "$token_file")"
scopes="$(curl -sI -H "Authorization: token $token" https://api.github.com/user \
  | tr -d '\r' | awk -F': ' 'tolower($1)=="x-oauth-scopes" {print $2}')"
echo "token scopes: ${scopes:-<none>}"
case ",${scopes}," in
  *,repo,*) ;;
  *) echo "ERROR: token lacks repo scope" >&2; exit 1 ;;
esac

# Replace the stored gh token so git's credential helper uses this one.
printf '%s' "$token" | gh auth login --with-token
gh auth setup-git

if gh repo view "$owner/$repo" >/dev/null 2>&1; then
  echo "repo exists; ensuring remote"
  git remote get-url origin >/dev/null 2>&1 || \
    git remote add origin "https://github.com/$owner/$repo.git"
else
  echo "creating public repo"
  gh repo create "$owner/$repo" --public \
    --description "QwenPaw plugin: AI prompt polish button in the chat composer (issue #8892)" \
    --source=. --remote=origin --push
fi

git push -u origin main

if ! git rev-parse -q --verify refs/tags/v1.0.0 >/dev/null; then
  git tag -a v1.0.0 -m "v1.0.0"
fi
git push origin v1.0.0

if ! gh release view v1.0.0 >/dev/null 2>&1; then
  gh release create v1.0.0 build/prompt-polish-1.0.0.zip \
    --title "v1.0.0" \
    --notes-file CHANGELOG.md
fi

gh repo edit "$owner/$repo" \
  --add-topic qwenpaw --add-topic plugin --add-topic prompt-engineering --add-topic ai \
  >/dev/null 2>&1 || true

echo "==> repo"
gh repo view "$owner/$repo" --json name,visibility,url,description
echo "==> release"
gh release view v1.0.0 --json url,tagName,assets
