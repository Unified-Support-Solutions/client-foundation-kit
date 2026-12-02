// Build kit/.claude/kit-known-hashes.json: the fingerprint of every kit tool file in every release tag.
// An upgrade replaces a tool file that has no install fingerprint only if it matches one of these.
// Run before each release: node testing/build-known-hashes.mjs
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const git = (...a) => spawnSync('git', a, { cwd: repo, encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
const tags = git('tag', '--list', 'v*').stdout.split('\n').filter(Boolean);
const out = {};
for (const tag of tags) {
  const files = git('ls-tree', '-r', '--name-only', tag, 'kit/.claude').stdout.split('\n').filter((f) => /^kit\/\.claude\/(hooks\/[^/]+|install\.mjs|KIT_VERSION|hooks\/[^/]+\.json)$/.test(f));
  for (const f of files) {
    const body = spawnSync('git', ['show', `${tag}:${f}`], { cwd: repo, maxBuffer: 50 * 1024 * 1024 }).stdout;
    const rel = f.replace(/^kit\//, '');
    (out[rel] ||= new Set()).add(crypto.createHash('sha256').update(body).digest('hex'));
  }
}
const json = Object.fromEntries(Object.entries(out).sort().map(([k, v]) => [k, [...v].sort()]));
fs.writeFileSync(path.join(repo, 'kit/.claude/kit-known-hashes.json'), JSON.stringify({ tags, files: json }, null, 2) + '\n');
console.log(`known hashes: ${Object.keys(json).length} files across ${tags.length} tags`);
