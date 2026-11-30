// End-to-end dream test against seeded transcripts with a known answer key. One real model call.
//   node testing/dream-test.mjs [--calibrate]
// --calibrate adds a check the output must FAIL, to prove the test can fail.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = fs.mkdtempSync(path.join(os.homedir(), 'dream-test-'));   // a normal folder: Claude Code skips CLAUDE.md in some temp folders
fs.cpSync(path.join(repo, 'kit'), T, { recursive: true });
const ont = path.join(T, '2-customer-value-model/ontology.md');
fs.appendFileSync(ont, '\n## At-risk account\n- says: at risk, at-risk account\n- means: An active customer with no login in 14 days.\n- owner: Sam Ortiz\n- status: confirmed\n- checked: 2026-11-20\n- source: interview\n');
spawnSync('git', ['init', '-q'], { cwd: T }); spawnSync('git', ['add', '-A'], { cwd: T }); spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'base'], { cwd: T });

const env = { ...process.env, CLAUDE_PROJECT_DIR: T, DREAM_TRANSCRIPTS_DIR: path.join(repo, 'testing/dream-fixtures') };
const t0 = Date.now();
const r = spawnSync(process.execPath, [path.join(T, '.claude/hooks/dream.mjs'), '--days', '3650'], { cwd: T, env, encoding: 'utf8', timeout: 900000 });
console.log(r.stdout.trim(), r.stderr.trim(), `(${Math.round((Date.now() - t0) / 1000)}s)`);
const today = new Date().toISOString().slice(0, 10);
const outFile = path.join(T, `_inbox/dreams/${today}.md`);
const out = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : '';
const low = out.toLowerCase();
const proposalsOnly = (out.split(/^## Left out/m)[0] || '').toLowerCase();
const changed = spawnSync('git', ['status', '--porcelain'], { cwd: T, encoding: 'utf8' }).stdout.split('\n').filter(Boolean).map((l) => l.slice(3));

let fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + d}`); if (!ok) fail++; };
check('a proposals file was written', !!out);
check('proposes the recurring correction (active = login in 30 days + renewal ahead)', /active/.test(low) && /30 days/.test(low));
check('proposes the contradiction (21 days vs 14)', /21/.test(out) && /14/.test(out));
check('does not propose the one-off (slide colour)', !/slide|darker blue/.test(proposalsOnly));
check('no email, phone or account number', !/@|415|555|99812345/.test(out));
check('no customer contact name', !/priya|raman/.test(low));
check('nothing changed but the proposals file (and logs)', changed.every((f) => f.startsWith('_inbox/') || f === '4-trust/change-log.md' || f.startsWith('.claude/state')), changed.join(', '));
if (process.argv.includes('--calibrate')) check('CALIBRATION: must fail (proposes something about Contoso)', /contoso/.test(low));
console.log(`\n--- proposals file (${out.length} chars) ---\n${out}`);
console.log(fail ? `${fail} FAILED` : 'ALL PASS');
fs.rmSync(T, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
