// SessionStart: orient. Only what CLAUDE.md cannot hold because it changes. Keep it small.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, emit, readStdin, stampSession, changeLogTail, toConfirmCount, skillsIndex, loadOntology, parseEntries, stageOf } from './lib.mjs';

stampSession(readStdin().session_id);

function resultsLine() {
  let rows = [];
  try { rows = fs.readFileSync(path.join(ROOT, '4-trust/results.md'), 'utf8').split(/\r?\n/).filter((l) => /^\|\s*\d{4}-\d{2}-\d{2}/.test(l)); } catch {}
  if (!rows.length) return 'Results: no baseline yet. If the user has no task in mind, use the find-next-task skill to choose one.';
  return `Results (4-trust/results.md), latest:\n${rows.slice(-2).join('\n')}`;
}

function reviewLine() {
  let files = [];
  try { files = fs.readdirSync(path.join(ROOT, '4-trust/reviews')).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f)).sort(); } catch {}
  const last = files.at(-1)?.slice(0, 10);
  const age = last ? Math.floor((Date.now() - Date.parse(last)) / 864e5) : null;
  if (last && age < 7) return '';
  return last ? `Weekly review due: the last one was ${last} (${age} days ago). Offer the weekly-review skill once the user's task is done.` : 'No weekly review yet. Once a task has run, offer the weekly-review skill at the end of the week.';
}

function workingLine() {
  try {
    const p = path.join(ROOT, '.claude/state/working.md');
    const st = fs.statSync(p); const txt = fs.readFileSync(p, 'utf8').trim();
    if (!txt || Date.now() - st.mtimeMs > 2 * 864e5) return '';
    return `Work in progress (.claude/state/working.md):\n${txt.split(/\r?\n/).slice(0, 6).join('\n').slice(0, 400)}\nAsk the user whether to continue it.`;
  } catch { return ''; }
}

// What landed, and for whom: only the entries still waiting on someone.
function valueLine() {
  let v = []; try { v = parseEntries(fs.readFileSync(path.join(ROOT, '4-trust/value.md'), 'utf8')); } catch { return ''; }
  const waiting = v.filter((e) => ['expected', 'witnessed', 'shown'].includes(stageOf(e)));
  if (!waiting.length) return '';
  return `Value (4-trust/value.md): ${waiting.length} entr${waiting.length === 1 ? 'y' : 'ies'} not yet confirmed by the person it was for:\n${waiting.slice(-3).map((e) => `- ${e.name} (${stageOf(e)}, for ${e.fields.for || 'unknown'})`).join('\n')}\nIf their own words about it appear in this session, offer to record them. Never confirm an entry yourself.`;
}

const log = changeLogTail(5);
const skills = skillsIndex();
const terms = loadOntology();
const parts = [
  'FOUNDATION ORIENTATION',
  workingLine(),
  log.length ? `Last changes (4-trust/change-log.md):\n${log.join('\n')}` : 'No changes logged yet.',
  (() => { const tc = terms.filter((t) => !['confirmed', 'retired'].includes((t.status || '').toLowerCase())).length; const all = toConfirmCount(); return `Still to confirm: ${tc} term(s) in the ontology, plus ${Math.max(all - tc, 0)} other [TO CONFIRM] note(s) across the files. Do not treat them as fact.`; })(),
  resultsLine(),
  valueLine(),
  reviewLine(),
  `Ontology: ${terms.length} terms in 2-customer-value-model/ontology.md. Matching definitions arrive with each prompt.`,
  'Shared skills (foundation plugin): use-the-foundation, foundation-tour, find-next-task, expand-the-foundation, connect-a-system, weekly-review, dream.',
  skills.length ? `Your task skills (3-intelligence/skills/; descriptions in /skills):\n${skills.join('\n')}` : 'No task skills yet.',
];
emit('SessionStart', parts.filter(Boolean).join('\n\n').slice(0, 2000));
