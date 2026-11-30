#!/bin/bash
# Run the shared plugin's skill evals (plugin/evals/) with Claude Code's built-in runner.
# Copies the plugin to a clean folder first: the runner refuses files that have a second
# name (a hard link), and some tools on a working machine create those.
#   testing/run-skill-evals.sh [extra claude plugin eval options, e.g. --case not-found --runs 1]
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d "$HOME/.foundation-evals-XXXX")"
trap 'rm -rf "$WORK"' EXIT
rsync -a --exclude 'evals/results' "$REPO/plugin/" "$WORK/plugin/"
OUT="$REPO/testing/eval-results/$(date -u +%Y-%m-%dT%H-%M-%SZ)"
mkdir -p "$OUT"
claude plugin eval "$WORK/plugin" --scaffold --trust-plugin --no-publish \
  --allow-tools Edit Write --output-dir "$OUT" --report "$OUT/report.html" "$@"
echo "Results: $OUT"
