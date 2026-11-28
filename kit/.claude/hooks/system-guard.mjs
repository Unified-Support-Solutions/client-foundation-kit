// PreToolUse for connected apps (mcp__*): Layer 4 Governance and Safety.
// Reads 4-trust/system-access.md. Reads pass. A change is denied, asked, or allowed per the table.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readStdin } from './lib.mjs';

const { tool_name = '' } = readStdin();
const m = tool_name.match(/^mcp__(.+?)__(.+)$/);
if (!m) process.exit(0);
const server = m[1].toLowerCase();
const tool = m[2].toLowerCase();

const WRITE = /(^|_)(create|update|delete|remove|send|post|reply|forward|write|set|add|edit|patch|upload|submit|merge|archive|trash|move|manage|batch|import|publish|schedule|invite|share|void|apply|mark|label|react|comment|connect)(_|$)/;
const READ = /(^|_)(get|list|search|read|query|fetch|find|describe|lookup|view|show|check|count|export|download|status|whoami|who_am_i|render|preview|validate|analy[sz]e|summari[sz]e|suggest|discover|resolve|guide|guidance|ask)(_|$)/;
// A tool that starts with a read verb is a read. A write verb anywhere is a change.
// A tool with neither is treated as a change: unknown actions ask, they never pass silently.
const startsRead = /^(get|list|search|read|query|fetch|find|describe|lookup|view|show|check|count|download|render|preview|validate|analy[sz]e|summari[sz]e|suggest|discover|resolve|ask)(_|$)/.test(tool);
const isWrite = startsRead ? false : WRITE.test(tool) || !READ.test(tool);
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
