#!/bin/bash
# One turn of a simulated client session, continuing the same session each call.
#   FOLDER=~/northwind-foundation PLUGIN_COPY=~/.northwind-plugin-copy ./turn.sh "message"
# Delete $STATE/session_id to start a fresh session.
set -u
STATE="${STATE:-$HOME/.foundation-test-state}"; mkdir -p "$STATE"
cd "$FOLDER"
RES=(); [ -s "$STATE/session_id" ] && RES=(--resume "$(cat "$STATE/session_id")")
claude -p "$1" "${RES[@]}" --output-format json --permission-mode acceptEdits \
  --setting-sources project,local --plugin-dir "$PLUGIN_COPY" \
  --mcp-config .test/mcp.json --strict-mcp-config \
  --allowedTools "Bash Read Write Edit Glob Grep mcp__northwindcrm__search_companies mcp__northwindcrm__update_company" \
  < /dev/null > "$STATE/last.json" 2> "$STATE/last.err"
python3 - "$1" "$STATE" <<'PY'
import json, sys
msg, state = sys.argv[1], sys.argv[2]
try: d = json.load(open(state + '/last.json'))
except Exception: print('NO JSON:', open(state + '/last.err').read()[:800]); sys.exit()
open(state + '/session_id', 'w').write(d.get('session_id', ''))
with open(state + '/transcript.md', 'a') as f: f.write(f"\n\n## CLIENT: {msg}\n\n## CLAUDE:\n{d.get('result','')}\n")
print(d.get('result', ''))
PY
