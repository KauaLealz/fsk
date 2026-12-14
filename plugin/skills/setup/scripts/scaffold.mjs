#!/usr/bin/env node
// fsk scaffold: report (--status) or create/refresh (--apply) the kit's files in a project.
// Never overwrites files the owner owns. Only .claude/rules/fsk.md is always refreshed.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const assets = path.resolve(here, "..", "assets");

export function parseArgs(argv) {
  const args = { project: process.cwd(), mode: "status", dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--project") args.project = path.resolve(argv[++i]);
    else if (a === "--status") args.mode = "status";
    else if (a === "--apply") args.mode = "apply";
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "--help" || a === "-h") args.mode = "help";
  }
  return args;
}

const readJson = (p, fallback) => {
  try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return fallback; }
};
const exists = (p) => fs.existsSync(p);

export function rulesVersion(file) {
  try {
    const first = fs.readFileSync(file, "utf8").split("\n", 1)[0];
    const m = first.match(/fsk:rules v([\w.-]+)/);
    return m ? m[1] : null;
  } catch { return null; }
}

function git(project, args) {
  try {
    return execFileSync("git", ["-C", project, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch { return null; }
}

export function defaultBranch(project) {
  const ref = git(project, ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"]);
  if (ref) return ref.replace(/^origin\//, "");
  const local = git(project, ["branch", "--list", "main", "master"]);
  if (local && /\bmain\b/.test(local)) return "main";
  if (local && /\bmaster\b/.test(local)) return "master";
  return "main";
}

// --- detection -------------------------------------------------------------

const DEP_STACK = [
  ["next", "nextjs"], ["react", "react"], ["vue", "vue"], ["nuxt", "nuxt"], ["svelte", "svelte"],
  ["@sveltejs/kit", "sveltekit"], ["astro", "astro"], ["@remix-run/node", "remix"], ["express", "express"],
  ["fastify", "fastify"], ["hono", "hono"], ["@nestjs/core", "nestjs"], ["prisma", "prisma"], ["@prisma/client", "prisma"],
  ["drizzle-orm", "drizzle"], ["pg", "postgres"], ["postgres", "postgres"], ["@neondatabase/serverless", "postgres"],
  ["@supabase/supabase-js", "supabase"], ["stripe", "stripe"], ["tailwindcss", "tailwind"], ["@playwright/test", "playwright"],
  ["vitest", "vitest"], ["jest", "jest"], ["typescript", "typescript"], ["posthog-js", "posthog"], ["@sentry/nextjs", "sentry"],
  ["@sentry/node", "sentry"], ["asaas", "asaas"],
];

export function detect(project) {
  const pkg = readJson(path.join(project, "package.json"), null);
  const stack = new Set();
  const scripts = {};
  if (pkg) {
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    for (const [dep, tag] of DEP_STACK) if (deps[dep]) stack.add(tag);
    Object.assign(scripts, pkg.scripts || {});
  }
  if (exists(path.join(project, "supabase"))) { stack.add("supabase"); stack.add("postgres"); }
  if (stack.has("prisma")) {
    const schema = path.join(project, "prisma", "schema.prisma");
    if (exists(schema) && /provider\s*=\s*"postgresql"/.test(fs.readFileSync(schema, "utf8"))) stack.add("postgres");
  }
  if (exists(path.join(project, "pyproject.toml")) || exists(path.join(project, "requirements.txt"))) stack.add("python");
  if (exists(path.join(project, "go.mod"))) stack.add("go");
  if (exists(path.join(project, "Gemfile"))) stack.add("ruby");
  if (exists(path.join(project, "composer.json"))) stack.add("php");
  if (exists(path.join(project, "vercel.json"))) stack.add("vercel");
  if (exists(path.join(project, "railway.json")) || exists(path.join(project, "railway.toml"))) stack.add("railway");
  if (exists(path.join(project, "render.yaml"))) stack.add("render");
  if (exists(path.join(project, "Dockerfile"))) stack.add("docker");

  const pm = exists(path.join(project, "pnpm-lock.yaml")) ? "pnpm"
    : exists(path.join(project, "yarn.lock")) ? "yarn"
    : (exists(path.join(project, "bun.lockb")) || exists(path.join(project, "bun.lock"))) ? "bun" : "npm";
  const run = (s) => (pm === "npm" ? `npm run ${s}` : `${pm} ${s}`);
  const pick = (...names) => names.find((n) => scripts[n]);
  const commands = {};
  const tc = pick("typecheck", "type-check", "check-types", "tsc");
  if (tc) commands.typecheck = run(tc);
  const lint = pick("lint");
  if (lint) commands.lint = run(lint);
  const test = pick("test");
  if (test) commands.test_full = pm === "npm" ? "npm test" : `${pm} test`;
  const dev = pick("dev", "start:dev", "start");
  const devCommand = dev ? run(dev) : "";

  let baseUrl = "";
  if (stack.has("nextjs") || stack.has("remix") || stack.has("nuxt")) baseUrl = "http://localhost:3000";
  else if (stack.has("sveltekit") || stack.has("vue") || stack.has("svelte")) baseUrl = "http://localhost:5173";
  else if (stack.has("astro")) baseUrl = "http://localhost:4321";

  return { stack: [...stack].sort(), scripts, packageManager: pm, commands, devCommand, baseUrl };
}

function countSourceFiles(project) {
  const skip = new Set(["node_modules", ".git", ".next", "dist", "build", ".fsk", ".claude", "coverage", "vendor"]);
  let n = 0;
  const walk = (dir, depth) => {
    if (depth > 4 || n > 50) return;
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (skip.has(e.name) || e.name.startsWith(".")) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (/\.(m?[jt]sx?|py|go|rb|php|vue|svelte|astro|rs|java|kt|cs)$/.test(e.name)) n++;
    }
  };
  walk(project, 0);
  return n;
}

function which(cmd) {
  try {
    execFileSync(process.platform === "win32" ? "where" : "which", [cmd], { stdio: "ignore" });
    return true;
  } catch { return false; }
}

function hasPlugin(id) {
  try {
    const home = process.env.CLAUDE_CONFIG_DIR || path.join(process.env.HOME || process.env.USERPROFILE || "", ".claude");
    const settings = JSON.parse(fs.readFileSync(path.join(home, "settings.json"), "utf8"));
    return Boolean(settings.enabledPlugins && settings.enabledPlugins[id]);
  } catch { return false; }
}

const TEMPLATES = [
  ["CLAUDE.md", "CLAUDE.md"],
  ["PRODUCT.md", "PRODUCT.md"],
  ["DESIGN.md", "DESIGN.md"],
  ["GLOSSARY.md", "GLOSSARY.md"],
  ["docs/debt.md", "debt.md"],
  [".fsk/log.md", "log.md"],
];

export function status(project) {
  const det = detect(project);
  const kitRules = rulesVersion(path.join(assets, "rules", "fsk.md"));
  const projRules = rulesVersion(path.join(project, ".claude", "rules", "fsk.md"));
  const missing = TEMPLATES.filter(([dst]) => !exists(path.join(project, dst))).map(([dst]) => dst);
  if (!exists(path.join(project, ".fsk", "config.json"))) missing.push(".fsk/config.json");
  const sourceFiles = countSourceFiles(project);
  const commits = git(project, ["rev-list", "--count", "HEAD"]);
  return {
    project,
    hasConfig: exists(path.join(project, ".fsk", "config.json")),
    kind: sourceFiles > 5 || Number(commits) > 5 ? "existing" : "new",
    gitRepo: git(project, ["rev-parse", "--is-inside-work-tree"]) === "true",
    defaultBranch: defaultBranch(project),
    sourceFiles,
    stack: det.stack,
    packageManager: det.packageManager,
    detectedCommands: det.commands,
    detectedDevCommand: det.devCommand,
    detectedBaseUrl: det.baseUrl,
    scripts: det.scripts,
    rules: { kit: kitRules, project: projRules, outdated: projRules !== kitRules },
    missing,
    tools: { playwrightCli: which("playwright-cli"), gh: which("gh"), securityGuidance: hasPlugin("security-guidance@claude-plugins-official") },
  };
}

// --- apply -----------------------------------------------------------------

export function deepMerge(defaults, current) {
  if (Array.isArray(defaults) || typeof defaults !== "object" || defaults === null) {
    return current === undefined ? defaults : current;
  }
  const out = { ...(current && typeof current === "object" ? current : {}) };
  for (const [k, v] of Object.entries(defaults)) out[k] = deepMerge(v, out[k]);
  return out;
}

const shq = (s) => s.trim();

export function permissionsFor(config, branch) {
  const allow = [], ask = [], deny = [];
  const a = config.approvals || {};
  const v = config.verify || {};
  for (const cmd of Object.values(v.commands || {})) {
    if (cmd && cmd.trim()) { allow.push(`Bash(${shq(cmd)})`, `Bash(${shq(cmd)} *)`); }
  }
  if (v.dev_command && v.dev_command.trim()) allow.push(`Bash(${shq(v.dev_command)})`);
  allow.push("Bash(playwright-cli *)");
  if (a.open_pr !== "free") ask.push("Bash(gh pr create *)");
  if (a.push === "ask") ask.push("Bash(git push *)");
  else { ask.push(`Bash(git push * ${branch})`, `Bash(git push * HEAD:${branch})`); }
  if (a.merge === "owner") deny.push("Bash(gh pr merge *)");
  else ask.push("Bash(gh pr merge *)");
  if (a.deploy_production !== "free") for (const p of a.deploy_patterns || []) if (p && p.trim()) ask.push(`Bash(${shq(p)})`);
  const uniq = (xs) => [...new Set(xs)];
  return { allow: uniq(allow), ask: uniq(ask), deny: uniq(deny) };
}

export function syncSettings(settings, managedPrev, managedNext, config) {
  const s = JSON.parse(JSON.stringify(settings || {}));
  s.permissions = s.permissions || {};
  for (const key of ["allow", "ask", "deny"]) {
    const prev = new Set((managedPrev && managedPrev[key]) || []);
    const kept = (s.permissions[key] || []).filter((r) => !prev.has(r));
    const next = managedNext[key] || [];
    const merged = [...kept, ...next.filter((r) => !kept.includes(r))];
    if (merged.length) s.permissions[key] = merged; else delete s.permissions[key];
  }
  const gh = config.kit && config.kit.github;
  if (gh && /^[\w.-]+\/[\w.-]+$/.test(gh)) {
    s.extraKnownMarketplaces = s.extraKnownMarketplaces || {};
    s.extraKnownMarketplaces.fsk = { source: { source: "github", repo: gh } };
    s.enabledPlugins = s.enabledPlugins || {};
    s.enabledPlugins["fsk@fsk"] = true;
  }
  return s;
}

export function apply(project, { dryRun = false } = {}) {
  const actions = [];
  const write = (rel, content, why) => {
    actions.push({ file: rel, action: why });
    if (dryRun) return;
    const p = path.join(project, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  };

  // Kit rules: always refreshed.
  const rulesSrc = fs.readFileSync(path.join(assets, "rules", "fsk.md"), "utf8");
  const rulesDst = path.join(project, ".claude", "rules", "fsk.md");
  const before = exists(rulesDst) ? fs.readFileSync(rulesDst, "utf8") : null;
  if (before !== rulesSrc) write(".claude/rules/fsk.md", rulesSrc, before === null ? "created" : "updated");

  // Owner files: only when missing.
  const det = detect(project);
  const name = path.basename(project);
  for (const [dst, src] of TEMPLATES) {
    if (exists(path.join(project, dst))) continue;
    let content = fs.readFileSync(path.join(assets, src), "utf8");
    content = content.replace(/\{\{PROJECT_NAME\}\}/g, name);
    write(dst, content, "created");
  }
  if (!exists(path.join(project, "docs", "adr"))) write("docs/adr/.gitkeep", "", "created");

  // Config: merge defaults without touching owner values; fill detected values only when empty.
  const cfgPath = path.join(project, ".fsk", "config.json");
  const defaults = readJson(path.join(assets, "config.json"), {});
  const current = readJson(cfgPath, null);
  const cfg = deepMerge(defaults, current || {});
  cfg.kit_version = defaults.kit_version;
  if (!cfg.project.name) cfg.project.name = name;
  for (const [k, v] of Object.entries(det.commands)) if (!cfg.verify.commands[k]) cfg.verify.commands[k] = v;
  if (!cfg.verify.dev_command && det.devCommand) cfg.verify.dev_command = det.devCommand;
  if (!cfg.verify.base_url_local && det.baseUrl) cfg.verify.base_url_local = det.baseUrl;
  if (!cfg.stack || cfg.stack.length === 0) cfg.stack = det.stack;
  const cfgText = JSON.stringify(cfg, null, 2) + "\n";
  if (!current || JSON.stringify(current, null, 2) + "\n" !== cfgText) write(".fsk/config.json", cfgText, current ? "merged" : "created");

  if (cfg.backlog.type === "markdown" && cfg.backlog.ref && !exists(path.join(project, cfg.backlog.ref))) {
    write(cfg.backlog.ref, fs.readFileSync(path.join(assets, "backlog.md"), "utf8"), "created");
  }

  // .gitignore
  const giPath = path.join(project, ".gitignore");
  const gi = exists(giPath) ? fs.readFileSync(giPath, "utf8") : "";
  if (!/^\.fsk\/state\/?$/m.test(gi)) {
    write(".gitignore", (gi && !gi.endsWith("\n") ? gi + "\n" : gi) + "\n# fsk kit runtime state\n.fsk/state/\n", gi ? "updated" : "created");
  }

  // Permissions in .claude/settings.json
  const branch = defaultBranch(project);
  const managedPath = path.join(project, ".fsk", "managed-permissions.json");
  const managedPrev = readJson(managedPath, { allow: [], ask: [], deny: [] });
  const managedNext = permissionsFor(cfg, branch);
  const settingsPath = path.join(project, ".claude", "settings.json");
  const settingsRaw = exists(settingsPath) ? fs.readFileSync(settingsPath, "utf8") : null;
  let settings = {};
  if (settingsRaw !== null) {
    try { settings = JSON.parse(settingsRaw); }
    catch { throw new Error(".claude/settings.json is not valid JSON; fix it and run again"); }
  }
  const nextSettings = syncSettings(settings, managedPrev, managedNext, cfg);
  const nextText = JSON.stringify(nextSettings, null, 2) + "\n";
  if (settingsRaw !== nextText) write(".claude/settings.json", nextText, settingsRaw === null ? "created" : "updated");
  const managedText = JSON.stringify(managedNext, null, 2) + "\n";
  if (!exists(managedPath) || fs.readFileSync(managedPath, "utf8") !== managedText) {
    write(".fsk/managed-permissions.json", managedText, "updated");
  }

  return { project, dryRun, actions, permissions: managedNext };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.mode === "help") {
    console.log("usage: scaffold.mjs [--status|--apply] [--project <dir>] [--dry-run]");
    return;
  }
  if (!exists(args.project)) { console.error(`project not found: ${args.project}`); process.exit(1); }
  const out = args.mode === "apply" ? apply(args.project, { dryRun: args.dryRun }) : status(args.project);
  console.log(JSON.stringify(out, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error(`fsk scaffold: ${e.message}`); process.exit(1); }
}
