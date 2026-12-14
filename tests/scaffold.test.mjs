import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { tmpDir, sh, setupScripts } from "./helpers.mjs";
import { apply, status, permissionsFor, syncSettings, deepMerge } from "../plugin/skills/setup/scripts/scaffold.mjs";

function nextApp() {
  const dir = tmpDir();
  sh(dir, "git", ["init", "-q", "-b", "main"]);
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({
    name: "demo",
    scripts: { dev: "next dev", lint: "next lint", typecheck: "tsc --noEmit", test: "vitest run" },
    dependencies: { next: "15", react: "19", stripe: "17", "@supabase/supabase-js": "2" },
    devDependencies: { typescript: "5", vitest: "2" },
  }));
  fs.writeFileSync(path.join(dir, "pnpm-lock.yaml"), "");
  return dir;
}

test("status detects stack, commands and what is missing, without writing", () => {
  const dir = nextApp();
  const s = status(dir);
  assert.equal(s.hasConfig, false);
  for (const t of ["nextjs", "react", "stripe", "supabase", "typescript"]) assert.ok(s.stack.includes(t), t);
  assert.equal(s.packageManager, "pnpm");
  assert.equal(s.detectedCommands.lint, "pnpm lint");
  assert.equal(s.detectedCommands.test_full, "pnpm test");
  assert.equal(s.detectedBaseUrl, "http://localhost:3000");
  assert.ok(s.missing.includes("CLAUDE.md"));
  assert.ok(!fs.existsSync(path.join(dir, ".fsk")), "status changes nothing");
});

test("apply creates the kit files, is idempotent, and never overwrites owner files", () => {
  const dir = nextApp();
  fs.writeFileSync(path.join(dir, "CLAUDE.md"), "# mine\n");
  const first = apply(dir);
  for (const f of [".claude/rules/fsk.md", ".fsk/config.json", ".fsk/log.md", "PRODUCT.md", "DESIGN.md", "GLOSSARY.md", "docs/debt.md", "docs/backlog.md", ".claude/settings.json", ".gitignore"]) {
    assert.ok(fs.existsSync(path.join(dir, f)), f);
  }
  assert.equal(fs.readFileSync(path.join(dir, "CLAUDE.md"), "utf8"), "# mine\n");
  assert.ok(!first.actions.some((a) => a.file === "CLAUDE.md"));
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, ".fsk/config.json"), "utf8"));
  assert.equal(cfg.verify.commands.typecheck, "pnpm typecheck");
  assert.equal(cfg.verify.dev_command, "pnpm dev");
  assert.match(fs.readFileSync(path.join(dir, ".gitignore"), "utf8"), /\.fsk\/state\//);

  const second = apply(dir);
  assert.deepEqual(second.actions, [], "second apply changes nothing");
});

test("apply keeps owner values and the owner's own permission rules, and replaces only kit rules", () => {
  const dir = nextApp();
  fs.mkdirSync(path.join(dir, ".claude"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".claude/settings.json"), JSON.stringify({ permissions: { allow: ["Bash(make *)"] }, model: "opus" }));
  apply(dir);
  let settings = JSON.parse(fs.readFileSync(path.join(dir, ".claude/settings.json"), "utf8"));
  assert.ok(settings.permissions.allow.includes("Bash(make *)"));
  assert.ok(settings.permissions.ask.includes("Bash(gh pr create *)"));
  assert.ok(settings.permissions.deny.includes("Bash(gh pr merge *)"));
  assert.equal(settings.model, "opus");

  const cfgPath = path.join(dir, ".fsk/config.json");
  const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  cfg.approvals.merge = "agent_after_ok";
  cfg.approvals.deploy_patterns = ["vercel --prod *"];
  cfg.kit.github = "me/fsk";
  fs.writeFileSync(cfgPath, JSON.stringify(cfg));
  apply(dir);
  settings = JSON.parse(fs.readFileSync(path.join(dir, ".claude/settings.json"), "utf8"));
  assert.ok(!(settings.permissions.deny || []).includes("Bash(gh pr merge *)"), "old kit rule removed");
  assert.ok(settings.permissions.ask.includes("Bash(gh pr merge *)"));
  assert.ok(settings.permissions.ask.includes("Bash(vercel --prod *)"));
  assert.ok(settings.permissions.allow.includes("Bash(make *)"), "owner rule kept");
  assert.deepEqual(settings.extraKnownMarketplaces.fsk.source, { source: "github", repo: "me/fsk" });
  assert.equal(settings.enabledPlugins["fsk@fsk"], true);
  const after = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  assert.equal(after.approvals.merge, "agent_after_ok", "owner value kept");
});

test("apply refreshes outdated kit rules", () => {
  const dir = nextApp();
  fs.mkdirSync(path.join(dir, ".claude/rules"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".claude/rules/fsk.md"), "<!-- fsk:rules v0.0.1 -->\nold\n");
  const r = apply(dir);
  assert.ok(r.actions.some((a) => a.file === ".claude/rules/fsk.md" && a.action === "updated"));
  assert.match(fs.readFileSync(path.join(dir, ".claude/rules/fsk.md"), "utf8"), /fsk:rules v0\.1\.0/);
});

test("dry run writes nothing", () => {
  const dir = nextApp();
  const r = apply(dir, { dryRun: true });
  assert.ok(r.actions.length > 5);
  assert.ok(!fs.existsSync(path.join(dir, ".fsk")));
});

test("permissions follow approvals", () => {
  const p = permissionsFor({ approvals: { open_pr: "free", push: "ask", merge: "owner", deploy_production: "ask", deploy_patterns: ["railway up *"] }, verify: { commands: { lint: "npm run lint" } } }, "main");
  assert.ok(!p.ask.includes("Bash(gh pr create *)"));
  assert.ok(p.ask.includes("Bash(git push *)"));
  assert.ok(p.ask.includes("Bash(railway up *)"));
  assert.ok(p.allow.includes("Bash(npm run lint)"));
  const free = permissionsFor({ approvals: { push: "free" }, verify: {} }, "trunk");
  assert.ok(free.ask.includes("Bash(git push * trunk)"));
});

test("deepMerge adds new keys and keeps existing values", () => {
  assert.deepEqual(deepMerge({ a: 1, b: { c: 2, d: 3 }, e: [1] }, { a: 9, b: { c: 8 }, e: [] }), { a: 9, b: { c: 8, d: 3 }, e: [] });
  const s = syncSettings({ permissions: { allow: ["X", "K"] } }, { allow: ["K"] }, { allow: ["N"] }, {});
  assert.deepEqual(s.permissions.allow, ["X", "N"]);
});

test("CLI prints JSON", () => {
  const dir = nextApp();
  const r = spawnSync(process.execPath, [path.join(setupScripts, "scaffold.mjs"), "--status", "--project", dir], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).hasConfig, false);
});
