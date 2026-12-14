import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pluginRoot, repoRoot } from "./helpers.mjs";
import { parseFrontmatter } from "../plugin/hooks/lib.mjs";

const read = (p) => fs.readFileSync(p, "utf8");
const skillsDir = path.join(pluginRoot, "skills");
const agentsDir = path.join(pluginRoot, "agents");
const skills = fs.readdirSync(skillsDir).filter((d) => fs.existsSync(path.join(skillsDir, d, "SKILL.md")));
const agents = fs.readdirSync(agentsDir).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));

test("every skill has a name matching its folder and a usable description", () => {
  assert.equal(skills.length, 12);
  for (const s of skills) {
    const fm = parseFrontmatter(read(path.join(skillsDir, s, "SKILL.md")));
    assert.equal(fm.name, s);
    assert.ok(fm.description && fm.description.length > 60 && fm.description.length < 1536, `${s} description`);
    assert.ok(read(path.join(skillsDir, s, "SKILL.md")).split("\n").length < 500, `${s} under 500 lines`);
  }
});

test("owner-only skills cannot be auto-invoked", () => {
  for (const s of ["setup", "untangle", "council"]) {
    assert.equal(parseFrontmatter(read(path.join(skillsDir, s, "SKILL.md")))["disable-model-invocation"], "true", s);
  }
});

test("every agent has frontmatter, a turn cap, cannot spawn agents, and returns the standard format via the rules", () => {
  assert.equal(agents.length, 12);
  for (const a of agents) {
    const text = read(path.join(agentsDir, `${a}.md`));
    const fm = parseFrontmatter(text);
    assert.equal(fm.name, a);
    assert.ok(fm.description && fm.description.length > 60, `${a} description`);
    assert.ok(Number(fm.maxTurns) > 0, `${a} maxTurns`);
    const noAgent = (fm.disallowedTools || "").includes("Agent") || (fm.tools && !fm.tools.includes("Agent"));
    assert.ok(noAgent, `${a} must not spawn agents`);
  }
});

test("rules mention every agent and every skill that exists, and nothing that doesn't", () => {
  const rules = read(path.join(skillsDir, "setup/assets/rules/fsk.md"));
  for (const a of agents) assert.ok(rules.includes(`\`${a}\``), `rules mention agent ${a}`);
  const refs = [...rules.matchAll(/fsk:([a-z-]+)/g)].map((m) => m[1]).filter((x) => x !== "rules");
  for (const r of refs) assert.ok(skills.includes(r), `rules reference unknown skill fsk:${r}`);
  assert.ok(rules.split("\n").length < 200, "rules under 200 lines");
});

test("files reference only skills and agents that exist", () => {
  const all = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith(".md")) all.push(p); } };
  walk(pluginRoot);
  for (const f of all) {
    for (const m of read(f).matchAll(/`?\/?fsk:([a-z-]+)`?/g)) {
      if (m[1] === "rules") continue;
      assert.ok(skills.includes(m[1]), `${path.relative(repoRoot, f)} references unknown fsk:${m[1]}`);
    }
  }
});

test("relative links inside skills point to files that exist", () => {
  for (const s of skills) {
    const dir = path.join(skillsDir, s);
    for (const m of read(path.join(dir, "SKILL.md")).matchAll(/\]\(((?:references|scripts|assets)\/[^)]+)\)/g)) {
      assert.ok(fs.existsSync(path.join(dir, m[1])), `${s}: ${m[1]}`);
    }
  }
});

test("hooks.json points at scripts that exist", () => {
  const hooks = JSON.parse(read(path.join(pluginRoot, "hooks/hooks.json"))).hooks;
  for (const entries of Object.values(hooks)) for (const e of entries) for (const h of e.hooks) {
    const m = h.command.match(/hooks\/([\w-]+\.mjs)/);
    assert.ok(m && fs.existsSync(path.join(pluginRoot, "hooks", m[1])), h.command);
  }
});

test("everything is written in English (no Portuguese leftovers in kit instructions)", () => {
  const pt = /\b(você|não|então|também|tarefa|projeto|dono|critério|evidência|agente)\b/i;
  const allow = new Set(["humanize/SKILL.md"]); // lists Portuguese tells on purpose
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(md|mjs|json)$/.test(p)) files.push(p); } };
  walk(pluginRoot);
  for (const f of files) {
    const rel = path.relative(skillsDir, f);
    if (allow.has(rel)) continue;
    const lines = read(f).split("\n").filter((l) => pt.test(l) && !/Resolução|Lei nº|Emissor|Simples Nacional|Fator R|pro-labore|encarregado|Pix Automático/.test(l));
    assert.deepEqual(lines, [], `${path.relative(repoRoot, f)} looks Portuguese`);
  }
});

test("installer dry run prints the commands", () => {
  const r = spawnSync(process.execPath, [path.join(repoRoot, "install.mjs"), "--dry-run", "--no-extras"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /claude plugin marketplace add .* --scope user/);
  assert.match(r.stdout, /claude plugin install fsk@fsk --scope user/);
});
