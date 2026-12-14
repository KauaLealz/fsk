#!/usr/bin/env node
// PostToolUse / PostToolUseFailure (Bash): records whether a guarded verification command passed.
import { readInput, projectRoot, loadConfig, readState, writeState } from "./lib.mjs";

function main() {
  const input = readInput();
  if (input.tool_name !== "Bash" || !input.tool_use_id) return;
  const root = projectRoot(input);
  if (!loadConfig(root)) return;
  const db = readState(root, "verify.json", { pending: {}, runs: {} });
  const pending = db.pending && db.pending[input.tool_use_id];
  if (!pending) return;
  delete db.pending[input.tool_use_id];
  if (input.is_interrupt) return writeState(root, "verify.json", db); // interrupted: no verdict
  const ok = input.hook_event_name !== "PostToolUseFailure";
  db.runs[pending.key] = { state: pending.state, ok, at: Date.now() };
  writeState(root, "verify.json", db);
}

try { main(); } catch { /* fail open */ }
