// Consistency checks for the kit: naming, frontmatter, agent→skill links, references, vendor neutrality.
// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pluginDir = join(root, 'plugin');
const manifest = JSON.parse(readFileSync(join(pluginDir, '.claude-plugin/plugin.json'), 'utf8'));
const prefix = manifest.name;
const vendorPath = join(root, 'vendor.json');
const vendor = { skills: [], globalRules: [], globalSkills: [], ...(existsSync(vendorPath) ? JSON.parse(readFileSync(vendorPath, 'utf8')) : {}) };
const globalSkills = new Set(vendor.globalSkills.map((g) => g.name));
const vendored = new Set(vendor.skills.map((v) => v.name));

// object-practice for skills, area-role for agents: exactly two lowercase words.
const TWO_WORDS = /^[a-z]+-[a-z]+$/;
const VENDORS = /\b(supabase|stripe|firebase|vercel|netlify|heroku|planetscale|railway|aws|azure|gcp|hubspot|salesforce|mailchimp|intercom|zendesk)\b/i;

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, 'missing frontmatter');
  const data = {};
  let listKey = null;
  for (const line of m[1].split('\n')) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) { data[listKey].push(item[1].trim()); continue; }
    const kv = line.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    if (value === '') { data[key] = []; listKey = key; } else { data[key] = value.replace(/^"(.*)"$/, '$1'); listKey = null; }
  }
  return { data, body: text.slice(m[0].length) };
}

const allSkills = readdirSync(join(pluginDir, 'skills'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => {
    const path = join(pluginDir, 'skills', d.name, 'SKILL.md');
    const text = readFileSync(path, 'utf8');
    return { dir: d.name, path, text, ...frontmatter(text) };
  });
// Own skills follow the kit's rules; vendored ones keep upstream names and text.
const skills = allSkills.filter((s) => !vendored.has(s.dir));
const agents = readdirSync(join(pluginDir, 'agents'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const path = join(pluginDir, 'agents', f);
    const text = readFileSync(path, 'utf8');
    return { file: f.replace(/\.md$/, ''), path, text, ...frontmatter(text) };
  });

test('skills follow object-practice naming and have a usable description', () => {
  assert.ok(skills.length > 0);
  for (const s of skills) {
    assert.equal(s.data.name, s.dir, `${s.dir}: name must match folder`);
    assert.match(s.dir, TWO_WORDS, `${s.dir}: skill names are object-practice (two words)`);
    assert.ok(s.data.description && s.data.description.length >= 80, `${s.dir}: description too short`);
    assert.ok(s.data.description.length <= 1024, `${s.dir}: description over 1024 chars`);
    assert.ok(/## (Protocol|The order)/.test(s.body), `${s.dir}: needs a Protocol section`);
    assert.ok(/## Output · Done when/.test(s.body), `${s.dir}: needs "Output · Done when"`);
  }
});

test('agents follow area-role naming and attach existing, preloadable skills', () => {
  assert.ok(agents.length > 0);
  const byName = new Map(allSkills.map((s) => [s.dir, s]));
  for (const a of agents) {
    assert.equal(a.data.name, a.file, `${a.file}: name must match file`);
    assert.match(a.file, TWO_WORDS, `${a.file}: agent names are area-role (two words)`);
    assert.ok(/Use (for|when|after|before)/.test(a.data.description), `${a.file}: description must say when to use`);
    assert.ok(/Do not use/.test(a.data.description), `${a.file}: description must say when not to use`);
    assert.ok(Array.isArray(a.data.skills) && a.data.skills.length > 0, `${a.file}: needs attached skills`);
    for (const ref of a.data.skills) {
      if (globalSkills.has(ref)) { assert.ok(a.body.includes(`\`${ref}\``), `${a.file}: explain when to use ${ref}`); continue; }
      const [p, name] = ref.split(':');
      assert.equal(p, prefix, `${a.file}: skill ${ref} must be namespaced ${prefix}:`);
      const skill = byName.get(name);
      assert.ok(skill, `${a.file}: skill ${ref} does not exist`);
      assert.notEqual(skill.data['disable-model-invocation'], 'true', `${a.file}: ${ref} cannot be preloaded`);
      assert.ok(a.body.includes(`\`${name}\``), `${a.file}: explain when to use ${name}`);
    }
    assert.ok(/## Reply/.test(a.body), `${a.file}: needs a Reply section`);
    for (const section of ['## Input', '## Context budget', '## Skills', '## Before you reply']) assert.ok(a.body.includes(section), `${a.file}: needs ${section}`);
    assert.ok(/Learned/.test(a.body), `${a.file}: reply must carry Learned`);
    const tools = `${a.data.tools ?? ''} ${a.data.disallowedTools ?? ''}`;
    assert.ok(/Agent/.test(a.data.disallowedTools ?? '') || (a.data.tools && !/Agent/.test(a.data.tools)), `${a.file}: agents must not spawn agents (${tools})`);
  }
});

test('every reference a skill points to exists', () => {
  for (const s of skills) {
    for (const [, ref] of s.body.matchAll(/`((?:references|assets)\/[\w.\-/]+)`/g)) {
      assert.ok(existsSync(join(dirname(s.path), ref)), `${s.dir}: missing ${ref}`);
    }
  }
});

test('core rules list every agent', (t) => {
  const core = join(pluginDir, 'skills/project-setup/assets/fsk-core.md');
  if (!existsSync(core)) return t.skip('this kit has no always-on core rules');
  const text = readFileSync(core, 'utf8');
  for (const a of agents) assert.ok(text.includes(`${prefix}:${a.file}`), `core rules do not route to ${a.file}`);
});

test('the kit is vendor-neutral', () => {
  for (const item of [...skills, ...agents]) {
    const hit = item.text.match(VENDORS);
    assert.equal(hit, null, `${item.path}: names a vendor (${hit?.[0]})`);
  }
});

test('vendored content is pinned, present and licensed', () => {
  for (const v of vendor.skills) {
    assert.ok(/^[0-9a-f]{7,40}$/.test(v.commit), `${v.name}: pin a commit`);
    assert.ok(existsSync(join(root, v.dest, 'SKILL.md')), `${v.name}: missing SKILL.md`);
    assert.ok(existsSync(join(root, v.dest, 'LICENSE')), `${v.name}: missing LICENSE`);
  }
  for (const g of vendor.globalSkills) {
    assert.ok(/^[0-9a-f]{7,40}$/.test(g.commit), `${g.name}: pin a commit`);
    assert.ok(existsSync(join(root, g.dest, 'SKILL.md')), `${g.name}: missing SKILL.md`);
    assert.ok(existsSync(join(root, g.dest, 'LICENSE')), `${g.name}: missing LICENSE`);
  }
  for (const r of vendor.globalRules) {
    const text = readFileSync(join(root, r.dest), 'utf8');
    assert.ok(text.startsWith(`<!-- ${r.name} · vendored by ${prefix} from github.com/${r.repo}@${r.commit}`), `${r.name}: header must match vendor.json`);
    assert.ok(existsSync(join(dirname(join(root, r.dest)), 'licenses', `${r.name}-LICENSE`)), `${r.name}: missing license`);
  }
});
