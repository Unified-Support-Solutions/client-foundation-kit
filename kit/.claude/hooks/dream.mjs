// The foundation's dream: reads recent sessions (redacted), compares them with the files, and proposes
// improvements in _inbox/dreams/<date>-<time>.md. It never changes the foundation; the weekly review decides.
// The model runs with read tools only; this script writes the file after scrubbing personal details.
//   node .claude/hooks/dream.mjs              run now (no cost when there are no new sessions)
//   node .claude/hooks/dream.mjs --dry-run    build the input only; no model call
//   node .claude/hooks/dream.mjs --schedule   run nightly at 02:00 on this computer
//   node .claude/hooks/dream.mjs --unschedule turn it off, and remember that
//   node .claude/hooks/dream.mjs --status
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = fs.realpathSync(process.env.CLAUDE_PROJECT_DIR || path.resolve(dir, '../..'));
process.env.CLAUDE_PROJECT_DIR = root;
const STATE = path.join(root, '.claude/state');
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const now = new Date();
const today = now.toISOString().slice(0, 10);
const stamp = `${today}-${now.toISOString().slice(11, 16).replace(':', '')}`;
const id = crypto.createHash('sha1').update(root).digest('hex').slice(0, 8);
const LABEL = `com.foundation.dream.${id}`;
const plist = path.join(os.homedir(), 'Library/LaunchAgents', `${LABEL}.plist`);
const OFF = path.join(STATE, 'dream-off.json');
const which = (b) => { const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [b], { encoding: 'utf8' }); return r.status === 0 ? r.stdout.trim().split(/\r?\n/)[0] : null; };
const log = (what) => { try { fs.appendFileSync(path.join(root, '4-trust/change-log.md'), `| ${today} | ${what.replace(/[|\r\n]/g, ' ')} | dream (automatic) |\n`); } catch (e) { process.stderr.write(`could not write the change log: ${e.message}\n`); } };
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const sq = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

function scheduled() {
  if (process.platform === 'darwin') return spawnSync('launchctl', ['print', `gui/${process.getuid()}/${LABEL}`], { encoding: 'utf8' }).status === 0;
  if (process.platform === 'win32') return spawnSync('schtasks', ['/Query', '/TN', LABEL], { encoding: 'utf8' }).status === 0;
  return (spawnSync('crontab', ['-l'], { encoding: 'utf8' }).stdout || '').includes(LABEL);
}

if (has('--status')) {
  let last = null; try { last = JSON.parse(fs.readFileSync(path.join(STATE, 'dream-last.json'), 'utf8')); } catch {}
  console.log(JSON.stringify({ scheduled: scheduled(), turned_off: fs.existsSync(OFF), last_run: last ? new Date(last.ran).toISOString() : null, last_output: last?.output || null }, null, 2));
  process.exit(0);
}

function jobText() {
  const node = process.execPath, claude = which('claude'), script = path.join(dir, 'dream.mjs');
  const PATH = [path.dirname(node), claude && path.dirname(claude), '/usr/local/bin', '/usr/bin', '/bin'].filter(Boolean).join(':');
  return {
    plist: `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>\n  <key>Label</key><string>${xml(LABEL)}</string>\n  <key>ProgramArguments</key><array><string>${xml(node)}</string><string>${xml(script)}</string></array>\n  <key>WorkingDirectory</key><string>${xml(root)}</string>\n  <key>EnvironmentVariables</key><dict><key>PATH</key><string>${xml(PATH)}</string></dict>\n  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>2</integer><key>Minute</key><integer>0</integer></dict>\n  <key>StandardOutPath</key><string>${xml(path.join(STATE, 'dream.out.log'))}</string>\n  <key>StandardErrorPath</key><string>${xml(path.join(STATE, 'dream.err.log'))}</string>\n</dict></plist>\n`,
    cron: `0 2 * * * cd ${sq(root)} && PATH=${sq(PATH)} ${sq(node)} ${sq(script)} # ${LABEL}`,
  };
}
if (has('--print-schedule')) { console.log(JSON.stringify(jobText())); process.exit(0); }

if (has('--schedule') || has('--unschedule')) {
  fs.mkdirSync(STATE, { recursive: true });
  if (has('--schedule') && has('--if-not-off') && (fs.existsSync(OFF) || scheduled())) { console.log(fs.existsSync(OFF) ? 'Dreaming was turned off for this folder; left off.' : 'Dreaming is already scheduled.'); process.exit(0); }
  const node = process.execPath, claude = which('claude'), script = path.join(dir, 'dream.mjs');
  const PATH = [path.dirname(node), claude && path.dirname(claude), '/usr/local/bin', '/usr/bin', '/bin'].filter(Boolean).join(':');
  let ok = true, msg = '';
  if (process.platform === 'darwin') {
    const uid = process.getuid();
    spawnSync('launchctl', ['bootout', `gui/${uid}/${LABEL}`]);
    if (has('--unschedule')) { try { fs.unlinkSync(plist); } catch {} }
    else {
      fs.mkdirSync(path.dirname(plist), { recursive: true });
      fs.writeFileSync(plist, jobText().plist);
      const r = spawnSync('launchctl', ['bootstrap', `gui/${uid}`, plist], { encoding: 'utf8' });
      ok = r.status === 0; msg = r.stderr;
    }
  } else if (process.platform === 'win32') {
    const r = has('--unschedule') ? spawnSync('schtasks', ['/Delete', '/TN', LABEL, '/F'], { encoding: 'utf8' })
      : spawnSync('schtasks', ['/Create', '/TN', LABEL, '/SC', 'DAILY', '/ST', '02:00', '/TR', `"${node}" "${script}"`, '/F'], { encoding: 'utf8' });
    ok = r.status === 0 || has('--unschedule'); msg = r.stderr;
  } else {
    const cur = (spawnSync('crontab', ['-l'], { encoding: 'utf8' }).stdout || '').split('\n').filter((l) => l && !l.includes(LABEL));
    if (!has('--unschedule')) cur.push(jobText().cron);
    const r = spawnSync('crontab', ['-'], { input: cur.join('\n') + '\n', encoding: 'utf8' });
    ok = r.status === 0; msg = r.stderr;
  }
  if (has('--unschedule')) { fs.writeFileSync(OFF, JSON.stringify({ off_since: now.toISOString() })); console.log('Dreaming turned off for this folder. Install and upgrade will leave it off.'); process.exit(0); }
  try { fs.unlinkSync(OFF); } catch {}
  if (!ok || !scheduled()) { console.error(`Could not schedule dreaming: ${String(msg).trim() || 'the scheduler did not confirm the job'}`); process.exit(1); }
  console.log(`Dreaming scheduled nightly at 02:00 (${LABEL}).`);
  process.exit(0);
}

