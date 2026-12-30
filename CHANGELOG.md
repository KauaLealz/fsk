# Changelog

## 0.7.2 · 2026-12-30

- **Full checks once per integration batch.** Subagents never run the full suite, the whole browser
  suite or the journey suite, even when a packet asks; they run only the tests of what they touched.
  Coordinators never ask for those runs in a packet. Whoever integrates merges every ready branch and
  runs the full checks once on the result. Changed: `fsk-core.md`, `software-engineer`,
  `work-orchestration`, `loop-engineering`, `test-strategy`.

## 0.7.1 · 2026-12-28

- **Agents:** no turn limit. `maxTurns` is gone from all six agents, so long slices (a whole cleanup, a
  baseline, a design pass) finish in one run instead of stopping half-way and needing a resume.

## 0.7.0 · 2026-12-28

Coverage for work the kit did not guide: loops, observability, security, model quality and performance.

- **New skills:** `loop-engineering` (eight kinds of loop: ratchet, fix until green, drain, sweep,
  watch, guard, explore, converge; goal, scorecard, state file, keep-or-revert, cadence, cost ceiling,
  gates), `system-observability` (logs with one correlation ID, golden signals, traces, honest health,
  objectives, alerts with runbooks, read-only production investigation) and `security-audit` (attack
  surface, threat model, hunt by class, independent disproof, root fix with an attack test, prevention).
- **test-strategy:** eval suites for model features (`references/llm-evals.md`: stub in CI, real model
  nightly and before activation, thresholds, cost ceiling) and the regression net
  (`references/regression-net.md`: critical journeys, seed, stubs, visual and accessibility checks,
  quarantine).
- **release-safety:** budgets as CI gates (load, bundle, latency, query plans, cost per unit), dependency
  hygiene, and the deploying branch must be the one CI guards.
- **Routing:** core rules send target-driven work to `loop-engineering`; agents list the new skills on
  demand.

## 0.6.0 · 2026-12-15

Fixes from a paper simulation of real projects (team repos, production data, older kits).

- **Fixed:** global updates are detected by SHA-256, not by a version marker (and the marker now equals the
  plugin version); `.env.example` is no longer denied; the resource probe reads *available* memory; nested
  `AGENTS.md` files get a sibling `CLAUDE.md` so the root one does not hide them; spec leftovers
  (`notes.md`, "attack plan", failure-mode location); global files are copied by a script, byte for byte.
- **Scripts:** `install.mjs` (global install, legacy scan), `probe.mjs` (cores, available memory, swap,
  load, verdict), `check-spec.mjs` (readiness gate).
- **New skills:** `spec-execution` (task state, commits, resume, 2-round fix loop, follow-ups) and
  `project-bootstrap` (product → stack → first slice deployed → design baseline).
- **project-setup:** team mode with a personal overlay, work-in-flight check, migration of older kits
  (plumb blocks, vault pointers, `context/`, `howtos/`), Environments section, post-merge delivery flow,
  follow-up destination, `allow`/`ask`/`deny` permissions, `DESIGN.md` offer, health pass skipped over
  areas in motion.
- **Orchestration:** one worktree and branch per parallel agent; subagents never merge, push or switch
  branches; git state verified after each wave; reserved migration numbers and frozen interfaces.
- **Lighter simple work:** risk judged by what the diff touches; proportional proof; Impeccable and
  find-docs no longer fire on trivial edits.
- **Delivery:** a merge that deploys is a release: backup before data changes, deploy watch, read-only
  production smoke.
- **Learning:** organization scope in the owner profile, measurable consolidation trigger (10 batches),
  kit-feedback file, gotchas as path-scoped rules.
- **Also:** non-deterministic behavior testing, privacy/locale/cost/observability sweep, cross-repo specs
  and epics, UI quality bar for builders, design critique pass, non-English prose rule, `evals/scenarios.md`.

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
