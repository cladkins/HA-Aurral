#!/usr/bin/env bash
# Builds the zip of Aurral plugins that is attached to each release.
#
#   .github/scripts/package-plugins.sh dist/aurral-plugins.zip
#
# Aurral installs from a repository's latest release. With no zip attached it
# downloads the whole repository and lists every folder that has a
# manifest.json, which includes the Home Assistant integration. With a zip
# attached it downloads the zip. So the zip holds the plugin folders and
# nothing else: one top folder per plugin, each with its manifest.json.
set -euo pipefail

if [ $# -ne 1 ]; then
  echo "usage: package-plugins.sh <output.zip>" >&2
  exit 2
fi

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
mkdir -p "$(dirname "$1")"
out="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
rm -f "$out"

cd "$root/plugins"
plugins=()
for folder in */; do
  name="${folder%/}"
  if [ ! -f "$name/manifest.json" ] || [ ! -f "$name/index.js" ]; then
    echo "plugins/$name has no manifest.json or no index.js" >&2
    exit 1
  fi
  plugins+=("$name")
done
if [ ${#plugins[@]} -eq 0 ]; then
  echo "no plugins found" >&2
  exit 1
fi

# -D: no entries for the folders themselves. -X: no extra file attributes.
zip -q -r -D -X "$out" "${plugins[@]}" -x '.*' '*/.*' '*/node_modules/*'

# Check what went in: every entry sits inside a plugin folder, and every plugin has its manifest.
entries="$(unzip -Z1 "$out")"
while IFS= read -r entry; do
  top="${entry%%/*}"
  found=false
  for name in "${plugins[@]}"; do
    if [ "$top" = "$name" ]; then found=true; fi
  done
  if [ "$found" = false ] || [ "$top" = "$entry" ]; then
    echo "unexpected entry in the zip: $entry" >&2
    exit 1
  fi
done <<<"$entries"
for name in "${plugins[@]}"; do
  if ! grep -qx "$name/manifest.json" <<<"$entries"; then
    echo "the zip is missing $name/manifest.json" >&2
    exit 1
  fi
done

echo "Built $(basename "$out") with ${#plugins[@]} plugins: ${plugins[*]}"
