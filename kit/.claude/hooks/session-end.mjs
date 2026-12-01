// SessionEnd: record what this session changed in 4-trust/change-log.md (Layer 4, Observability).
// The session is over, so this hook cannot talk to Claude. It only writes the record.
import { execSync } from 'node:child_process';
import { readStdin, readStamp, readStampFiles, clearStamp, changedSince, listFiles, appendChangeLog } from './lib.mjs';

const { session_id = '', reason = '' } = readStdin();
const started = readStamp(session_id);
if (started) {
  const files = changedSince(started);
  const before = readStampFiles(session_id);
  const deleted = before ? before.filter((f) => !listFiles().includes(f)) : [];
  if (deleted.length) files.push(...deleted.map((f) => `${f} (deleted)`));
  if (files.length) {
    const list = files.length > 8 ? `${files.slice(0, 8).join(', ')} and ${files.length - 8} more` : files.join(', ');
    let person = process.env.USER || 'unknown';
    try { person = execSync('git config user.name', { encoding: 'utf8', timeout: 2000 }).trim() || person; } catch {}
    appendChangeLog(`Session changed ${files.length} file(s): ${list}`, `${person} with Claude (session ${session_id.slice(0, 8)}, ${reason || 'ended'})`);
  }
  clearStamp(session_id);
}
