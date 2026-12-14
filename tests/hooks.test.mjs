import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { makeProject, runHook, bash, sh, tmpDir } from "./helpers.mjs";
import { isVerification, normalizeCommand, parseCriteria, parseFrontmatter } from "../plugin/hooks/lib.mjs";

const denied = (r) => r.json && r.json.hookSpecificOutput && r.json.hookSpecificOutput.permissionDecision === "deny";

test("recognizes verification commands and skips watch/dev ones", () => {
  for (const c of ["npm test", "npm run lint", "pnpm typecheck", "npx tsc --noEmit", "npx vitest run src/a.test.ts", "pytest -q", "go test ./...", "yarn test:unit"]) {
    assert.ok(isVerification(c, {}), c);
  }
  for (const c of ["npm run dev", "npx vitest --watch", "git status", "ls -la", "npm install", "echo test"]) {
    assert.ok(!isVerification(c, {}), c);
  }
  assert.ok(isVerification("make check-all", { verify: { commands: { test_full: "make check-all" } } }));
  assert.ok(isVerification("just verify", { verify: { patterns: ["^just verify$"] } }));
  assert.equal(normalizeCommand("FSK_FORCE=1   npm   test"), "npm test");
});

test("repeat guard: blocks a passed check on the same code, allows after a code change", () => {
  const cwd = makeProject();
  assert.ok(!denied(runHook("guard.mjs", bash(cwd, "npm test", "t1"))));
  runHook("record.mjs", { ...bash(cwd, "npm test", "t1", "PostToolUse") });

  const again = runHook("guard.mjs", bash(cwd, "npm test", "t2"));
  assert.ok(denied(again), "second identical run is blocked");
  assert.match(again.json.hookSpecificOutput.permissionDecisionReason, /already passed/);

  // Docs-only change: still the same code state.
  fs.writeFileSync(path.join(cwd, "README.md"), "# demo\nmore\n");
  assert.ok(denied(runHook("guard.mjs", bash(cwd, "npm test", "t3"))), "markdown edits don't count as code");

  // Forced rerun is allowed.
  assert.ok(!denied(runHook("guard.mjs", bash(cwd, "FSK_FORCE=1 npm test", "t4"))));

  // Code change: allowed again.
  fs.writeFileSync(path.join(cwd, "src/app.js"), "export const x = 2;\n");
  assert.ok(!denied(runHook("guard.mjs", bash(cwd, "npm test", "t5"))));
});

test("repeat guard: a failed check on the same code is blocked with a different message", () => {
  const cwd = makeProject();
  runHook("guard.mjs", bash(cwd, "npm run lint", "f1"));
  runHook("record.mjs", { ...bash(cwd, "npm run lint", "f1", "PostToolUseFailure"), error: "Exit code 1" });
  const r = runHook("guard.mjs", bash(cwd, "npm run lint", "f2"));
  assert.ok(denied(r));
  assert.match(r.json.hookSpecificOutput.permissionDecisionReason, /failed/);
});

test("repeat guard: new untracked code file changes the state", () => {
  const cwd = makeProject();
  runHook("guard.mjs", bash(cwd, "npm test", "u1"));
  runHook("record.mjs", bash(cwd, "npm test", "u1", "PostToolUse"));
  fs.writeFileSync(path.join(cwd, "src/new.js"), "export {};\n");
  assert.ok(!denied(runHook("guard.mjs", bash(cwd, "npm test", "u2"))));
});

test("repeat guard: interrupted runs give no verdict", () => {
  const cwd = makeProject();
  runHook("guard.mjs", bash(cwd, "npm test", "i1"));
  runHook("record.mjs", { ...bash(cwd, "npm test", "i1", "PostToolUseFailure"), is_interrupt: true });
  assert.ok(!denied(runHook("guard.mjs", bash(cwd, "npm test", "i2"))));
});

test("hooks do nothing outside an fsk project or when the guard is off", () => {
  const plain = tmpDir();
  assert.equal(runHook("guard.mjs", bash(plain, "npm test", "p1")).out, "");
  const off = makeProject({ config: { verify: { repeat_guard: false, commands: {} } } });
  runHook("guard.mjs", bash(off, "npm test", "o1"));
  runHook("record.mjs", bash(off, "npm test", "o1", "PostToolUse"));
  assert.equal(runHook("guard.mjs", bash(off, "npm test", "o2")).out, "");
});

function specText({ branch = "feat/x", status = "in-progress", retro = "pending", criteria }) {
  return `---\nid: 001-x\nsize: M\nstatus: ${status}\nbranch: ${branch}\nretro: ${retro}\n---\n# X\n\n## Acceptance criteria\n${criteria}\n\n## Risks\n- [ ] AC9: outside the criteria section, must be ignored\n`;
}

