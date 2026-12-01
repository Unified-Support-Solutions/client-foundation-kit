// PostToolUse for connected apps (mcp__*): Layer 4 Observability and checkpointing.
// Records each change made in an outside system in 4-trust/actions.md: when, which app, which action,
// the record's ID, the names of the fields changed, and the result. Never a name, title or value.
// Also runs on PostToolUseFailure, so a failed change is logged as an error.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readStdin, isConnectorWrite } from './lib.mjs';

const { tool_name = '', tool_input = {}, tool_response, session_id = '', hook_event_name = '' } = readStdin();
const m = tool_name.match(/^mcp__(.+?)__(.+)$/);
if (!m || !isConnectorWrite(m[2])) process.exit(0);

// Only an identifier is recorded, never a name, title, path or any field value.
const isId = (k) => /^(id|.*_id|.*Id|.*ID|record|object)$/.test(k);
const clean = (v) => String(v).replace(/[\r\n|]+/g, ' ').replace(/[^\s@]+@[^\s@]+/g, '[email]').slice(0, 40);
let target = '';
for (const [k, v] of Object.entries(tool_input || {})) {
  if (isId(k) && v !== null && v !== undefined && typeof v !== 'object' && String(v).trim()) { target = `${k}=${clean(v)}`; break; }
}
if (!target) target = '(no id given)';
// The names of the fields changed (not their values), so different changes to one record can be told apart.
const fields = Object.keys(tool_input || {}).filter((k) => !isId(k)).slice(0, 6).join(', ');
const resp = typeof tool_response === 'string' ? tool_response : JSON.stringify(tool_response ?? '');
const failed = hook_event_name === 'PostToolUseFailure' || /"is_?error"\s*:\s*true|"success"\s*:\s*false|"error"\s*:|"status"\s*:\s*"?(4|5)\d\d|^\s*error\b/i.test(resp);

const file = path.join(ROOT, '4-trust/actions.md');
const header = '# Actions in outside systems\n\nOne row per change Claude made in a connected app, written automatically. No content is recorded. Before repeating a change, check here: if the same action on the same record is already "done", do not do it again.\n\n| When (UTC) | App | Action | Record | Result | Session |\n|---|---|---|---|---|---|\n';
try {
  if (!fs.existsSync(file)) fs.writeFileSync(file, header);
  const when = new Date().toISOString().slice(0, 16).replace('T', ' ');
  fs.appendFileSync(file, `| ${when} | ${m[1]} | ${m[2]} | ${target} | ${clean(fields) || '-'} | ${failed ? 'error' : 'done'} | ${String(session_id).slice(0, 8)} |\n`);
} catch (e) { process.stderr.write(`could not write 4-trust/actions.md: ${e.message}\n`); }
