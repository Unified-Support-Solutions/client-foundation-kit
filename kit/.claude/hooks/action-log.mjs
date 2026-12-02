// PostToolUse for connected apps (mcp__*): Layer 4 Observability and checkpointing.
// Records each change made in an outside system in 4-trust/actions.md: when, which app, which action,
// the record's ID, the names of the fields changed, and the result. Never a name, title or value.
// Also runs on PostToolUseFailure, so a failed change is logged as an error.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readStdin, isConnectorWrite } from './lib.mjs';

const { tool_name = '', tool_input = {}, tool_response, session_id = '', hook_event_name = '' } = readStdin();
const m = tool_name.match(/^mcp__(.+?)__(.+)$/);
if (!m || !isConnectorWrite(m[2], tool_input)) process.exit(0);

// Only an identifier is recorded, and only if its value looks like one: no spaces, short, letters, digits
// and _ . : - only. A name, title, path or sentence is never recorded, whatever the parameter is called.
const ID_KEY = /^(id|.*_id|.*Id|.*ID|record|object|uid|key)$/;
const ID_VALUE = /^[A-Za-z0-9_.:-]{1,40}$/;
let target = '(no id given)';
for (const [k, v] of Object.entries(tool_input || {})) {
  if (ID_KEY.test(k) && (typeof v === 'string' || typeof v === 'number') && ID_VALUE.test(String(v)) && /\d/.test(String(v))) { target = `${k}=${v}`; break; }
}
// The fields actually changed (names only): keys of a properties/fields/updates object, or the value of a
// field/property parameter when it is a plain name; otherwise the top-level parameter names.
const NAME = /^[A-Za-z][A-Za-z0-9_.-]{0,39}$/;
let fieldList = [];
for (const k of ['properties', 'fields', 'updates', 'changes', 'data', 'values']) {
  const v = tool_input?.[k]; if (v && typeof v === 'object' && !Array.isArray(v)) fieldList.push(...Object.keys(v));
}
for (const k of ['field', 'property', 'property_name', 'fieldName']) { const v = tool_input?.[k]; if (typeof v === 'string' && NAME.test(v)) fieldList.push(v); }
if (!fieldList.length) fieldList = Object.keys(tool_input || {}).filter((k) => !ID_KEY.test(k) && !['value', 'values'].includes(k));
const clean = (v) => String(v).replace(/[\r\n|]+/g, ' ').slice(0, 80);
const fields = [...new Set(fieldList.filter((f) => NAME.test(f)))].slice(0, 8).join(', ');
// Result: done, error, or unknown. Only a clear failure signal counts as an error.
const resp = tool_response;
const obj = typeof resp === 'object' && resp !== null ? resp : (() => { try { return JSON.parse(resp); } catch { return null; } })();
let result = 'unknown';
if (hook_event_name === 'PostToolUseFailure') result = 'error';
else if (obj) {
  const st = Number(obj.status ?? obj.statusCode);
  if (obj.isError === true || obj.is_error === true || obj.success === false || (obj.error !== undefined && obj.error !== null && obj.error !== '' && obj.error !== false) || (st >= 400 && st < 600)) result = 'error';
  else result = 'done';
} else if (typeof resp === 'string') result = /^\s*error\b/i.test(resp) ? 'error' : 'done';

const file = path.join(ROOT, '4-trust/actions.md');
const header = '# Actions in outside systems\n\nOne row per change Claude made in a connected app, written automatically. No content is recorded. Before repeating a change, check here: if the same action on the same record is already "done", do not do it again.\n\n| When (UTC) | App | Action | Record | Result | Session |\n|---|---|---|---|---|---|\n';
try {
  if (!fs.existsSync(file)) fs.writeFileSync(file, header);
  const when = new Date().toISOString().slice(0, 16).replace('T', ' ');
  fs.appendFileSync(file, `| ${when} | ${m[1]} | ${m[2]} | ${target} | ${clean(fields) || '-'} | ${result} | ${String(session_id).slice(0, 8)} |\n`);
} catch (e) { process.stderr.write(`could not write 4-trust/actions.md: ${e.message}\n`); }
