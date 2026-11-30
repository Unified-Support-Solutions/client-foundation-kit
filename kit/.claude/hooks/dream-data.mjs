// Build the input for a dream: what people typed and what Claude replied in this folder's recent
// Claude Code sessions, with personal details redacted. Writes .claude/state/dream-input.md (local).
//   node .claude/hooks/dream-data.mjs            sessions since the last dream (or the last 7 days)
//   node .claude/hooks/dream-data.mjs --days 14
// Prints a JSON summary. Reads transcripts from ~/.claude/projects/<this folder's path, non-letters as ->,
// or from DREAM_TRANSCRIPTS_DIR when set (tests).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(dir, '../..');
const STATE = path.join(root, '.claude/state');
const MAX_SESSIONS = 20, MAX_PER_SESSION = 6000, MAX_TOTAL = 60000;
// Sessions the foundation runs by itself are not evidence of how people work: skip them.
const SKIP_MARKERS = ['FOUNDATION-DREAM-RUN', 'This is a test: do not change any file', 'Without using tools, quote any lines in your context'];

export function transcriptsDir(r = root) {
  return process.env.DREAM_TRANSCRIPTS_DIR || path.join(os.homedir(), '.claude/projects', path.resolve(r).replace(/[^A-Za-z0-9]/g, '-'));
}

export function redact(text) {
  return String(text)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/https?:\/\/\S+/g, '[link]')
    .replace(/(\+?\d[\d\s().-]{7,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 7 ? '[number]' : m))
    .replace(/\b\d{6,}\b/g, '[number]');
}

export function extractSession(file) {
  const turns = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let d; try { d = JSON.parse(line); } catch { continue; }
    if (d.type !== 'user' && d.type !== 'assistant') continue;
    const c = d.message?.content;
    let text = '';
    if (typeof c === 'string') text = c;
    else if (Array.isArray(c)) text = c.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    text = text.trim();
    if (!text || /^<(command|local-command|system-reminder)/.test(text)) continue;
    turns.push({ who: d.type === 'user' ? 'Person' : 'Claude', text });
  }
  return turns;
}

export function buildInput({ since, transcripts = transcriptsDir() } = {}) {
  let files = [];
  try {
    files = fs.readdirSync(transcripts).filter((f) => f.endsWith('.jsonl'))
      .map((f) => ({ f: path.join(transcripts, f), m: fs.statSync(path.join(transcripts, f)).mtimeMs }))
      .filter((x) => x.m > since).sort((a, b) => b.m - a.m);
  } catch {}
  const used = [], skipped = [];
  let total = 0, out = '';
  for (const { f, m } of files) {
    if (used.length >= MAX_SESSIONS || total >= MAX_TOTAL) { skipped.push({ file: path.basename(f), why: 'cap' }); continue; }
    const turns = extractSession(f);
    if (!turns.length) { skipped.push({ file: path.basename(f), why: 'empty' }); continue; }
    if (SKIP_MARKERS.some((mk) => turns.some((t) => t.who === 'Person' && t.text.includes(mk)))) { skipped.push({ file: path.basename(f), why: 'foundation run' }); continue; }
    let body = turns.map((t) => `${t.who}: ${redact(t.text)}`).join('\n');
    body = body.slice(0, Math.min(MAX_PER_SESSION, MAX_TOTAL - total));
    total += body.length;
    used.push({ file: path.basename(f), date: new Date(m).toISOString().slice(0, 10), chars: body.length });
    out += `\n\n## Session ${used.length} (${used.at(-1).date})\n${body}`;
  }
  return { used, skipped, total, text: out };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const i = process.argv.indexOf('--days');
  let since;
  if (i > 0) since = Date.now() - (Number(process.argv[i + 1]) || 7) * 864e5;
  else { try { since = JSON.parse(fs.readFileSync(path.join(STATE, 'dream-last.json'), 'utf8')).ran; } catch { since = Date.now() - 7 * 864e5; } }
  const r = buildInput({ since });
  fs.mkdirSync(STATE, { recursive: true });
  const header = `# Dream input\nSessions: ${r.used.length}. Only what people typed and Claude replied; tool output removed; emails, links and long numbers redacted.\n`;
  if (r.used.length) fs.writeFileSync(path.join(STATE, 'dream-input.md'), header + r.text + '\n');
  process.stdout.write(JSON.stringify({ transcripts: transcriptsDir(), since: new Date(since).toISOString(), sessions: r.used, skipped: r.skipped, characters: r.total, input: r.used.length ? '.claude/state/dream-input.md' : null }, null, 2) + '\n');
}
