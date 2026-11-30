// The foundation's dream: reads recent sessions (redacted), compares them with the files, and writes
// proposals to _inbox/dreams/<date>.md. It never changes the foundation; the weekly review decides.
//   node .claude/hooks/dream.mjs              run now (skips with no cost when there are no new sessions)
//   node .claude/hooks/dream.mjs --dry-run    build the input only; no model call
//   node .claude/hooks/dream.mjs --schedule   run nightly at 02:00 on this computer
//   node .claude/hooks/dream.mjs --unschedule
//   node .claude/hooks/dream.mjs --status
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(dir, '../..');
process.env.CLAUDE_PROJECT_DIR = root;
const STATE = path.join(root, '.claude/state');
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const today = new Date().toISOString().slice(0, 10);
const id = crypto.createHash('sha1').update(root).digest('hex').slice(0, 8);
const LABEL = `com.foundation.dream.${id}`;
const plist = path.join(os.homedir(), 'Library/LaunchAgents', `${LABEL}.plist`);
const which = (b) => { const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [b], { encoding: 'utf8' }); return r.status === 0 ? r.stdout.trim().split('\n')[0] : null; };
const log = (what) => { try { fs.appendFileSync(path.join(root, '4-trust/change-log.md'), `| ${today} | ${what} | dream (automatic) |\n`); } catch {} };

function scheduled() {
  if (process.platform === 'darwin') return fs.existsSync(plist);
  if (process.platform === 'win32') return spawnSync('schtasks', ['/Query', '/TN', LABEL], { encoding: 'utf8' }).status === 0;
  return (spawnSync('crontab', ['-l'], { encoding: 'utf8' }).stdout || '').includes(LABEL);
}

if (has('--status')) {
  let last = null; try { last = JSON.parse(fs.readFileSync(path.join(STATE, 'dream-last.json'), 'utf8')); } catch {}
  console.log(JSON.stringify({ scheduled: scheduled(), last_run: last ? new Date(last.ran).toISOString() : null, last_output: last?.output || null }, null, 2));
  process.exit(0);
}

if (has('--schedule') || has('--unschedule')) {
  const node = process.execPath, claude = which('claude');
  const cmd = `"${node}" "${path.join(dir, 'dream.mjs')}"`;
  const PATH = [path.dirname(node), claude && path.dirname(claude), '/usr/local/bin', '/usr/bin', '/bin'].filter(Boolean).join(':');
  if (process.platform === 'darwin') {
    const uid = process.getuid();
    spawnSync('launchctl', ['bootout', `gui/${uid}/${LABEL}`]);
    if (has('--unschedule')) { try { fs.unlinkSync(plist); } catch {} console.log('Dreaming turned off for this folder.'); process.exit(0); }
    fs.mkdirSync(path.dirname(plist), { recursive: true });
    fs.writeFileSync(plist, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key><array><string>${node}</string><string>${path.join(dir, 'dream.mjs')}</string></array>
  <key>WorkingDirectory</key><string>${root}</string>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>${PATH}</string></dict>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>2</integer><key>Minute</key><integer>0</integer></dict>
  <key>StandardOutPath</key><string>${path.join(STATE, 'dream.out.log')}</string>
  <key>StandardErrorPath</key><string>${path.join(STATE, 'dream.err.log')}</string>
</dict></plist>
`);
    fs.mkdirSync(STATE, { recursive: true });
    const r = spawnSync('launchctl', ['bootstrap', `gui/${uid}`, plist], { encoding: 'utf8' });
    console.log(r.status === 0 ? `Dreaming scheduled nightly at 02:00 (${LABEL}).` : `Could not load the schedule: ${r.stderr}`);
  } else if (process.platform === 'win32') {
    if (has('--unschedule')) { spawnSync('schtasks', ['/Delete', '/TN', LABEL, '/F']); console.log('Dreaming turned off for this folder.'); process.exit(0); }
    const r = spawnSync('schtasks', ['/Create', '/TN', LABEL, '/SC', 'DAILY', '/ST', '02:00', '/TR', cmd, '/F'], { encoding: 'utf8' });
    console.log(r.status === 0 ? `Dreaming scheduled nightly at 02:00 (${LABEL}).` : `Could not schedule: ${r.stderr}`);
  } else {
    const cur = (spawnSync('crontab', ['-l'], { encoding: 'utf8' }).stdout || '').split('\n').filter((l) => l && !l.includes(LABEL));
    if (!has('--unschedule')) cur.push(`0 2 * * * cd "${root}" && PATH=${PATH} ${cmd} # ${LABEL}`);
    spawnSync('crontab', ['-'], { input: cur.join('\n') + '\n' });
    console.log(has('--unschedule') ? 'Dreaming turned off for this folder.' : `Dreaming scheduled nightly at 02:00 (${LABEL}).`);
  }
  process.exit(0);
}

// Build the input.
const d = spawnSync(process.execPath, [path.join(dir, 'dream-data.mjs'), ...(args.includes('--days') ? ['--days', args[args.indexOf('--days') + 1]] : [])], { encoding: 'utf8', env: process.env });
let info; try { info = JSON.parse(d.stdout); } catch { console.error('dream-data failed:', d.stderr); process.exit(1); }
if (!info.sessions.length) { console.log('No new sessions since the last dream. Nothing to do (no cost).'); process.exit(0); }
if (has('--dry-run')) { console.log(JSON.stringify(info, null, 2)); process.exit(0); }

// Run the dream on the client's default model, allowed to write only its proposals file.
const rel = `_inbox/dreams/${today}.md`;
fs.mkdirSync(path.join(root, '_inbox/dreams'), { recursive: true });
const prompt = fs.readFileSync(path.join(dir, 'dream-prompt.md'), 'utf8') + `\n\nToday is ${today}. Sessions in the input: ${info.sessions.length}.\nWrite the proposals file to: ${rel}\n`;
const claude = which('claude') || 'claude';
const r = spawnSync(claude, ['-p', prompt, '--setting-sources', 'project,local', '--allowedTools', 'Read', 'Glob', 'Grep', `Edit(${rel})`, '--strict-mcp-config'], { cwd: root, encoding: 'utf8', timeout: 900000, input: '' });
const out = path.join(root, rel);
if (r.status !== 0 || !fs.existsSync(out)) {
  console.error(`The dream did not write ${rel}. ${r.error ? r.error.message : (r.stderr || r.stdout).slice(0, 500)}`);
  log(`Dream failed: no proposals file written (${info.sessions.length} session(s) read)`);
  process.exit(1);
}
const proposals = (fs.readFileSync(out, 'utf8').match(/^###\s+\d+\./gm) || []).length;
fs.mkdirSync(STATE, { recursive: true });
fs.writeFileSync(path.join(STATE, 'dream-last.json'), JSON.stringify({ ran: Date.now(), output: rel, sessions: info.sessions.length, proposals }));
log(`Dream: ${info.sessions.length} session(s) read, ${proposals} proposal(s) in ${rel}. Nothing changed; the weekly review decides`);
console.log(`Dream done: ${proposals} proposal(s) in ${rel}`);
