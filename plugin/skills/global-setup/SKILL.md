---
name: global-setup
description: Prepares this machine for fsk, once and after every kit update - installs the always-on global rules (fsk core, Karpathy, Ponytail, I-Have-ADHD), the owner profile (only when missing), the global humanizer skill, checks the CLI tools agents use (Node, git, gh, playwright-cli, Context7) and personal safety permissions, then hands over to project-setup when run inside a repository that is not set up. Run it when the owner asks to set up fsk, or when project-setup finds the machine missing or outdated.
argument-hint: "[check]"
effort: medium
---

# Global setup

**Scope: this machine** (`~/.claude` and globally installed tools). Anything about one repository
belongs to `project-setup`; this skill hands over to it and never writes inside a project.

**Mission:** every session and every subagent on this machine starts with the same rules, the owner's
learned profile and the tools the agents rely on. One "ok" for the whole batch. Idempotent: a second run
changes nothing unless the kit was updated.

Sources: `${CLAUDE_PLUGIN_ROOT}/skills/global-setup/assets/`.

## Protocol
1. **Compare and copy with the script, never by hand.** `node ${CLAUDE_PLUGIN_ROOT}/skills/global-setup/scripts/install.mjs check`
   compares every kit asset with its installed copy by SHA-256 (not by version markers) and lists
   `missing`, `outdated`, `current` or `kept`; `apply` copies byte for byte and verifies the copy.
   | Kit source | Installed as | Rule |
   |---|---|---|
   | `assets/fsk-core.md` | `~/.claude/rules/fsk-core.md` | Replace when different |
   | `assets/global/{karpathy-guidelines,ponytail,i-have-adhd}.md` | `~/.claude/rules/<same name>` | Replace when different |
   | `assets/owner-profile.md` | `~/.claude/rules/owner-profile.md` | **Only when missing**: it holds what was learned about the owner and is never overwritten |
   | `assets/global-skills/humanizer/` | `~/.claude/skills/humanizer/` | Replace when different |
   Never edit installed rules in place; personal preferences go to the owner profile. Never retype or
   summarize a kit file: the script copies it.
2. **Legacy scan.** The script also reports leftovers of earlier kits (`fsk-*`, `plumb-*`,
   `fullstack-*` skills or rules, a global `CLAUDE.md` pointing to plumb, a vault or an old kit). List
   them; with "ok" move each to `~/.claude/_retired/<name>` (never delete). Their instructions
   contradict fsk (tests first, retest everything), and two rule sets in one context do not average out.
3. **Seed the owner profile (first run only).** Offer to fill `Confirmed` from what the owner already
   wrote down: global `CLAUDE.md`, personal notes folders they name (for example an `Agents/` folder in a
   notes vault), recurring corrections in recent sessions. Show the proposed lines with their source,
   write the ones the owner confirms. Never read a file the owner did not point to.
4. **Check the tools** (report versions, install nothing yet):
   | Tool | Check | Needed for |
   |---|---|---|
   | Node 20+ | `node --version` | the kit's scripts, playwright-cli, Context7 |
   | git, gh (or glab) | `git --version`, `gh --version` | change-delivery |
   | playwright-cli | `playwright-cli --version` | browser proof; install with `npm install -g @playwright/cli@latest` |
   | Context7 | `npx --yes ctx7@latest --help` | current library docs; nothing to install |
5. **Personal safety (optional, merge, never replace):** offer to add to `~/.claude/settings.json` →
   `permissions.deny`: force-push (`Bash(git push --force *)`, `Bash(git push -f *)`) and reading real
   secret files (`.env`, `.env.local`, `.env.production`, `.env.staging`; example files such as
   `.env.example` stay readable, they hold the variable names). Projects can add more; they cannot
   remove these.
6. **Duplicates:** if the upstream Ponytail, I-Have-ADHD or humanizer plugins are also enabled, say once
   that they now load twice and suggest disabling the plugin copies.
7. **One batch, one "ok":** show the list (install, update, retire, keep) in a compact table; run
   `apply` with "ok". `$ARGUMENTS` = `check` → report only.
8. **Hand over:** inside a git repository with code and without the fsk sections in `AGENTS.md` (or
   whose `AGENTS.md` is older than the kit), offer `project-setup`. When `project-setup` called this
   skill, return to it.

## Brakes
No global npm install, settings change, retirement of old files or overwrite without "ok". Never touch
credentials, tokens or `~/.ssh`. The owner profile is never reset.

## Output · Done when
A short table of what was installed, updated, kept and missing, plus the next step. Done when a second
run reports "nothing to change".
