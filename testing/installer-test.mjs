// Installer and upgrade tests against the review's scenarios. Free: no model calls.
//   node testing/installer-test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const kit = path.join(repo, 'kit');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'inst-test-'));
let fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + d}`); if (!ok) fail++; };
const install = (from, to, ...extra) => spawnSync('node', [path.join(from, '.claude/install.mjs'), to, '--apply', '--no-dream', ...extra], { encoding: 'utf8' });
const outsideFiles = (d) => { const out = []; const w = (p) => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); e.isDirectory() ? w(q) : out.push(q); } }; w(d); return out; };

// 1. A legacy install (v0.3.0, before fingerprints) keeps the client's edit; untouched files upgrade.
{
  const old = path.join(base, 'old-kit'); fs.mkdirSync(old);
  const tar = spawnSync('git', ['archive', 'v0.3.0', 'kit'], { cwd: repo, maxBuffer: 50 * 1024 * 1024 });
  spawnSync('tar', ['-x', '-C', old], { input: tar.stdout });
  const C = path.join(base, 'legacy'); install(path.join(old, 'kit'), C);
  check('legacy install has no fingerprints', !fs.existsSync(path.join(C, '.claude/kit-manifest.json')));
  fs.appendFileSync(path.join(C, '.claude/hooks/guard.mjs'), '\n// client edit\n');
  const r = spawnSync('node', [path.join(kit, '.claude/install.mjs'), C, '--upgrade', '--apply', '--no-dream'], { encoding: 'utf8' });
  check('legacy upgrade keeps an edited file that matches no release', /client edit/.test(fs.readFileSync(path.join(C, '.claude/hooks/guard.mjs'), 'utf8')), r.stdout.slice(0, 300));
  check('legacy upgrade replaces an untouched file that matches a release', fs.readFileSync(path.join(C, '.claude/hooks/lib.mjs'), 'utf8') === fs.readFileSync(path.join(kit, '.claude/hooks/lib.mjs'), 'utf8'));
}
// 2. Dangling links and a redirected state folder: nothing written outside.
{
  const OUT = path.join(base, 'outside'); fs.mkdirSync(OUT);
  const C = path.join(base, 'links'); install(kit, C);
  fs.rmSync(path.join(C, '.claude/hooks/guard.mjs')); fs.symlinkSync(path.join(OUT, 'guard-target.mjs'), path.join(C, '.claude/hooks/guard.mjs'));
  fs.mkdirSync(path.join(C, '.claude/state'), { recursive: true }); fs.rmSync(path.join(C, '.claude/state'), { recursive: true }); fs.symlinkSync(OUT, path.join(C, '.claude/state'));
  fs.writeFileSync(path.join(C, 'CLAUDE.md'), '# theirs\n'); fs.symlinkSync(path.join(OUT, 'foundation-target.md'), path.join(C, 'FOUNDATION.md'));
  const NEW = path.join(base, 'newkit'); fs.cpSync(kit, NEW, { recursive: true }); fs.appendFileSync(path.join(NEW, '.claude/hooks/guard.mjs'), '\n// new\n');
  spawnSync('node', [path.join(NEW, '.claude/install.mjs'), C, '--upgrade', '--apply', '--no-dream'], { encoding: 'utf8' });
  check('no writes outside through dangling links or a redirected state folder', outsideFiles(OUT).length === 0, outsideFiles(OUT).join(', '));
}
// 3. Upgrade widens an old hook matcher.
{
  const C = path.join(base, 'matcher'); install(kit, C);
  const sp = path.join(C, '.claude/settings.json'); const s = JSON.parse(fs.readFileSync(sp, 'utf8'));
  for (const g of s.hooks.PreToolUse) if (JSON.stringify(g).includes('/guard.mjs')) g.matcher = 'Write|Edit|Bash|MyTool';
  fs.writeFileSync(sp, JSON.stringify(s));
  const NEW = path.join(base, 'newkit2'); fs.cpSync(kit, NEW, { recursive: true }); fs.appendFileSync(path.join(NEW, '.claude/hooks/lib.mjs'), '\n// new\n');
  spawnSync('node', [path.join(NEW, '.claude/install.mjs'), C, '--upgrade', '--apply', '--no-dream'], { encoding: 'utf8' });
  const m = JSON.parse(fs.readFileSync(sp, 'utf8')).hooks.PreToolUse.find((g) => JSON.stringify(g).includes('/guard.mjs')).matcher;
  check('upgrade adds the kit coverage to an old matcher and keeps the project\'s own', /NotebookEdit/.test(m) && /PowerShell/.test(m) && /MyTool/.test(m), m);
}
// 4. A "!" rule that cancels the privacy rules is overridden.
{
  const C = path.join(base, 'ignore'); fs.mkdirSync(C); spawnSync('git', ['init', '-q'], { cwd: C });
  fs.writeFileSync(path.join(C, '.gitignore'), 'CLAUDE.local.md\n.claude/state/\n!CLAUDE.local.md\n!.claude/state/\n');
  install(kit, C);
  const ign = (f) => spawnSync('git', ['check-ignore', '-q', '--no-index', f], { cwd: C }).status === 0;
  check('privacy rules take effect after install despite "!" rules', ign('CLAUDE.local.md') && ign('.claude/state/x'));
}
fs.rmSync(base, { recursive: true, force: true });
console.log(fail ? `\n${fail} FAILED` : '\nALL PASS');
process.exit(fail ? 1 : 0);
