#!/usr/bin/env node
// PreToolUse(Bash): blocks a verification command already run on the same code state,
// and blocks `gh pr create` while the branch's spec has criteria without evidence.
import path from "node:path";
import {
  readInput, projectRoot, loadConfig, readState, writeState, codeState, normalizeCommand,
  isForced, isVerification, listSpecs, missingEvidence, currentBranch, deny,
} from "./lib.mjs";

function main() {
  const input = readInput();
  if (input.tool_name !== "Bash") return;
  const root = projectRoot(input);
  const config = loadConfig(root);
  if (!config) return; // not an fsk project
  const command = String((input.tool_input && input.tool_input.command) || "");
  const cwd = input.cwd || root;

  if (/\bgh\s+pr\s+create\b/.test(command)) return prGate(root, cwd);

  if (config.verify && config.verify.repeat_guard === false) return;
  if (!isVerification(command, config)) return;
  const state = codeState(cwd);
  if (!state) return;
  const key = `${path.relative(root, cwd) || "."}::${normalizeCommand(command)}`;
  const db = readState(root, "verify.json", { pending: {}, runs: {} });
  const prev = db.runs[key];

  if (prev && prev.state === state && !isForced(command)) {
    const when = new Date(prev.at).toISOString().replace("T", " ").slice(0, 16);
    const reason = prev.ok
      ? `fsk repeat guard: \`${normalizeCommand(command)}\` already passed at ${when} UTC and no code changed since. Use that result. If something outside the code changed (database, env, external service), rerun with FSK_FORCE=1 in front.`
      : `fsk repeat guard: \`${normalizeCommand(command)}\` failed at ${when} UTC on this exact code. Running it again will fail the same way. Investigate the cause (diagnosing-bugs skill) or change the code first. If something outside the code changed, rerun with FSK_FORCE=1 in front.`;
    db.blocked = (db.blocked || 0) + 1;
    writeState(root, "verify.json", db);
    return deny(reason);
  }

  if (input.tool_use_id) {
    db.pending[input.tool_use_id] = { key, state, at: Date.now() };
    // Drop stale pending entries (tool calls that never reported back).
    for (const [id, p] of Object.entries(db.pending)) if (Date.now() - p.at > 6 * 3600 * 1000) delete db.pending[id];
    writeState(root, "verify.json", db);
  }
}

function prGate(root, cwd) {
  const branch = currentBranch(cwd);
  if (!branch) return;
  const spec = listSpecs(root).find((s) => s.front.branch === branch && s.front.status !== "done");
  if (!spec) return; // Direct or S work: no spec, no gate
  const missing = missingEvidence(spec.criteria);
  if (spec.criteria.length === 0) {
    return deny(`fsk PR gate: specs/${spec.dir}/spec.md has no acceptance criteria. Add them, prove them, then open the PR.`);
  }
  if (missing.length) {
    return deny(
      `fsk PR gate: specs/${spec.dir}/spec.md has criteria without evidence: ${missing.map((c) => c.id).join(", ")}. ` +
        `Prove each one (qa agent or fsk:verify), check its box and fill its "evidence:" line, then open the PR.`,
    );
  }
}

try { main(); } catch { /* fail open */ }
