#!/usr/bin/env node
// fsk vendor: install third-party skills pinned in vendor.lock.json into <project>/.claude/skills/<name>.
// Only the listed folder is copied (symlinks resolved), with the upstream license and a provenance file.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const LOCK_PATH = path.join(here, "vendor.lock.json");
export const MARKER = ".fsk-vendor.json";

export function loadLock(p = LOCK_PATH) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

export function parseArgs(argv) {
  const args = { project: process.cwd(), list: false, install: [], dryRun: false, force: false, cache: path.join(os.tmpdir(), "fsk-vendor-cache") };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--project") args.project = path.resolve(argv[++i]);
    else if (a === "--list") args.list = true;
    else if (a === "--install") args.install.push(...String(argv[++i] || "").split(",").map((x) => x.trim()).filter(Boolean));
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "--force") args.force = true;
    else if (a === "--cache") args.cache = path.resolve(argv[++i]);
  }
  if (!args.list && args.install.length === 0) args.list = true;
  return args;
}

// Expand names and group names into skill entries, adding required skills.
export function resolve(lock, wanted) {
  const byName = new Map(lock.skills.map((s) => [s.name, s]));
  const groups = new Set(lock.skills.map((s) => s.group));
  const out = new Map();
  const unknown = [];
  const add = (s) => {
    if (out.has(s.name)) return;
    out.set(s.name, s);
    for (const r of s.requires || []) if (byName.has(r)) add(byName.get(r));
  };
  for (const w of wanted) {
    if (byName.has(w)) add(byName.get(w));
    else if (groups.has(w)) lock.skills.filter((s) => s.group === w).forEach(add);
    else unknown.push(w);
  }
  return { skills: [...out.values()], unknown };
}

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

export function fetchSource(src, cacheDir) {
  const dir = path.join(cacheDir, `${src.repo.replace("/", "__")}@${src.commit}`);
  if (fs.existsSync(path.join(dir, ".fsk-complete"))) return dir;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  git(["init", "-q"], dir);
  git(["remote", "add", "origin", `https://github.com/${src.repo}.git`], dir);
  git(["fetch", "-q", "--depth", "1", "origin", src.commit], dir);
  git(["checkout", "-q", "FETCH_HEAD"], dir);
  const head = git(["rev-parse", "HEAD"], dir);
  if (head !== src.commit) throw new Error(`${src.repo}: expected ${src.commit}, got ${head}`);
  fs.writeFileSync(path.join(dir, ".fsk-complete"), "");
  return dir;
}

export function installOne(skill, src, sourceDir, project, { dryRun = false, force = false } = {}) {
  const dest = path.join(project, ".claude", "skills", skill.name);
  const markerPath = path.join(dest, MARKER);
  if (fs.existsSync(dest)) {
    const marker = fs.existsSync(markerPath) ? JSON.parse(fs.readFileSync(markerPath, "utf8")) : null;
    if (!marker) return { name: skill.name, result: "skipped", reason: "a skill with this name already exists and was not installed by fsk" };
    if (marker.commit === src.commit && !force) return { name: skill.name, result: "unchanged" };
  }
  const from = path.join(sourceDir, skill.path);
  if (!fs.existsSync(path.join(from, "SKILL.md"))) throw new Error(`${skill.name}: SKILL.md not found at ${src.repo}/${skill.path}`);
  if (dryRun) return { name: skill.name, result: "would-install", from: `${src.repo}/${skill.path}@${src.commit.slice(0, 7)}` };
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(from, dest, { recursive: true, dereference: true });
  const lic = ["LICENSE", "LICENSE.md", "LICENSE.txt"].map((f) => path.join(sourceDir, f)).find((f) => fs.existsSync(f));
  if (lic && !fs.existsSync(path.join(dest, "LICENSE"))) fs.copyFileSync(lic, path.join(dest, "LICENSE"));
  fs.writeFileSync(markerPath, JSON.stringify({
    name: skill.name, repo: src.repo, commit: src.commit, path: skill.path, license: src.license,
    installedBy: "fsk", note: "Pinned copy. Update by changing the commit in the fsk vendor lock and running vendor.mjs again.",
  }, null, 2) + "\n");
  return { name: skill.name, result: "installed", from: `${src.repo}/${skill.path}@${src.commit.slice(0, 7)}` };
}

export function installedState(project, lock) {
  return lock.skills.map((s) => {
    const marker = path.join(project, ".claude", "skills", s.name, MARKER);
    let state = "not installed";
    if (fs.existsSync(marker)) {
      const m = JSON.parse(fs.readFileSync(marker, "utf8"));
      state = m.commit === lock.sources[s.source].commit ? "installed" : "outdated";
    } else if (fs.existsSync(path.join(project, ".claude", "skills", s.name))) state = "name taken (not fsk)";
    return { name: s.name, group: s.group, state, use: s.use };
  });
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const lock = loadLock();
  if (args.list) {
    console.log(JSON.stringify({ skills: installedState(args.project, lock), installers: lock.installers }, null, 2));
    return;
  }
  const { skills, unknown } = resolve(lock, args.install);
  if (unknown.length) { console.error(`unknown skill or group: ${unknown.join(", ")}`); process.exit(1); }
  const results = [];
  const fetched = new Map();
  for (const skill of skills) {
    const src = lock.sources[skill.source];
    try {
      let dir = null;
      const dest = path.join(args.project, ".claude", "skills", skill.name, MARKER);
      const upToDate = fs.existsSync(dest) && JSON.parse(fs.readFileSync(dest, "utf8")).commit === src.commit && !args.force;
      if (!upToDate && !args.dryRun) {
        if (!fetched.has(skill.source)) fetched.set(skill.source, fetchSource(src, args.cache));
        dir = fetched.get(skill.source);
      }
      if (upToDate) results.push({ name: skill.name, result: "unchanged" });
      else if (args.dryRun) results.push({ name: skill.name, result: "would-install", from: `${src.repo}/${skill.path}@${src.commit.slice(0, 7)}` });
      else results.push(installOne(skill, src, dir, args.project, { force: args.force }));
    } catch (e) {
      results.push({ name: skill.name, result: "failed", reason: e.message.split("\n")[0] });
    }
  }
  console.log(JSON.stringify({ project: args.project, results }, null, 2));
  if (results.some((r) => r.result === "failed")) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
