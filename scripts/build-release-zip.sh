#!/bin/sh
# Build the zip a client receives, from a release tag (default: the current KIT_VERSION).
#   sh scripts/build-release-zip.sh [version]
# Output: dist/client-foundation-kit-<version>.zip, with one top folder of the same name.
# It holds the foundation (kit/), the shared skills (plugin/ and the marketplace file), the setup
# prompt and the overview page. Nothing from testing/, docs/plans or the facilitator guide.
set -eu
cd "$(dirname "$0")/.."
v="${1:-$(cat kit/.claude/KIT_VERSION)}"
git rev-parse -q --verify "refs/tags/v$v" >/dev/null || { echo "no tag v$v: release first" >&2; exit 1; }
[ "$(git show "v$v:kit/.claude/KIT_VERSION")" = "$v" ] || { echo "tag v$v does not carry KIT_VERSION $v" >&2; exit 1; }
name="client-foundation-kit-$v"
mkdir -p dist
rm -f "dist/$name.zip"
git archive --format=zip --prefix="$name/" -o "dist/$name.zip" "v$v" kit plugin .claude-plugin SETUP-PROMPT.md docs/overview.html
echo "dist/$name.zip"
