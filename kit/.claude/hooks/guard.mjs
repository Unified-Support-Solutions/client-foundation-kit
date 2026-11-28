// PreToolUse: Layer 4 Safety. Block secrets on disk and deletes. Exit 2 blocks the tool call.
import { readStdin } from './lib.mjs';

const { tool_name = '', tool_input = {} } = readStdin();
const block = (why) => { process.stderr.write(`Blocked by 4-trust guard: ${why}`); process.exit(2); };
const secretPath = /(^|\/)\.env(\.|$)|\.pem$|\.key$|credentials.*\.json$/i;

if (['Write', 'Edit', 'MultiEdit'].includes(tool_name) && secretPath.test(tool_input.file_path || '')) {
  block('secrets and .env files must not be stored in this foundation.');
}
if (tool_name === 'Bash') {
  const c = tool_input.command || '';
  if (/(^|[;&|]\s*)(rm|rmdir|unlink|git\s+rm|git\s+clean)\b|\bxargs\s+(-\S+\s+)*rm\b|\bfind\b.*\s-delete\b/.test(c)) block('deleting is not allowed. Move the file to _inbox/ and tell the user.');
  if (/>\s*\S*\.env\b/.test(c)) block('do not write .env files here.');
}
process.exit(0);