test("spec parsing reads frontmatter, boxes and evidence", () => {
  const t = specText({ criteria: "- [x] AC1: a\n  - evidence: evidence/ac1.png · abc · qa\n- [ ] AC2: b\n  - evidence:" });
  assert.equal(parseFrontmatter(t).status, "in-progress");
  const c = parseCriteria(t);
  assert.equal(c[0].id, "AC1");
  assert.equal(c[0].checked, true);
  assert.match(c[0].evidence, /ac1\.png/);
  assert.equal(c[1].checked, false);
});

test("PR gate blocks while the branch's spec lacks evidence, allows when complete", () => {
  const cwd = makeProject();
  sh(cwd, "git", ["checkout", "-q", "-b", "feat/x"]);
  const specPath = path.join(cwd, "specs/001-x/spec.md");
  fs.mkdirSync(path.dirname(specPath), { recursive: true });
  fs.writeFileSync(specPath, specText({ criteria: "- [x] AC1: a\n  - evidence: evidence/ac1.png · abc · qa\n- [ ] AC2: b\n  - evidence:" }));
  const r = runHook("guard.mjs", bash(cwd, "gh pr create --fill", "pr1"));
  assert.ok(denied(r));
  assert.match(r.json.hookSpecificOutput.permissionDecisionReason, /AC2/);

  fs.writeFileSync(specPath, specText({ criteria: "- [x] AC1: a\n  - evidence: evidence/ac1.png · abc · qa\n- [x] AC2: b\n  - evidence: curl output in evidence/ac2.txt · def · backend" }));
  assert.ok(!denied(runHook("guard.mjs", bash(cwd, "gh pr create --fill", "pr2"))));
});

test("PR gate ignores branches without a spec", () => {
  const cwd = makeProject();
  sh(cwd, "git", ["checkout", "-q", "-b", "fix/typo"]);
  assert.ok(!denied(runHook("guard.mjs", bash(cwd, "gh pr create --fill", "pr3"))));
});

test("Stop hook asks for the retro once per finished spec and never loops", () => {
  const cwd = makeProject({ files: { "specs/002-y/spec.md": specText({ status: "done", retro: "pending", criteria: "- [x] AC1: a\n  - evidence: x" }) } });
  const first = runHook("stop.mjs", { hook_event_name: "Stop", cwd, stop_hook_active: false });
  assert.equal(first.json.decision, "block");
  assert.match(first.json.reason, /fsk:retro/);
  assert.equal(runHook("stop.mjs", { hook_event_name: "Stop", cwd, stop_hook_active: true }).out, "");
  assert.equal(runHook("stop.mjs", { hook_event_name: "Stop", cwd, stop_hook_active: false }).out, "", "only once");
});

test("SessionStart reminds about outdated rules and the active spec, silent otherwise", () => {
  const cwd = makeProject({ files: { ".claude/rules/fsk.md": "<!-- fsk:rules v0.0.1 -->\n" } });
  const r = runHook("session-start.mjs", { hook_event_name: "SessionStart", source: "startup", cwd });
  assert.match(r.json.hookSpecificOutput.additionalContext, /\/fsk:setup/);

  const kitRules = fs.readFileSync(path.join(process.cwd(), "plugin/skills/setup/assets/rules/fsk.md"), "utf8");
  const fresh = makeProject({ files: { ".claude/rules/fsk.md": kitRules } });
  assert.equal(runHook("session-start.mjs", { hook_event_name: "SessionStart", source: "startup", cwd: fresh }).out, "");

  sh(fresh, "git", ["checkout", "-q", "-b", "feat/z"]);
  fs.mkdirSync(path.join(fresh, "specs/003-z"), { recursive: true });
  fs.writeFileSync(path.join(fresh, "specs/003-z/spec.md"), specText({ branch: "feat/z", criteria: "- [ ] AC1: a" }));
  const s = runHook("session-start.mjs", { hook_event_name: "SessionStart", source: "resume", cwd: fresh });
  assert.match(s.json.hookSpecificOutput.additionalContext, /specs\/003-z/);
});

test("SessionStart flags the monthly review after 30 days", () => {
  const kitRules = fs.readFileSync(path.join(process.cwd(), "plugin/skills/setup/assets/rules/fsk.md"), "utf8");
  const cwd = makeProject({ files: { ".claude/rules/fsk.md": kitRules } });
  fs.mkdirSync(path.join(cwd, ".fsk/state"), { recursive: true });
  fs.writeFileSync(path.join(cwd, ".fsk/state/last-review"), "2020-01-01");
  const r = runHook("session-start.mjs", { hook_event_name: "SessionStart", source: "startup", cwd });
  assert.match(r.json.hookSpecificOutput.additionalContext, /monthly kit review/);
});
