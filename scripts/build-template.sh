#!/bin/sh
# Build the template repo's contents from a release tag: a real install of that release's foundation
# (so the kit's fingerprints, .claude/kit-manifest.json, are in place for later upgrades), plus a short README.
#   sh scripts/build-template.sh [version] [out-dir]
set -eu
cd "$(dirname "$0")/.."
v="${1:-$(cat kit/.claude/KIT_VERSION)}"
out="${2:-dist/template-$v}"
git rev-parse -q --verify "refs/tags/v$v" >/dev/null || { echo "no tag v$v: release first" >&2; exit 1; }
tmp="$(mktemp -d)"
git archive "v$v" kit | tar -x -C "$tmp"
rm -rf "$out"
node "$tmp/kit/.claude/install.mjs" "$out" --apply --no-dream >/dev/null
rm -rf "$out/.claude/state"
cat > "$out/README.md" <<README
# Your five-layer foundation

This folder is your company's memory for Claude: your words, your rules, who approves what, and a record of whether the work gets better.

**To start:** open this folder in Claude Code (the Code tab in the Claude desktop app, or \`claude\` in a terminal), say yes if it asks to trust the folder, and type "hi". Claude walks you through the setup, one question at a time.

Foundation kit version $v. Made from https://github.com/Unified-Support-Solutions/client-foundation-kit
README
rm -rf "$tmp"
echo "$out"
