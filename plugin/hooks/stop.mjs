#!/usr/bin/env node
// Stop: when a spec is done but its retro is pending, ask Claude to run the retro once.
import { readInput, projectRoot, loadConfig, readState, writeState, listSpecs } from "./lib.mjs";

function main() {
  const input = readInput();
  if (input.stop_hook_active) return; // never loop
  const root = projectRoot(input);
  if (!loadConfig(root)) return;
  const nudged = readState(root, "retro-nudged.json", []);
  const spec = listSpecs(root).find(
    (s) => s.front.status === "done" && (s.front.retro || "pending") === "pending" && !nudged.includes(s.dir),
  );
  if (!spec) return;
  nudged.push(spec.dir);
  writeState(root, "retro-nudged.json", nudged);
  process.stdout.write(JSON.stringify({
    decision: "block",
    reason: `specs/${spec.dir} is done but its retro is pending. Run the fsk:retro skill now (keep it short), set retro: done in the spec, then finish your reply.`,
  }));
}

try { main(); } catch { /* fail open */ }
