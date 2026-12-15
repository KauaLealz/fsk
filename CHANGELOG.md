# Changelog

## 0.5.0 · 2026-12-15

- `global-setup` (machine scope): global rules, owner profile, humanizer, tool checks, personal safety
  permissions; hands over to `project-setup`. Global assets moved under it.
- `project-setup` (repo scope) calls `global-setup` when the machine is missing or outdated, and on
  existing code offers the health pass: `prune-tests` → `untangle-codebase` → `knowledge-consolidation`,
  each with its own "ok", branch and PR, guarded by the full suite and the critical journeys.
- `prune-tests` (caldoai/skills, MIT) added; `AGENTS.md` gets a Health section.

## 0.4.0 · 2026-12-15

- The spec is the oracle: open questions must be empty before code; decisions carry their source and
  every business rule needs the owner; EARS acceptance criteria; files and tasks in waves; QA scenarios;
  done-when; readiness gate. Small work uses a short form with "ok". Inspired by Spec Kit and Kiro.
- `work-orchestration`: inline, one subagent or parallel waves, decided by the task graph and by free
  memory, swap and load measured before each wave.
- `code-explorer` agent (read-only, Sonnet, low effort).
- Agents: delegation packet, context budget, minimal preloads with on-demand skills, self-check, one
  reply contract with `Learned`.
- Learning loop: `project-learning` batches signals and routes them (rules, how-to skills, AGENTS.md
  Knowledge index, owner profile); new `knowledge-consolidation`; `~/.claude/rules/owner-profile.md`.
- Upstream: playwright-cli, find-docs (Context7), skill-creator, handoff, zoom-out.

## 0.3.1 · 2026-12-15

- `humanizer` (blader/humanizer, MIT, pinned) installed globally in `~/.claude/skills/` by
  `/fsk:project-setup`; preloaded by `product-designer`; PR bodies pass through it.

## 0.3.0 · 2026-12-15

- Agents: `software-engineer` (frontend + backend + database) replaces the backend, frontend and
  database engineers; `devops-engineer` replaces the infra engineer; `product-designer` replaces the UI
  designer and works through Impeccable.
- Global rules: Karpathy guidelines, Ponytail and I-Have-ADHD ship with the kit and are installed in
  `~/.claude/rules/` by `/fsk:project-setup`, so they apply to every session and every subagent.
  `fsk-core` no longer repeats what they own.
- Upstream skills: `impeccable` (design) and `untangle-codebase` (owner-started refactor), pinned in
  `vendor.json` with their licenses.
- Removed `interface-design` (Impeccable owns design).

## 0.2.0 · 2026-12-15

Rebuilt from scratch on the fullstack-skills-kit lineage. Breaking.

- Removed: the 12 previous agents and skills, all hooks, the pinned third-party skills and their
  installer, the Brazil business skills (business roles move to the separate `fbk` kit).
- Added: 7 role agents (`backend-engineer`, `frontend-engineer`, `database-engineer`,
  `infra-engineer`, `ui-designer`, `qa-engineer`, `code-reviewer`), each with its skills preloaded and
  instructions on when to use each.
- Added: 13 technology-agnostic behavior skills named object-practice.
- Core rules now live in `~/.claude/rules/fsk-core.md`, installed by `/fsk:project-setup`.
- Consistency tests for naming, agent → skill links, references and vendor neutrality.

## 0.1.0 · 2026-12-14

First version (superseded).
