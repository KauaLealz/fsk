import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { tmpDir, setupScripts } from "./helpers.mjs";
import { loadLock, resolve, installedState, MARKER } from "../plugin/skills/setup/scripts/vendor.mjs";

const lock = loadLock();

test("lock is well formed", () => {
  const names = new Set();
  for (const s of lock.skills) {
    assert.ok(!names.has(s.name), `duplicate ${s.name}`);
    names.add(s.name);
    const src = lock.sources[s.source];
    assert.ok(src, `${s.name}: unknown source`);
    assert.match(src.commit, /^[0-9a-f]{40}$/, `${s.name}: commit must be a full sha`);
    assert.match(src.repo, /^[\w.-]+\/[\w.-]+$/);
    assert.ok(s.path && !s.path.includes(".."), `${s.name}: bad path`);
    assert.ok(s.group && s.use, `${s.name}: group and use required`);
    for (const r of s.requires || []) assert.ok(lock.skills.some((x) => x.name === r), `${s.name}: missing requirement ${r}`);
  }
});

test("resolve expands groups and requirements, reports unknown names", () => {
  const r = resolve(lock, ["pricing", "core", "nope"]);
  const names = r.skills.map((s) => s.name);
  assert.ok(names.includes("emails"), "pricing requires emails");
  assert.ok(names.includes("diagnosing-bugs") && names.includes("break-ui"));
  assert.deepEqual(r.unknown, ["nope"]);
});

test("list and dry run touch nothing", () => {
  const dir = tmpDir();
  const state = installedState(dir, lock);
  assert.ok(state.every((s) => s.state === "not installed"));
  const r = spawnSync(process.execPath, [path.join(setupScripts, "vendor.mjs"), "--project", dir, "--install", "core", "--dry-run"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.ok(out.results.every((x) => x.result === "would-install"));
  assert.ok(!fs.existsSync(path.join(dir, ".claude")));
});

test("never overwrites a skill the owner wrote", () => {
  const dir = tmpDir();
  fs.mkdirSync(path.join(dir, ".claude/skills/break-ui"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".claude/skills/break-ui/SKILL.md"), "mine");
  const state = installedState(dir, lock).find((s) => s.name === "break-ui");
  assert.equal(state.state, "name taken (not fsk)");
});

test("installs a pinned skill from GitHub with license and provenance", { skip: !process.env.FSK_TEST_NETWORK && "set FSK_TEST_NETWORK=1" }, () => {
  const dir = tmpDir();
  const cache = tmpDir("fsk-cache-");
  const run = () => spawnSync(process.execPath, [path.join(setupScripts, "vendor.mjs"), "--project", dir, "--install", "break-ui,diagnosing-bugs", "--cache", cache], { encoding: "utf8", timeout: 240000 });
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const name of ["break-ui", "diagnosing-bugs"]) {
    const d = path.join(dir, ".claude/skills", name);
    assert.ok(fs.existsSync(path.join(d, "SKILL.md")), name);
    assert.ok(fs.existsSync(path.join(d, "LICENSE")), `${name} license`);
    assert.equal(JSON.parse(fs.readFileSync(path.join(d, MARKER), "utf8")).installedBy, "fsk");
  }
  const again = JSON.parse(run().stdout);
  assert.ok(again.results.every((x) => x.result === "unchanged"));
});
