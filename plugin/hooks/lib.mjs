// Shared helpers for fsk hooks. Every hook fails open: any error means "do nothing".
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

export function readInput() {
  try {
    const raw = fs.readFileSync(0, "utf8");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function projectRoot(input) {
  return process.env.CLAUDE_PROJECT_DIR || (input && input.cwd) || process.cwd();
}

export function loadConfig(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, ".fsk", "config.json"), "utf8"));
  } catch {
    return null;
  }
}

export function stateDir(root) {
  const dir = path.join(root, ".fsk", "state");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function readState(root, name, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, ".fsk", "state", name), "utf8"));
  } catch {
    return fallback;
  }
}

export function writeState(root, name, data) {
  const file = path.join(stateDir(root), name);
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

export function git(cwd, args) {
  try {
    return execFileSync("git", ["-C", cwd, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 256 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

// Paths that never count as "code" for the repeat guard.
export const NON_CODE = [":(exclude,glob)**/*.md", ":(exclude)specs", ":(exclude)business", ":(exclude)docs", ":(exclude).fsk"];

// A fingerprint of the code: HEAD + tracked changes + untracked files (name, size, mtime).
// Returns null outside a git repo, so callers skip the guard.
export function codeState(cwd) {
  const head = git(cwd, ["rev-parse", "HEAD"]);
  if (head === null) return null;
  const diff = git(cwd, ["diff", "HEAD", "--binary", "--", ".", ...NON_CODE]) ?? "";
  const untracked = (git(cwd, ["ls-files", "--others", "--exclude-standard", "--", ".", ...NON_CODE]) ?? "")
    .split("\n")
    .filter(Boolean)
    .sort()
    .map((f) => {
      try {
        const st = fs.statSync(path.join(cwd, f));
        return `${f}:${st.size}:${Math.floor(st.mtimeMs)}`;
      } catch {
        return f;
      }
    })
    .join("\n");
  return crypto.createHash("sha1").update(head).update("\0").update(diff).update("\0").update(untracked).digest("hex");
}

const DEFAULT_VERIFY = [
  /\b(npm|pnpm|yarn|bun)\s+(run\s+)?(test|tests|lint|typecheck|type-check|check-types|check|tsc)(\b|:)/,
  /\b(npx|pnpm\s+exec|bunx|yarn\s+dlx)\s+(tsc|vitest|jest|eslint|biome|playwright\s+test|mocha)\b/,
  /(^|[\s;&|(])(vitest|jest|tsc|eslint|biome\s+(check|lint)|pytest|ruff\s+check|mypy|rspec|phpunit|mocha)(\s|$)/,
  /\b(go\s+(test|vet)|cargo\s+(test|clippy|check)|dotnet\s+test|mvn\s+test|gradle\w*\s+test)\b/,
];
const WATCH = /(--watch\b|\s-w(\s|$)|--ui\b|\bdev\b|\bserve\b|--serve\b)/;

export function normalizeCommand(cmd) {
  return String(cmd || "")
    .replace(/\bFSK_FORCE=1\s+/g, "")
    .replace(/^\s*timeout\s+\S+\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isForced(cmd) {
  return /\bFSK_FORCE=1\b/.test(String(cmd || ""));
}

export function isVerification(cmd, config) {
  const c = normalizeCommand(cmd);
  if (!c || WATCH.test(c)) return false;
  const v = (config && config.verify) || {};
  for (const known of Object.values(v.commands || {})) {
    if (known && known.trim() && c.includes(known.trim())) return true;
  }
  for (const p of v.patterns || []) {
    try {
      if (new RegExp(p).test(c)) return true;
    } catch {
      /* ignore bad pattern */
    }
  }
  return DEFAULT_VERIFY.some((re) => re.test(c));
}

// --- specs ------------------------------------------------------------------

export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const out = {};
  if (!m) return out;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].trim();
  }
  return out;
}

// Reads "- [ ] ACn:" lines and their "evidence:" lines from the "Acceptance criteria" section
// (or the whole file when there is no such heading).
export function parseCriteria(text) {
  let lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => /^##\s+Acceptance criteria\b/i.test(l));
  if (start >= 0) {
    const rest = lines.slice(start + 1);
    const end = rest.findIndex((l) => /^##\s/.test(l));
    lines = end >= 0 ? rest.slice(0, end) : rest;
  }
  const out = [];
  let current = null;
  for (const line of lines) {
    const ac = line.match(/^\s*-\s*\[( |x|X)\]\s*(AC\d+)\b/);
    if (ac) {
      current = { id: ac[2], checked: ac[1] !== " ", evidence: "" };
      out.push(current);
      continue;
    }
    if (!current) continue;
    if (/^#{1,6}\s/.test(line)) {
      current = null;
      continue;
    }
    const ev = line.match(/^\s*-\s*evidence:\s*(.*)$/i);
    if (ev) current.evidence = ev[1].trim();
  }
  return out;
}

export function listSpecs(root) {
  const dir = path.join(root, "specs");
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const specs = [];
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const file = path.join(dir, e.name, "spec.md");
    try {
      const text = fs.readFileSync(file, "utf8");
      specs.push({ dir: e.name, file, front: parseFrontmatter(text), criteria: parseCriteria(text) });
    } catch {
      /* no spec.md */
    }
  }
  return specs;
}

export function missingEvidence(criteria) {
  return criteria.filter((c) => !c.checked || !c.evidence || /^\.{3}$/.test(c.evidence));
}

export function currentBranch(cwd) {
  const b = git(cwd, ["branch", "--show-current"]);
  return b ? b.trim() : "";
}

// --- output -----------------------------------------------------------------

export function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
    }),
  );
}

export function context(event, text) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } }));
}
