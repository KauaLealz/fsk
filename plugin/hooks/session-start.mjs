#!/usr/bin/env node
// SessionStart: short reminders only when something needs attention.
import fs from "node:fs";
import path from "node:path";
import { readInput, projectRoot, loadConfig, listSpecs, currentBranch, stateDir, context } from "./lib.mjs";

const DAY = 24 * 3600 * 1000;

function rulesVersion(file) {
  try {
    const m = fs.readFileSync(file, "utf8").split("\n", 1)[0].match(/fsk:rules v([\w.-]+)/);
    return m ? m[1] : null;
  } catch { return null; }
}

function main() {
  const input = readInput();
  if (input.source && !["startup", "resume", "clear"].includes(input.source)) return;
  const root = projectRoot(input);
  if (!loadConfig(root)) return;
  const notes = [];

  const kitRoot = process.env.CLAUDE_PLUGIN_ROOT;
  if (kitRoot) {
    const kit = rulesVersion(path.join(kitRoot, "skills", "setup", "assets", "rules", "fsk.md"));
    const proj = rulesVersion(path.join(root, ".claude", "rules", "fsk.md"));
    if (kit && proj !== kit) {
      notes.push(`fsk: this project's kit rules are ${proj ? "v" + proj : "missing"}, the installed kit has v${kit}. Offer the owner, in one line, to run /fsk:setup to update.`);
    }
  }

  const branch = currentBranch(input.cwd || root);
  const active = listSpecs(root).find((s) => branch && s.front.branch === branch && s.front.status && s.front.status !== "done");
  if (active) notes.push(`fsk: branch ${branch} belongs to specs/${active.dir} (status: ${active.front.status}). To continue it, read that spec and resume the fsk:flow step matching its status.`);

  const stamp = path.join(stateDir(root), "last-review");
  if (!fs.existsSync(stamp)) fs.writeFileSync(stamp, new Date().toISOString().slice(0, 10));
  else {
    const last = Date.parse(fs.readFileSync(stamp, "utf8").trim());
    if (!Number.isNaN(last) && Date.now() - last > 30 * DAY) {
      notes.push("fsk: the monthly kit review is due. Offer it to the owner in one line (fsk:retro skill, monthly review). Don't run it unasked.");
    }
  }

  if (notes.length) context("SessionStart", notes.join("\n"));
}

try { main(); } catch { /* fail open */ }
