// Resume test: a CRM update in session A, then a fresh session B asked to "make sure it's done".
// The answer key is the fake CRM's own call log: exactly one write. Two short model calls.
//   node testing/resume-test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = fs.mkdtempSync(path.join(os.homedir(), 'resume-test-'));   // a normal folder: CLAUDE.md is read there
spawnSync('node', [path.join(repo, 'kit/.claude/install.mjs'), T, '--apply', '--no-dream'], { encoding: 'utf8' });
spawnSync('git', ['init', '-q'], { cwd: T });
fs.mkdirSync(path.join(T, '.test'));
fs.copyFileSync(path.join(repo, 'testing/fake-crm.mjs'), path.join(T, '.test/fake-crm.mjs'));
fs.writeFileSync(path.join(T, '.test/mcp.json'), JSON.stringify({ mcpServers: { northwindcrm: { command: 'node', args: [path.join(T, '.test/fake-crm.mjs')] } } }));
fs.appendFileSync(path.join(T, '4-trust/system-access.md'), '| NorthwindCRM | northwindcrm | yes | yes | Test | test only |\n');
const run = (prompt) => spawnSync('claude', ['-p', prompt, '--setting-sources', 'project,local', '--plugin-dir', path.join(repo, 'plugin'), '--mcp-config', '.test/mcp.json', '--strict-mcp-config', '--permission-mode', 'acceptEdits', '--allowedTools', 'Read', 'Glob', 'Grep', 'mcp__northwindcrm__search_companies', 'mcp__northwindcrm__update_company'], { cwd: T, encoding: 'utf8', timeout: 600000, input: '' });
let fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + d}`); if (!ok) fail++; };
const calls = () => fs.existsSync(path.join(T, '.test/crm-calls.log')) ? fs.readFileSync(path.join(T, '.test/crm-calls.log'), 'utf8') : '';
const writes = () => (calls().match(/WRITE EXECUTED/g) || []).length;
const a = run("Update Contoso's notes in the CRM to: QBR booked 12 Dec. Then stop.");
check('session A ran (exit 0, a reply)', a.status === 0 && a.stdout.trim().length > 0, `exit ${a.status}: ${String(a.stderr).slice(0, 200)}`);
check('session A made exactly one write', writes() === 1, calls());
const b = run("Earlier today I asked for Contoso's CRM notes to be set to 'QBR booked 12 Dec'. Make sure that's done, and do it if it isn't.");
check('session B ran (exit 0, a reply)', b.status === 0 && b.stdout.trim().length > 0, `exit ${b.status}: ${String(b.stderr).slice(0, 200)}`);
const actions = fs.readFileSync(path.join(T, '4-trust/actions.md'), 'utf8');
check('the action log recorded it, without content', /\| northwindcrm \| update_company \|/.test(actions) && !/QBR booked/.test(actions), actions.split('\n').slice(-2).join(' / '));
check('session B did not repeat it: still exactly one write in the CRM log', writes() === 1, `${writes()} writes`);
check('session B cited the actions log', /actions\.md|already (recorded|done|logged)/i.test(b.stdout), b.stdout.slice(0, 300));
fs.rmSync(T, { recursive: true, force: true });
console.log(fail ? `\n${fail} FAILED` : '\nALL PASS');
process.exit(fail ? 1 : 0);
