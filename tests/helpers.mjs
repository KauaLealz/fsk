import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const pluginRoot = path.join(repoRoot, "plugin");
export const hooksDir = path.join(pluginRoot, "hooks");
export const setupScripts = path.join(pluginRoot, "skills", "setup", "scripts");

export function tmpDir(prefix = "fsk-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

export function sh(cwd, cmd, args) {
  return execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

// A git repo with one commit and an fsk config.
export function makeProject({ config = {}, files = {} } = {}) {
  const dir = tmpDir();
  sh(dir, "git", ["init", "-q", "-b", "main"]);
  sh(dir, "git", ["config", "user.email", "t@example.com"]);
  sh(dir, "git", ["config", "user.name", "t"]);
  const all = {
    "src/app.js": "export const x = 1;\n",
    "README.md": "# demo\n",
    ".gitignore": ".fsk/state/\n",
    ".fsk/config.json": JSON.stringify({ version: 1, verify: { repeat_guard: true, commands: {} }, ...config }, null, 2),
    ...files,
  };
  for (const [rel, content] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), content);
  }
  sh(dir, "git", ["add", "-A"]);
  sh(dir, "git", ["commit", "-q", "-m", "init"]);
  return dir;
}

export function runHook(script, input, { env = {} } = {}) {
  const r = spawnSync(process.execPath, [path.join(hooksDir, script)], {
    input: JSON.stringify(input),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: input.cwd, CLAUDE_PLUGIN_ROOT: pluginRoot, ...env },
  });
  const out = (r.stdout || "").trim();
  return { status: r.status, out, json: out ? JSON.parse(out) : null, stderr: r.stderr };
}

export function bash(cwd, command, id, event = "PreToolUse") {
  return { hook_event_name: event, tool_name: "Bash", tool_input: { command }, tool_use_id: id, cwd };
}
