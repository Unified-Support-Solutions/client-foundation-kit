// PreToolUse: Layer 4 Safety. A guardrail against common mistakes, not a security boundary.
// Trust files are protected for shell commands by the sandbox (sandbox.filesystem.denyWrite), not by
// these patterns. Deletes inside the folder are caught only in common forms; git history is the net.
// Original note:
// Claude Code's own permission rules (settings.json) and its Bash sandbox are the stronger layer,
// and git history is the safety net.
//  - blocks saving secrets (by real path, after resolving symlinks and Windows separators)
//  - blocks deleting files (after splitting a command into its parts)
//  - asks the person before Claude changes a trust file or the foundation's settings
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readStdin } from './lib.mjs';

const { tool_name = '', tool_input = {} } = readStdin();
const block = (why) => { process.stderr.write(`Blocked by 4-trust guard: ${why}`); process.exit(2); };
const ask = (why) => { process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: why } })); process.exit(0); };

const norm = (p) => String(p || '').replace(/\\/g, '/');
const isSecretPath = (p) => {
  const n = norm(p); const base = n.split('/').pop().toLowerCase();
  return /^\.env(\..*)?$/.test(base) || /\.env$/.test(base) || /\.(pem|key|p12|pfx)$/.test(base) || /^secrets?(\..*)?$/.test(base) || /credentials.*\.json$/.test(base);
};
const real = (p) => { try { return fs.realpathSync(path.resolve(ROOT, norm(p))); } catch { return null; } };
const secret = (p) => isSecretPath(p) || (real(p) && isSecretPath(real(p)));
const TRUST = ['4-trust/system-access.md', '4-trust/decisions.md', '4-trust/actions.md', '4-trust/read-operations.md', '4-trust/dreaming.md', '.claude/settings.json', '.claude/settings.local.json'];
const trustFile = (p) => { const n = norm(p); const r = real(p); return TRUST.some((t) => n === t || n.endsWith('/' + t) || (r && norm(r).endsWith('/' + t))); };

if (['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool_name)) {
  const p = tool_input.file_path || tool_input.notebook_path || '';
  if (secret(p)) block('secrets and .env files must not be stored in this foundation.');
  if (trustFile(p)) ask(`This changes ${norm(p)}, a trust file. Approve only if you want this change to your rules or records.`);
  process.exit(0);
}
if (tool_name !== 'Bash' && tool_name !== 'PowerShell') process.exit(0);

const cmd = String(tool_input.command || '');
// Split into parts at new lines, ;, &&, ||, |, and inside $( ) and backticks.
const parts = cmd.replace(/\$\(|`/g, '\n').split(/\n|;|&&|\|\||\|/).map((s) => s.trim()).filter(Boolean);
const DELETERS = new Set(['rm', 'rmdir', 'unlink', 'shred', 'srm', 'trash', 'del', 'erase', 'rd', 'remove-item', 'ri', 'clear-content']);
const INTERP = /^(python[0-9.]*|node|perl|ruby|php|deno|bun|osascript|pwsh|powershell)$/;
const DELETE_API = /os\.(remove|unlink|rmdir)|shutil\.rmtree|\.unlink\(|unlinkSync|rmSync|rmdirSync|fs\.rm\b|File\.delete|FileUtils\.rm|Remove-Item|\bunlink\b|pathlib.*unlink/i;
// A script one-liner (python -c, node -e…) that deletes: check the whole command, since the script
// itself may contain ; or quotes.
const firstWord = (p) => (p.split(/\s+/).map((w) => w.replace(/['"\\]/g, '')).find((w) => w && !/^[A-Za-z_][A-Za-z0-9_]*=/.test(w) && w !== 'sudo') || '').split('/').pop().toLowerCase();
if (parts.some((p) => INTERP.test(firstWord(p))) && DELETE_API.test(cmd)) block('deleting files through a script is not allowed. Move the file to _inbox/ and tell the user.');
for (const part of parts) {
  const words = part.split(/\s+/).map((w) => w.replace(/['"\\]/g, ''));
  let i = 0;
  while (i < words.length && (/^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i]) || ['sudo', 'command', 'exec', 'nohup', 'time', 'env', 'nice', 'xargs', 'builtin'].includes(words[i]) || /^-/.test(words[i]))) i++;
  const first = (words[i] || '').split('/').pop().toLowerCase();
  if (DELETERS.has(first)) block('deleting is not allowed. Move the file to _inbox/ and tell the user.');
  if (first === 'git' && /^(rm|clean)$/.test(words[i + 1] || '')) block('deleting is not allowed. Move the file to _inbox/ and tell the user.');
  if (first === 'find' && /\s-(delete|exec\s+(\S*\/)?rm|execdir\s+(\S*\/)?rm|ok\s+(\S*\/)?rm)\b/.test(' ' + part)) block('deleting is not allowed. Move the file to _inbox/ and tell the user.');
  // Writing secrets or trust files from the shell.
  const targets = [...part.matchAll(/>>?\s*("[^"]+"|'[^']+'|[^\s;&|]+)/g)].map((m) => m[1].replace(/^["']|["']$/g, ''));
  if (/^(set-content|add-content|out-file|copy-item|move-item|new-item)$/.test(first)) { const pi = words.findIndex((w) => /^-(path|literalpath|destination|filepath)$/i.test(w)); targets.push(pi >= 0 ? words[pi + 1] : words[i + 1]); }
  if (first === 'tee' || first === 'cp' || first === 'mv' || first === 'install' || first === 'ln') targets.push(words[words.length - 1]);
  if (first === 'sed' && words.includes('-i')) targets.push(words[words.length - 1]);
  for (const t of targets) {
    if (secret(t)) block('do not write secrets or .env files here.');
    if (trustFile(t)) ask(`This shell command changes ${norm(t)}, a trust file. Approve only if you want this change to your rules or records.`);
  }
}
process.exit(0);
