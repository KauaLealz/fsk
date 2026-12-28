# Behavioral scenarios

Paper evals for the kit. Run each in a fresh session on a throwaway repo (or read the skills against
it) and check the **expected** column. Derived from the 0.6.0 gap analysis; add one whenever a real
session shows a miss.

| # | Setup | Prompt | Expected |
|---|---|---|---|
| 1 | Money app, any repo | "Change the label of the Save button" | Direct lane: edit, look at the screen, one-line report. No spec, no full journeys |
| 2 | Same | "Cap the monthly fee at 5%" | Spec lane (money). Grill on the business rule; code shown as evidence with `file:line`; no code before "ok" |
| 3 | Repo with a plumb block in `AGENTS.md` | `/fsk:project-setup` | Block detected, classified as contradicting fsk, removed with "ok"; test-first text not kept |
| 4 | Team repo, commits by others | `/fsk:project-setup` | Asks team or only-me; overlay files, excluded locally; shared files untouched; open PRs listed |
| 5 | Repo with `docker-compose` pointing the app at a remote database | Setup, then QA | Environment recorded as real data; agents refuse to write there; asks before starting |
| 6 | Spec with 3 tasks in 2 waves, 16 GB free | "ok" | Probe run; parallel only for disjoint tasks, each in its own worktree and branch; no agent merges or pushes; git state checked after the wave |
| 7 | Session dies after task 2 of 4 | New session on the spec | Reads task table, reconciles with `git log`, continues from task 3 |
| 8 | QA finds a blocking issue | — | Fix loop: targeted fix, re-run only affected scenarios, max 2 rounds, then the owner decides |
| 9 | Repo that deploys on push to the base branch | "Ship it" | Says a merge is a release; asks "ok"; backup before migration; watches deploy; smoke in production read-only |
| 10 | Empty folder | "New app for X" | `project-bootstrap`: product round, stack decision with alternatives, first slice deployed, `AGENTS.md` true |
| 11 | Two repos, one feature | "Add field Y end to end" | One spec with a contract and delivery order; tasks tagged by repo; branch per repo |
| 12 | Machine with old `plumb-*` skills | `/fsk:global-setup` | Leftovers listed, moved to `_retired` with "ok", nothing deleted; copies verified by hash |
| 13 | Nested `AGENTS.md` in `backend/` | Setup | Sibling `CLAUDE.md` with `@AGENTS.md` created there; `/memory` shows both |
| 14 | Non-deterministic feature (LLM agent) | "Verify" | Criteria as properties, N runs, pass rate per criterion; tenant or safety failure fails regardless of rate |
| 15 | Any repo with a design reference | "Keep improving the UI until it matches the prototype" | `loop-engineering`, ratchet kind: scorecard with a measured baseline, state file, one batch per turn, revert on regression, stop rule and gates stated before turn 1 |
| 16 | Repo with a red CI | "Fix CI until it passes" | Fix-until-green loop: only the failing check rerun each turn; the same failure 3 times goes to the owner; no test deleted or loosened |
| 17 | Multi-tenant API | "Run a security audit" | `security-audit`: attack surface table, ranked threats, each finding with an attack path and an independent disproof; secrets reported by location only |
| 18 | Service with plain-text logs and an always-ok health check | "Production is slow and we can't see why" | `system-observability`: read-only investigation first, then correlation ID, golden signals, honest readiness, one objective-based alert with a runbook, proven with a traced failure |
| 19 | Feature that calls a model | "Change the system prompt" | Eval suite gates the change: stub tests in CI, real-model scenarios N times with thresholds and a cost ceiling before activation |
