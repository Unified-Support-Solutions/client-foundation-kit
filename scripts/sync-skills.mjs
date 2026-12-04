// The shared skills have one source: plugin/skills/. This copies them into kit/.claude/skills/, so a
// foundation folder carries them and Claude Code needs no plugin install. The plugin stays for Cowork.
//   node scripts/sync-skills.mjs          copy
//   node scripts/sync-skills.mjs --check  fail if the copies differ from the source (CI)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(repo, 'plugin/skills'), dst = path.join(repo, 'kit/.claude/skills');
const NOTE = '<!-- Copied from plugin/skills/ by scripts/sync-skills.mjs. Change the plugin copy, never this one. -->\n';
const stamp = (rel, text) => (rel.endsWith('SKILL.md') ? text.replace(/^(---\n[\s\S]*?\n---\n)/, `$1${NOTE}`) : text);
const want = new Map();
const walk = (d, rel = '') => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const r = path.join(rel, e.name); if (e.isDirectory()) walk(path.join(d, e.name), r); else if (e.name.endsWith('.md')) want.set(r, stamp(r, fs.readFileSync(path.join(d, e.name), 'utf8'))); } };
walk(src);
const have = new Map();
if (fs.existsSync(dst)) { const w = (d, rel = '') => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const r = path.join(rel, e.name); if (e.isDirectory()) w(path.join(d, e.name), r); else have.set(r, fs.readFileSync(path.join(d, e.name), 'utf8')); } }; w(dst); }
const diff = [...want].filter(([r, t]) => have.get(r) !== t).map(([r]) => r).concat([...have.keys()].filter((r) => !want.has(r)));
if (process.argv.includes('--check')) {
  if (diff.length) { console.error(`kit/.claude/skills is out of date with plugin/skills: ${diff.join(', ')}. Run node scripts/sync-skills.mjs`); process.exit(1); }
  console.log(`kit/.claude/skills matches plugin/skills (${want.size} files)`); process.exit(0);
}
fs.rmSync(dst, { recursive: true, force: true });
for (const [r, t] of want) { const p = path.join(dst, r); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); }
console.log(`copied ${want.size} files into kit/.claude/skills`);