// One run at a time.
fs.mkdirSync(STATE, { recursive: true });
const LOCK = path.join(STATE, 'dream.lock');
try {
  const pid = Number(fs.readFileSync(LOCK, 'utf8'));
  let alive = false; try { process.kill(pid, 0); alive = true; } catch {}
  if (alive) { console.log(`Another dream is running (process ${pid}). Not starting a second one.`); process.exit(0); }
} catch {}
fs.writeFileSync(LOCK, String(process.pid));
const unlock = () => { try { if (fs.readFileSync(LOCK, 'utf8') === String(process.pid)) fs.unlinkSync(LOCK); } catch {} };
process.on('exit', unlock);

// Build the input.
const d = spawnSync(process.execPath, [path.join(dir, 'dream-data.mjs'), ...(args.includes('--days') ? ['--days', args[args.indexOf('--days') + 1]] : []), ...(has('--all') ? ['--all'] : [])], { encoding: 'utf8', env: process.env });
let info; try { info = JSON.parse(d.stdout); } catch { console.error('dream-data failed:', (d.stderr || '').slice(0, 300)); process.exit(1); }
if (!info.sessions.length) { console.log('No new sessions since the last dream. Nothing to do (no cost).'); process.exit(0); }
if (has('--dry-run')) { console.log(JSON.stringify(info, null, 2)); process.exit(0); }

// The model gets read tools only and no connected apps; its reply is the proposals file.
const prompt = fs.readFileSync(path.join(dir, 'dream-prompt.md'), 'utf8') + `\n\nToday is ${today}. Sessions in the input: ${info.sessions.length}.\n`;
const claude = which('claude') || 'claude';
const r = spawnSync(claude, ['-p', prompt, '--setting-sources', 'project,local', '--tools', 'Read', 'Glob', 'Grep', '--strict-mcp-config'], { cwd: root, encoding: 'utf8', timeout: 900000, input: '', maxBuffer: 20 * 1024 * 1024 });
let body = String(r.stdout || '').trim();
const start = body.indexOf('# Dream');
if (r.status !== 0 || start < 0) {
  console.error(`The dream did not produce a proposals file (exit ${r.status}, ${body.length} characters of output; output not logged).`);
  log(`Dream failed: no proposals (${info.sessions.length} session(s) read; output not kept)`);
  process.exit(1);
}
body = body.slice(start);

// Scrub before anything reaches the repo: the same redaction as the input, health words, and the
// names of people (not team members) who appear in the transcripts.
const { redact, HEALTH, personNames } = await import('./dream-data.mjs');
let team = [];
try { team = fs.readdirSync(path.join(root, '3-intelligence/people')).map((f) => f.replace(/\.md$/, '').split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')); } catch {}
const input = fs.readFileSync(path.join(STATE, 'dream-input.md'), 'utf8');
let removed = 0;
const count = (re, s) => (s.match(re) || []).length;
let clean = redact(body);
removed += count(/\[(email|link|address|number|id)\]/g, clean) - count(/\[(email|link|address|number|id)\]/g, body);
removed += count(HEALTH, clean); clean = clean.replace(HEALTH, '[health detail]');
for (const n of personNames(input, team)) { const re = new RegExp(`\\b${n}\\b`, 'g'); removed += count(re, clean); clean = clean.replace(re, '[name]'); }
if (removed) clean += `\n\n_Removed before saving: ${removed} personal detail(s) (names, contact details, IDs or health details)._\n`;

const rel = `_inbox/dreams/${stamp}.md`;
fs.mkdirSync(path.join(root, '_inbox/dreams'), { recursive: true });
fs.writeFileSync(path.join(root, rel), clean + '\n');
const proposals = (clean.match(/^###\s+\d+\./gm) || []).length;
// Mark only the sessions this run actually read as done.
let done = {}; try { done = JSON.parse(fs.readFileSync(path.join(STATE, 'dream-read.json'), 'utf8')); } catch {}
try { Object.assign(done, JSON.parse(fs.readFileSync(path.join(STATE, 'dream-pending.json'), 'utf8'))); } catch {}
fs.writeFileSync(path.join(STATE, 'dream-read.json'), JSON.stringify(done));
fs.writeFileSync(path.join(STATE, 'dream-last.json'), JSON.stringify({ ran: Date.now(), output: rel, sessions: info.sessions.length, proposals, removed }));
log(`Dream: ${info.sessions.length} session(s) read, ${proposals} proposal(s) in ${rel}${removed ? `, ${removed} personal detail(s) removed` : ''}. Nothing changed; the weekly review decides`);
console.log(`Dream done: ${proposals} proposal(s) in ${rel}${removed ? ` (${removed} personal detail(s) removed)` : ''}`);
