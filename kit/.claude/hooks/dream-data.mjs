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
const MAX_SESSIONS = Number(process.env.DREAM_MAX_SESSIONS) || 20, MAX_PER_SESSION = 6000, MAX_TOTAL = 60000;
// Sessions the foundation runs by itself are not evidence of how people work: skip them.
const SKIP_MARKERS = ['FOUNDATION-DREAM-RUN', 'This is a test: do not change any file', 'Without using tools, quote any lines in your context'];

export function transcriptsDir(r = root) {
  return process.env.DREAM_TRANSCRIPTS_DIR || path.join(os.homedir(), '.claude/projects', path.resolve(r).replace(/[^A-Za-z0-9]/g, '-'));
}

export function redact(text) {
  return String(text)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/https?:\/\/\S+|www\.\S+/g, '[link]')
    .replace(/\b\d{1,5}\s+(?:[A-Z][a-z]+\s){0,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Way|Court|Ct|Place|Pl|Square|Sq|Terrace|Close|Crescent)\b\.?/g, '[address]')
    .replace(/(\+?\d[\d\s().\/-]{7,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 7 ? '[number]' : m))
    .replace(/[\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]{4,}/g, '[number]')
    .replace(/\b(?=[A-Z0-9-]*\d)(?=[A-Z0-9-]*[A-Z])[A-Z0-9][A-Z0-9-]{5,}\b/g, '[id]')
    .replace(/\b\d{6,}\b/g, '[number]');
}

// Health and medical words: never written to the shared proposals file.
export const HEALTH = /\b(diagnos\w*|diabet\w*|cancer|tumou?r|hiv|aids|pregnan\w*|depress\w*|anxiety|bipolar|schizo\w*|dementia|alzheimer\w*|chemo\w*|surgery|medication|prescri\w*|patient|disease|disorder|therapy|mental health|blood pressure|insulin)\b/gi;

// Names to keep out of the output: "First Last" pairs seen in the transcripts that are not team members.
export function personNames(text, team = []) {
  const keep = new Set(team.map((n) => n.toLowerCase()));
  const COMMON = new Set(['The', 'This', 'That', 'Active', 'Customer', 'Friday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday', 'Sunday', 'Claude', 'Code', 'Person', 'Session', 'Weekly', 'Renewal', 'Account', 'CRM']);
  const out = new Set();
  for (const m of String(text).matchAll(/\b([A-Z][a-z]{1,})\s+([A-Z][a-z]{1,})\b/g)) {
    const [, a, b] = m;
    if (COMMON.has(a) || COMMON.has(b) || keep.has(`${a} ${b}`.toLowerCase()) || keep.has(a.toLowerCase())) continue;
    out.add(a); out.add(b);
  }
  return [...out];
}

export function extractSession(file) {
  const turns = [];
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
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

// done: { "<file>": <size read> }. A session is read when it is new or has grown since.
export function buildInput({ since = 0, done = {}, transcripts = transcriptsDir() } = {}) {
  let files = [];
  try {
    files = fs.readdirSync(transcripts).filter((f) => f.endsWith('.jsonl'))
      .map((f) => { const st = fs.statSync(path.join(transcripts, f)); return { f: path.join(transcripts, f), name: f, m: st.mtimeMs, size: st.size }; })
      .filter((x) => x.m > since && done[x.name] !== x.size).sort((a, b) => b.m - a.m);
  } catch {}
  const used = [], skipped = [], processed = {};
  let total = 0, out = '';
  for (const { f, name, m, size } of files) {
    if (used.length >= MAX_SESSIONS || total >= MAX_TOTAL) { skipped.push({ file: name, why: 'cap (read next time)' }); continue; }
    const turns = extractSession(f);
    if (!turns.length) { skipped.push({ file: name, why: 'empty' }); processed[name] = size; continue; }
    if (SKIP_MARKERS.some((mk) => turns.some((t) => t.who === 'Person' && t.text.includes(mk)))) { skipped.push({ file: name, why: 'foundation run' }); processed[name] = size; continue; }
    let body = turns.map((t) => `${t.who}: ${redact(t.text)}`).join('\n');
    const room = Math.min(MAX_PER_SESSION, MAX_TOTAL - total);
    if (body.length > room) body = body.slice(0, Math.floor(room / 2)) + '\n[…middle of the session left out…]\n' + body.slice(-Math.floor(room / 2));
    total += body.length;
    used.push({ file: name, date: new Date(m).toISOString().slice(0, 10), chars: body.length });
    processed[name] = size;
    out += `\n\n## Session ${used.length} (${used.at(-1).date})\n${body}`;
  }
  return { used, skipped, total, text: out, processed };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const i = process.argv.indexOf('--days');
  const since = i > 0 ? Date.now() - (Number(process.argv[i + 1]) || 7) * 864e5 : 0;
  let done = {};
  try { done = JSON.parse(fs.readFileSync(path.join(STATE, 'dream-read.json'), 'utf8')); } catch {}
  if (process.argv.includes('--all')) done = {};
  const r = buildInput({ since, done });
  fs.mkdirSync(STATE, { recursive: true });
  const header = `# Dream input\nSessions: ${r.used.length}. Only what people typed and Claude replied; tool output removed; emails, links, addresses, IDs and long numbers redacted.\n`;
  if (r.used.length) fs.writeFileSync(path.join(STATE, 'dream-input.md'), header + r.text + '\n');
  fs.writeFileSync(path.join(STATE, 'dream-pending.json'), JSON.stringify(r.processed));
  process.stdout.write(JSON.stringify({ transcripts: transcriptsDir(), sessions: r.used, skipped: r.skipped, characters: r.total, input: r.used.length ? '.claude/state/dream-input.md' : null }, null, 2) + '\n');
}
