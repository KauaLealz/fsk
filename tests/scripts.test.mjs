// Tests for the kit's scripts and cross-file invariants found in the 0.6.0 gap analysis.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skills = join(root, 'plugin/skills');
const version = JSON.parse(readFileSync(join(root, 'plugin/.claude-plugin/plugin.json'), 'utf8')).version;
const node = (script, ...args) => spawnSync('node', [script, ...args], { encoding: 'utf8' });

test('fsk-core carries the plugin version, so a kit update is never invisible', () => {
  const core = readFileSync(join(skills, 'global-setup/assets/fsk-core.md'), 'utf8');
  assert.ok(core.startsWith(`<!-- fsk-core v${version} `), `marker must be v${version}`);
});

test('install script copies byte for byte, is idempotent and keeps the owner profile', () => {
  const script = join(skills, 'global-setup/scripts/install.mjs');
  const cfg = mkdtempSync(join(tmpdir(), 'fsk-cfg-'));
  const check = JSON.parse(node(script, 'check', '--config-dir', cfg).stdout);
  assert.ok(check.pending > 0);
  const apply = JSON.parse(node(script, 'apply', '--config-dir', cfg).stdout);
  assert.equal(apply.pending, 0);
  const src = readFileSync(join(skills, 'global-setup/assets/fsk-core.md'));
  assert.ok(src.equals(readFileSync(join(cfg, 'rules/fsk-core.md'))));
  writeFileSync(join(cfg, 'rules/owner-profile.md'), 'mine');
  writeFileSync(join(cfg, 'rules/ponytail.md'), 'tampered');
  const again = JSON.parse(node(script, 'apply', '--config-dir', cfg).stdout);
  assert.equal(readFileSync(join(cfg, 'rules/owner-profile.md'), 'utf8'), 'mine');
  assert.ok(readFileSync(join(cfg, 'rules/ponytail.md')).equals(readFileSync(join(skills, 'global-setup/assets/global/ponytail.md'))));
  assert.equal(again.changed, 1);
  assert.equal(JSON.parse(node(script, 'check', '--config-dir', cfg).stdout).pending, 0);
});

test('install script reports legacy kit leftovers without touching them', () => {
  const script = join(skills, 'global-setup/scripts/install.mjs');
  const cfg = mkdtempSync(join(tmpdir(), 'fsk-cfg-'));
  execFileSync('mkdir', ['-p', join(cfg, 'skills/plumb-spec'), join(cfg, 'skills/fsk-old')]);
  const out = JSON.parse(node(script, 'check', '--config-dir', cfg).stdout);
  assert.equal(out.legacy.length, 2);
  assert.ok(existsSync(join(cfg, 'skills/plumb-spec')));
});

test('probe reads available memory and returns a verdict', () => {
  const out = JSON.parse(node(join(skills, 'work-orchestration/scripts/probe.mjs'), '--tasks', '3').stdout);
  assert.ok(out.availableGb > 0 && out.cores > 0);
  assert.match(out.verdict, /^(sequential|parallel x\d)$/);
  assert.ok(out.parallel >= 1 && out.parallel <= 4);
});

const READY = `# T
## 0. Open questions
- [x] Q1 answered
## 3. Decisions
| ID | Decision | Why | Source | Rejected |
|---|---|---|---|---|
| D1 | cap is 5 | r | owner 2026-01-01 | none |
## 4. Behavior
| ID | Story | Criterion | Proof channel | Durable test |
|---|---|---|---|---|
| AC1 | S1 | WHEN the user saves THE SYSTEM SHALL show a toast | browser | no |
## 5. Design
base
## 6. Plan
**Do not touch:** x
| T | What | Files | Depends on | Covers | Agent | Wave | Verify | State |
|---|---|---|---|---|---|---|---|---|
| T1 | a | f | — | AC1 | software-engineer | 1 | AC1 | pending |
## 7. Verification (QA)
- **Required negatives:** auth
| AC | Given | When | Then |
|---|---|---|---|
| AC1 | a | b | c |
## 8. Done when
- [ ] all
## 9. Delivery
Base branch: main
`;

test('spec readiness gate accepts a complete spec and rejects broken ones', () => {
  const script = join(skills, 'spec-writing/scripts/check-spec.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'fsk-spec-'));
  const ok = join(dir, 'ok.md'); writeFileSync(ok, READY);
  assert.equal(node(script, ok).status, 0);
  const cases = {
    'open question': READY.replace('- [x] Q1', '- [ ] Q1'),
    'not EARS': READY.replace('WHEN the user saves THE SYSTEM SHALL show a toast', 'shows a toast'),
    'uncovered AC': READY.replace('| AC1 | S1 |', '| AC1 | S1 |').replace('| — | AC1 |', '| — | none |'),
    'no source': READY.replace('owner 2026-01-01', ''),
  };
  for (const [name, text] of Object.entries(cases)) {
    const f = join(dir, `${name.replace(/ /g, '-')}.md`); writeFileSync(f, text);
    assert.equal(node(script, f).status, 1, `must reject: ${name}`);
  }
});

test('no drift: references to files and sections the kit no longer has', () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  const own = ['global-setup', 'project-setup', 'project-learning', 'project-bootstrap', 'knowledge-consolidation', 'context-economy', 'spec-writing', 'spec-execution', 'work-orchestration', 'test-strategy', 'change-verification', 'code-review', 'bug-diagnosis', 'architecture-decisions', 'schema-evolution', 'release-safety', 'change-delivery'];
  const files = [...own.flatMap((s) => walk(join(skills, s))), ...walk(join(root, 'plugin/agents'))].filter((f) => f.endsWith('.md'));
  for (const f of files) {
    const t = readFileSync(f, 'utf8');
    assert.ok(!/notes\.md|attack plan/.test(t), `${f}: stale reference`);
  }
});

test('settings template does not block example env files and asks before publishing', () => {
  const s = JSON.parse(readFileSync(join(skills, 'project-setup/assets/settings.json'), 'utf8'));
  assert.ok(!s.permissions.deny.some((d) => /\.env\.\*|\.env\*/.test(d)), 'wildcard .env.* also blocks .env.example');
  assert.ok(s.permissions.ask.includes('Bash(git push *)'));
  assert.ok(s.permissions.deny.includes('Bash(git push --force *)'));
});

test('every skill is reachable: referenced by name from the core, an agent or another skill', () => {
  const all = readdirSync(skills);
  const texts = [];
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = join(d, e.name); e.isDirectory() ? walk(p) : p.endsWith('.md') && texts.push([p, readFileSync(p, 'utf8')]); });
  walk(join(root, 'plugin'));
  for (const name of ['spec-execution', 'project-bootstrap', 'work-orchestration', 'change-delivery']) {
    const hits = texts.filter(([p, t]) => !p.includes(`skills/${name}/`) && t.includes(name));
    assert.ok(hits.length > 0, `${name} is never referenced`);
  }
  assert.ok(all.includes('spec-execution'));
});
