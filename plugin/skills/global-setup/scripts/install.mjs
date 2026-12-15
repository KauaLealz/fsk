#!/usr/bin/env node
// fsk global install: compares kit assets with ~/.claude and copies them byte for byte.
// Usage: node install.mjs check|apply [--config-dir <dir>]
// check: report only. apply: copy what differs (owner profile only when missing).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const mode = process.argv[2] || 'check';
const cdIdx = process.argv.indexOf('--config-dir');
const configDir = cdIdx > -1 ? process.argv[cdIdx + 1] : process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? files(join(dir, d.name)) : [join(dir, d.name)]);

const plan = [];
const rule = (src, name, onlyWhenMissing = false) =>
  plan.push({ src: join(assets, src), dst: join(configDir, 'rules', name), onlyWhenMissing });
rule('fsk-core.md', 'fsk-core.md');
for (const n of ['karpathy-guidelines', 'ponytail', 'i-have-adhd']) rule(`global/${n}.md`, `${n}.md`);
rule('owner-profile.md', 'owner-profile.md', true);
const hz = join(assets, 'global-skills', 'humanizer');
for (const f of files(hz)) plan.push({ src: f, dst: join(configDir, 'skills', 'humanizer', relative(hz, f)), onlyWhenMissing: false });

const rows = plan.map((p) => {
  const has = existsSync(p.dst);
  const same = has && sha(p.src) === sha(p.dst);
  const status = !has ? 'missing' : p.onlyWhenMissing ? 'kept' : same ? 'current' : 'outdated';
  return { ...p, status };
});

if (mode === 'apply') {
  for (const r of rows) {
    if (r.status === 'missing' || r.status === 'outdated') {
      mkdirSync(dirname(r.dst), { recursive: true });
      copyFileSync(r.src, r.dst);
      if (sha(r.src) !== sha(r.dst)) { console.error(`copy mismatch: ${r.dst}`); process.exit(1); }
      r.status = r.status === 'missing' ? 'installed' : 'updated';
    }
  }
}

// Legacy leftovers from earlier kits (reported, never touched).
const legacy = [];
const skillsDir = join(configDir, 'skills');
if (existsSync(skillsDir)) {
  for (const d of readdirSync(skillsDir)) if (/^(fsk-|plumb-|fullstack-)/.test(d)) legacy.push(`skill ~/.claude/skills/${d}`);
}
const rulesDir = join(configDir, 'rules');
if (existsSync(rulesDir)) {
  for (const d of readdirSync(rulesDir)) if (/^(plumb|fullstack)/.test(d)) legacy.push(`rule ~/.claude/rules/${d}`);
}
const globalMd = join(configDir, 'CLAUDE.md');
if (existsSync(globalMd) && /plumb|~\/vault|fullstack-skills-kit/i.test(readFileSync(globalMd, 'utf8'))) legacy.push('~/.claude/CLAUDE.md mentions plumb, vault or fullstack-skills-kit');

console.log(JSON.stringify({ mode, configDir, rows: rows.map(({ dst, status }) => ({ dst: dst.replace(configDir, '~/.claude'), status })), legacy,
  changed: rows.filter((r) => ['installed', 'updated'].includes(r.status)).length,
  pending: rows.filter((r) => ['missing', 'outdated'].includes(r.status)).length }, null, 2));
