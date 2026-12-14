#!/usr/bin/env node
// fsk installer: registers this repo as a Claude Code plugin marketplace and installs the fsk plugin.
//
//   node install.mjs                       install from this local clone (edits here apply immediately)
//   node install.mjs --github owner/repo   install from GitHub instead (updates with `claude plugin update`)
//   node install.mjs --yes                 accept the recommended extras without asking
//   node install.mjs --no-extras           plugin only
//   node install.mjs --dry-run             print the commands, run nothing
//   node install.mjs --uninstall           remove the plugin and the marketplace
import { spawnSync } from "node:child_process";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const isWin = process.platform === "win32";

const args = { github: null, yes: false, extras: true, dryRun: false, uninstall: false };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--github") args.github = argv[++i];
  else if (a === "--yes" || a === "-y") args.yes = true;
  else if (a === "--no-extras") args.extras = false;
  else if (a === "--dry-run") args.dryRun = true;
  else if (a === "--uninstall") args.uninstall = true;
  else if (a === "--help" || a === "-h") {
    console.log(fs_help());
    process.exit(0);
  } else {
    console.error(`unknown option: ${a}`);
    process.exit(1);
  }
}

function fs_help() {
  return [
    "usage: node install.mjs [--github owner/repo] [--yes] [--no-extras] [--dry-run] [--uninstall]",
    "",
    "Registers the fsk marketplace and installs the fsk plugin for your user.",
    "Then open Claude Code in a project and run /fsk:setup.",
  ].join("\n");
}

const say = (msg = "") => console.log(msg);

function run(cmd, cmdArgs, { allowFail = false, quiet = false } = {}) {
  const shown = [cmd, ...cmdArgs].map((x) => (/\s/.test(x) ? JSON.stringify(x) : x)).join(" ");
  say(`  $ ${shown}`);
  if (args.dryRun) return { ok: true, out: "" };
  const r = spawnSync(cmd, cmdArgs, { encoding: "utf8", shell: isWin, stdio: quiet ? "pipe" : ["inherit", "pipe", "pipe"] });
  const out = `${r.stdout || ""}${r.stderr || ""}`.trim();
  if (out && !quiet) say(out.split("\n").map((l) => `    ${l}`).join("\n"));
  const ok = r.status === 0;
  if (!ok && !allowFail) {
    say(`\n✗ Failed: ${shown}`);
    process.exit(1);
  }
  return { ok, out };
}

function have(cmd) {
  const r = spawnSync(cmd, ["--version"], { encoding: "utf8", shell: isWin, stdio: "pipe" });
  return r.status === 0 ? (r.stdout || "").trim() : null;
}

async function ask(question) {
  if (args.yes) return true;
  if (!process.stdin.isTTY) return false;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(`${question} [y/N] `)).trim().toLowerCase();
  rl.close();
  return answer === "y" || answer === "yes";
}

async function main() {
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 18) {
    say(`✗ Node.js 18 or newer is required (found ${process.versions.node}).`);
    process.exit(1);
  }
  const claude = have("claude");
  if (!claude && !args.dryRun) {
    say("✗ The `claude` command was not found. Install Claude Code first: https://code.claude.com/docs");
    process.exit(1);
  }
  say(`fsk installer · Claude Code ${claude || "(dry run)"}`);

  if (args.uninstall) {
    say("\nRemoving fsk");
    run("claude", ["plugin", "uninstall", "fsk@fsk", "--scope", "user"], { allowFail: true });
    run("claude", ["plugin", "marketplace", "remove", "fsk"], { allowFail: true });
    say("\nDone. Project files (.fsk/, .claude/rules/fsk.md, specs/) were left untouched.");
    return;
  }

  if (args.github && !/^[\w.-]+\/[\w.-]+$/.test(args.github)) {
    say("✗ --github expects owner/repo");
    process.exit(1);
  }
  const source = args.github || root;

  say("\n1. Register the fsk marketplace");
  run("claude", ["plugin", "marketplace", "add", source, "--scope", "user"]);

  say("\n2. Install the fsk plugin");
  run("claude", ["plugin", "install", "fsk@fsk", "--scope", "user"]);

  say("\n3. Validate");
  const v = run("claude", ["plugin", "validate", path.join(root, "plugin")], { allowFail: true });
  if (!v.ok) say("  ! Validation reported problems (see above). The plugin may still load; check `claude plugin list`.");

  if (args.extras) {
    say("\n4. Recommended extras");
    if (await ask("Install the official security-guidance plugin (reviews Claude's own edits for vulnerabilities)?")) {
      run("claude", ["plugin", "install", "security-guidance@claude-plugins-official", "--scope", "user"], { allowFail: true });
    } else say("  skipped security-guidance");
    if (have("playwright-cli")) say("  playwright-cli already installed");
    else if (await ask("Install playwright-cli globally with npm (browser checks for fsk:verify)?")) {
      run("npm", ["install", "-g", "@playwright/cli@latest"], { allowFail: true });
    } else say("  skipped playwright-cli (install later: npm install -g @playwright/cli@latest)");
  }

  say("\n✓ fsk is installed for your user.");
  say("\nNext:");
  say("  1. Open Claude Code in a project (new or existing).");
  say("  2. Run /fsk:setup");
  say("  3. Start a new session after setup so the project rules load.");
  if (!args.github) {
    say("\nInstalled from this folder: keep it where it is. Edits here apply to every project on the next session.");
    say("Publish it to GitHub later and set kit.github in each project's .fsk/config.json to use it in cloud sessions.");
  } else {
    say(`\nUpdate later with: claude plugin marketplace update fsk && claude plugin update fsk@fsk`);
  }
}

main();
