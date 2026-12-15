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
1. **Compare what is installed with the kit** (first-line markers for rules, file diff for the skill):
   | Kit source | Installed as | Rule |
   |---|---|---|
   | `assets/fsk-core.md` | `~/.claude/rules/fsk-core.md` | Replace when different |
   | `assets/global/karpathy-guidelines.md` | `~/.claude/rules/karpathy-guidelines.md` | Replace when different |
   | `assets/global/ponytail.md` | `~/.claude/rules/ponytail.md` | Replace when different |
   | `assets/global/i-have-adhd.md` | `~/.claude/rules/i-have-adhd.md` | Replace when different |
   | `assets/owner-profile.md` | `~/.claude/rules/owner-profile.md` | **Only when missing**: it holds what was learned about the owner and is never overwritten |
   | `assets/global-skills/humanizer/` | `~/.claude/skills/humanizer/` | Replace when different |
   Never edit installed rules in place; personal preferences go to the owner profile.
2. **Check the tools** (report versions, install nothing yet):
   | Tool | Check | Needed for |
   |---|---|---|
   | Node 20+ | `node --version` | playwright-cli, Context7 |
   | git, gh (or glab) | `git --version`, `gh --version` | change-delivery |
   | playwright-cli | `playwright-cli --version` | browser proof; install with `npm install -g @playwright/cli@latest` |
   | Context7 | `npx --yes ctx7@latest --help` | current library docs; nothing to install |
3. **Personal safety (optional, merge, never replace):** offer to add to `~/.claude/settings.json` →
   `permissions.deny`: force-push (`Bash(git push --force *)`, `Bash(git push -f *)`) and reading `.env`
   files. Projects can add more; they cannot remove these.
4. **Duplicates:** if the upstream Ponytail, I-Have-ADHD or humanizer plugins are also enabled, say once
   that they now load twice and suggest disabling the plugin copies.
5. **One batch, one "ok":** show the list (install, update, keep) in a compact table; apply with "ok".
   `$ARGUMENTS` = `check` → report only.
6. **Hand over:** inside a git repository with code and without the fsk sections in `AGENTS.md` (or
   whose `AGENTS.md` is older than the kit), offer `project-setup`. When `project-setup` called this
   skill, return to it.

## Brakes
No global npm install, settings change or file overwrite without "ok". Never touch credentials, tokens
or `~/.ssh`. The owner profile is never reset.

## Output · Done when
A short table of what was installed, updated, kept and missing, plus the next step. Done when a second
run reports "nothing to change".
