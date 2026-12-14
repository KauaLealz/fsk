---
name: setup
description: Set up or update the fsk kit in the current project - detects the stack, asks the few settings that vary per project, writes rules, templates and permissions, audits existing repos without touching code, and installs the third-party skills the project needs. Run when the owner invokes it, in a new or existing repo, and again after updating the kit.
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_SKILL_DIR}/scripts/scaffold.mjs" *) Bash(node "${CLAUDE_SKILL_DIR}/scripts/vendor.mjs" *)
---

# fsk setup

Two scripts do the mechanical work; you do the judgment and the talking.

- `node "${CLAUDE_SKILL_DIR}/scripts/scaffold.mjs" --status` → JSON report of what exists and what was detected. Changes nothing.
- `node "${CLAUDE_SKILL_DIR}/scripts/scaffold.mjs" --apply` → creates missing files, refreshes the kit rules, merges config defaults, syncs permissions in `.claude/settings.json`. Never overwrites files the owner owns.
- `node "${CLAUDE_SKILL_DIR}/scripts/vendor.mjs" --list` and `--install <names or groups>` → third-party skills pinned in `vendor.lock.json`, copied into `.claude/skills/`.

All three accept `--project <dir>` (default: current directory) and `--dry-run`.

## 1. Look

Run `--status`. Read `hasConfig`, `kind` (`new` or `existing`), `stack`, `scripts` and `missing`.

- `hasConfig: true` → this is an **update**: skip to step 4 and tell the owner what changed (rules version, new config keys, permissions).
- `kind: existing` → also do step 5.

## 2. Ask (one message)

Ask only what varies per project, each with the recommended answer, so the owner can reply "ok". Use the question tool if available. Settings and their meaning: [references/config.md](references/config.md).

1. Approvals: PR needs confirmation (recommended), merge is the owner's (recommended), production deploy needs confirmation (recommended) and which deploy commands the project uses.
2. Backlog: markdown file in the repo (recommended for new projects), GitHub Issues, or Projpro.
3. Full test suite: once locally before review (recommended), or CI only.
4. Business roles to turn on now: growth, sales, support (recommended: none until launch, or the ones the owner already does).
5. Impeccable for design (recommended if the product's UI is a differentiator).
6. Declare the kit in the project's `.claude/settings.json` (recommended), so collaborators and cloud sessions get it too. `kit.github` defaults to `KauaLealz/fsk`.

Don't ask what the status already shows (stack, commands, URLs found in `package.json`, `.env.example` or the README).

## 3. Write

Run `--apply` once to create `.fsk/config.json`, then edit it with the answers and the detected commands, URLs and stack. Run `--apply` again so permissions follow the config.

## 4. Fill the project files

- `CLAUDE.md`: stack, commands, environments and pitfalls found in the repo. Facts only; leave a field empty rather than guess. Under 200 lines.
- `PRODUCT.md`: in a new project, ask the owner for the minimum (users, purpose, pricing, voice) or leave it for the first M task. In an existing one, fill what the README, landing page or code makes clear; mark the rest "to validate".
- `DESIGN.md`: existing UI → record what the code uses today (tokens, components, states). With Impeccable, `impeccable document` does this.
- Don't touch `GLOSSARY.md` beyond terms that are obvious from the code.

## 5. Existing repo: audit without changing code

Read-only. Produce one report for the owner with:
- What was detected and what couldn't be (missing commands, no local URL, no tests where money or permissions are handled).
- The three to five biggest sources of friction for future changes: duplicated logic, hidden coupling, special cases, dead code. Cite `file:line`.
- Recommendation: proceed as is, or run `/fsk:untangle` on a named area first.

Gaps become items in the backlog the owner chose. Change nothing else.

## 6. Install what the project needs

Run `vendor.mjs --list`. Propose, in one message, only the groups that match the stack and the roles turned on:
- Always: `core`.
- Postgres: `postgres`; Supabase: `supabase`; React or Next.js: `react`; Stripe: `stripe`.
- Roles: `growth`, `sales`, `research` (when the owner does research).
- `security` only before a launch or on demand.

With the ok, run `vendor.mjs --install <groups>`. Then the installers the status flagged as missing, each only with the owner's ok:
- Security review of Claude's own edits (once per machine, recommended): `claude plugin install security-guidance@claude-plugins-official --scope user`. Skip if `tools.securityGuidance` is already true.
- Browser checks: if `playwright-cli` is installed, `playwright-cli install --skills`; if not, tell the owner to run `npm install -g @playwright/cli@latest` once.
- Impeccable (if chosen): the owner runs `npx impeccable install` in their terminal (interactive; accept the design hook), then set `design.impeccable: true`.
- Support role: `claude plugin marketplace add anthropics/knowledge-work-plugins --scope project`, then `claude plugin install customer-support@knowledge-work-plugins --scope project`.

## 7. Close

One message: what was created or updated, what the owner should fill in or decide, and the first suggested task. Remind them that project allow rules take effect after Claude Code's workspace trust prompt, and that a new session picks up the rules.
