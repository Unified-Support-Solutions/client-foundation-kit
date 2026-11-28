// SessionStart: orient. Only what CLAUDE.md cannot hold because it changes. Keep it small.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, emit, readStdin, stampSession, changeLogTail, toConfirmCount, skillsIndex, loadOntology } from './lib.mjs';

stampSession(readStdin().session_id);

function resultsLine() {
  let rows = [];
  try { rows = fs.readFileSync(path.join(ROOT, '4-trust/results.md'), 'utf8').split('\n').filter((l) => /^\|\s*\d{4}-\d{2}-\d{2}/.test(l)); } catch {}
  if (!rows.length) return 'Results: no baseline yet. If the user has no task in mind, use the find-next-task skill to choose one.';
  return `Results (4-trust/results.md), latest:\n${rows.slice(-2).join('\n')}`;
}

const log = changeLogTail(5);
const skills = skillsIndex();
const terms = loadOntology();
const parts = [
  'FOUNDATION ORIENTATION',
  log.length ? `Last changes (4-trust/change-log.md):\n${log.join('\n')}` : 'No changes logged yet.',
  `Items still to confirm: ${toConfirmCount()}. Do not treat them as fact.`,
  resultsLine(),
  `Ontology: ${terms.length} terms in 2-customer-value-model/ontology.md. Matching definitions arrive with each prompt.`,
  'Shared skills (foundation plugin): use-the-foundation, foundation-tour, find-next-task, expand-the-foundation, connect-a-system.',
  skills.length ? `Your task skills (3-intelligence/skills/; descriptions in /skills):\n${skills.join('\n')}` : 'No task skills yet.',
];
emit('SessionStart', parts.join('\n\n').slice(0, 2000));
