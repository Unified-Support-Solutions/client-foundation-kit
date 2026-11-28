// PostToolUse for connected apps (mcp__*): Layer 4 Observability and checkpointing.
// Records each change made in an outside system in 4-trust/actions.md: when, which app, which action,
// which record, the result. Never the content (no message bodies, no field values, no email addresses).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readStdin, isConnectorWrite } from './lib.mjs';

const { tool_name = '', tool_input = {}, tool_response, session_id = '' } = readStdin();
const m = tool_name.match(/^mcp__(.+?)__(.+)$/);
if (!m || !isConnectorWrite(m[2])) process.exit(0);

const TARGET_KEYS = ['id', 'record_id', 'object_id', 'objectId', 'company', 'company_id', 'deal_id', 'contact_id', 'ticket_id', 'name', 'title', 'channel', 'file_id', 'path'];
let target = '';
for (const k of TARGET_KEYS) {
  const v = tool_input?.[k];
  if (v !== undefined && v !== null && String(v).trim()) { target = `${k}=${String(v).slice(0, 60)}`; break; }
}
target = target.replace(/[^\s@|]+@[^\s@|]+/g, '[email]').replace(/\|/g, '/') || '(no id given)';
const resp = typeof tool_response === 'string' ? tool_response : JSON.stringify(tool_response ?? '');
const failed = /"is_?error"\s*:\s*true|^error\b|"error"\s*:\s*\{/i.test(resp);

const file = path.join(ROOT, '4-trust/actions.md');
const header = '# Actions in outside systems\n\nOne row per change Claude made in a connected app, written automatically. No content is recorded. Before repeating a change, check here: if the same action on the same record is already "done", do not do it again.\n\n| When (UTC) | App | Action | Record | Result | Session |\n|---|---|---|---|---|---|\n';
try {
  if (!fs.existsSync(file)) fs.writeFileSync(file, header);
  const when = new Date().toISOString().slice(0, 16).replace('T', ' ');
  fs.appendFileSync(file, `| ${when} | ${m[1]} | ${m[2]} | ${target} | ${failed ? 'error' : 'done'} | ${String(session_id).slice(0, 8)} |\n`);
} catch {}
