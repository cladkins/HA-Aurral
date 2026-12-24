#!/usr/bin/env bash
# Publishes the Aurral plugins to the plugins-dist branch.
#
#   GH_REPO=owner/name GH_TOKEN=... .github/scripts/publish-plugins.sh
#
# Aurral installs a plugin from a zip link and checks the same link for updates.
# GitHub serves any branch as a zip, so a branch that holds the plugin folders
# and nothing else gives the plugins a link of their own, apart from the
# releases that HACS reads:
#
#   https://github.com/<owner>/<name>/archive/refs/heads/plugins-dist.zip
#
# The branch's content is the plugins/ folder of the commit checked out here.
# That folder is already a tree in the repository, so the script makes one
# commit that points at it, through GitHub's API. Nothing is pushed with git.
set -euo pipefail

branch="plugins-dist"
: "${GH_REPO:?set GH_REPO to owner/name}"

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$root"

if [ -n "$(git status --porcelain -- plugins)" ]; then
  echo "plugins/ has changes that are not committed" >&2
  exit 1
fi
tree="$(git rev-parse 'HEAD^{commit}:plugins')"
from="$(git rev-parse --short HEAD)"

# Every top entry of the branch must be a plugin folder: a stray file would
# show up in Aurral's install list or break it.
versions=()
while IFS=$'\t' read -r meta name; do
  read -r _ kind _ <<<"$meta"
  if [ "$kind" != "tree" ]; then
    echo "plugins/$name is not a folder" >&2
    exit 1
  fi
  for file in manifest.json index.js; do
    if ! git cat-file -e "HEAD:plugins/$name/$file" 2>/dev/null; then
      echo "plugins/$name has no $file" >&2
      exit 1
    fi
  done
  version="$(git show "HEAD:plugins/$name/manifest.json" | node -e 'let t="";process.stdin.on("data",(c)=>(t+=c)).on("end",()=>console.log(JSON.parse(t).version))')"
  versions+=("$name $version")
done < <(git ls-tree HEAD:plugins)
if [ ${#versions[@]} -eq 0 ]; then
  echo "no plugins found" >&2
  exit 1
fi
summary="$(IFS=,; echo "${versions[*]}" | sed 's/,/, /g')"

# The branch's current commit, or nothing when the branch does not exist yet.
parent=""
if answer="$(gh api "repos/$GH_REPO/git/ref/heads/$branch" --jq '.object.sha' 2>&1)"; then
  parent="$answer"
elif ! grep -q "HTTP 404" <<<"$answer"; then
  echo "could not read $branch: $answer" >&2
  exit 1
fi

if [ -n "$parent" ]; then
  if [ "$(gh api "repos/$GH_REPO/git/commits/$parent" --jq '.tree.sha')" = "$tree" ]; then
    echo "$branch already holds these plugins ($summary). Nothing to publish."
    exit 0
  fi
fi

if [ "${DRY_RUN:-}" = "1" ]; then
  echo "Would publish to $branch from $from: $summary (tree $tree)"
  exit 0
fi

args=(-f "message=Plugins from $from: $summary" -f "tree=$tree")
if [ -n "$parent" ]; then args+=(-f "parents[]=$parent"); fi
commit="$(gh api "repos/$GH_REPO/git/commits" "${args[@]}" --jq '.sha')"

if [ -n "$parent" ]; then
  gh api -X PATCH "repos/$GH_REPO/git/refs/heads/$branch" -f "sha=$commit" --silent
else
  gh api "repos/$GH_REPO/git/refs" -f "ref=refs/heads/$branch" -f "sha=$commit" --silent
fi
echo "Published to $branch from $from: $summary"
