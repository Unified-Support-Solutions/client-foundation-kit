// PreToolUse for connected apps (mcp__*): Layer 4 Governance and Safety.
// Reads 4-trust/system-access.md. Reads pass. A change is denied, asked, or allowed per the table.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readStdin, isConnectorWrite } from './lib.mjs';

const { tool_name = '' } = readStdin();
const m = tool_name.match(/^mcp__(.+?)__(.+)$/);
if (!m) process.exit(0);
const server = m[1].toLowerCase();
const tool = m[2].toLowerCase();

const isWrite = isConnectorWrite(tool);
if (!isWrite) process.exit(0);

let rows = [];
try {
  rows = fs.readFileSync(path.join(ROOT, '4-trust/system-access.md'), 'utf8').split('\n')
    .filter((l) => /^\|/.test(l) && !/^\|\s*(System|---)/.test(l))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
} catch {}
const row = rows.find((r) => r[1] && server.includes(r[1].toLowerCase().replace(/`/g, '')));
const rule = row ? (row[3] || '').toLowerCase() : 'ask';
const who = row ? `${row[0]} (approver: ${row[4] || 'not named'})` : `"${m[1]}", which is not listed in 4-trust/system-access.md`;

const out = (decision, reason) => {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } }));
  process.exit(0);
};
if (rule.startsWith('yes')) process.exit(0);
if (rule.startsWith('no')) out('deny', `4-trust/system-access.md says Claude may not change ${who}. Ask the approver to make the change, or to change the rule and record it in 4-trust/decisions.md.`);
out('ask', `This changes ${who}. Confirm only if the approver agreed.`);
