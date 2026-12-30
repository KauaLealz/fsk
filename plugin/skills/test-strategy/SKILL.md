---
name: test-strategy
description: Decides whether to write a test, at which level, and when to run what. End-to-end first, integration when e2e cannot isolate, unit only when neither can observe what must be proven, with the reason written in the file. Use when writing, planning, reviewing or running tests, closing a change, orchestrating subagents, inheriting a fragile suite, or when someone proposes "coverage". Also when changing a prompt, model, tool or retrieval of a feature that calls a model.
user-invocable: false
effort: medium
---

# Test strategy

**Mission:** a test exists to catch the break you would not see. Not to prove what you just wrote, not
to fill a coverage report. The question is never "how many tests?" but "which future change does this
catch?". Without a concrete answer the test is cost: tokens to write, time to run, friction to refactor.

## The order
1. **End-to-end is the default.** The journey as the user does it: real request, real database, real
   queue. One e2e of "create order → charge → issue invoice" protects dozens of units and the
   integration between them, which is where breaks live.
2. **Integration** when e2e cannot isolate the point: API contract, module boundary with the database,
   event serialization, a migration applied for real.
3. **Unit, last resort.** Only when neither level above can observe it. Name what the level above cannot
   observe in this concrete case and write that sentence at the top of the file. "The logic is complex"
   is not a reason. There is no pre-approved category.
**Frontend is browser only:** no component tests, no jsdom. Behavior is proven in a browser or not at all.

## Test what the next agent will break
Architecture invariants (a layer that must not import another: one dependency-rule check beats a
hundred units) · published contracts (API responses, events, schemas) · tenant isolation, permissions
and money · every bug fixed leaves a test at the level it appeared · behavior under failure (timeout,
retry, idempotency, rollback).

## Do not test
Getters, setters, trivial mappers, framework wiring · a mock that verifies the mock · one test per
method (mirrors implementation, blocks refactoring) · the same path at three levels · coverage as a goal.

## Three questions before writing
1. Which future change does this catch? 2. Is it already covered a level above? 3. Would a refactor
that keeps behavior break it? If yes, it is coupled to implementation: go up a level.

## Shape of a good test
One possible failure per test, a name that accuses (`rejects_duplicate_charge`) · real data, not fantasy
fixtures · no test double for what can run (a database in a container beats a mocked repository) · a
failure message that states expected and actual · it fails without the change (check with a stash when
cheap).

## When to run what
- **While working:** only what you touched: the file, the class, the flow. Use the targeted command in
  `AGENTS.md` (e.g. `-Dtest=Class`, `--tests`, `vitest related`, `pytest path::test`, `-run TestName`,
  one Playwright spec).
- **Full suite: once, at the end,** before calling it done. If CI runs everything on push, say so
  instead of repeating it locally. With parallel branches, "the end" is the integration batch: merge
  the ready branches first, then one full run for all of them. Subagents never run it.
- **Never rerun a check on unchanged code.** A second run needs a reason: the code changed, or the
  check was flaky and you are measuring it.
- **Phases and subagents:** each runs only its scope and reports command + output; subagents never run
  the global suite; whoever integrates runs it once. Say this explicitly when delegating.

## Behavior that is not deterministic (LLM features, generated text, ranking)
One run proves nothing. Define the criterion as a property or a rubric ("cites a source", "calls the required
tool before acting", "never refuses a valid request", "stays inside the tenant"), run the
scenario N times (3 for smoke, 10+ for a risky change), report pass rate per criterion, and treat any
tenant, permission or safety failure as a fail whatever the rate. Keep the rounds' inputs and outputs as
evidence. A durable test asserts the property, never the exact wording. A feature that depends on a
model gets an eval suite that gates prompt, model and tool changes: `references/llm-evals.md`.

## Regression net
Once a product has users, the critical journeys are protected end to end on every merge: seeded data,
external services stubbed at the edge, screenshots compared per screen and width, accessibility checked,
flaky tests quarantined with an owner instead of retried forever. Build it with
`references/regression-net.md`. Load and performance tests run when a change can move them (a new query,
a hot path, a dependency): measure against the budgets in `release-safety`, never guess.

## Repo without tests
On the first non-trivial change, the infrastructure is part of the work: a runner behind one command
and a smoke of login plus the critical journeys (recorded in `AGENTS.md`). Exceptions, with manual
evidence and a ticket for the infra: an urgent hotfix, or a trivial change from a closed list (text,
label, translation, color, spacing, comment, log, internal rename without contract change).

## Inherited suite
No migration front during feature work; a whole-suite cleanup is `prune-tests`, run only from
`project-setup`'s health pass or when the owner asks. A coupled test you have to touch goes up a level and the old one is deleted in the
same commit. A fragile suite you will not touch: report it at the end and ask what to do.

## Output · Done when
Tests at the right level with the command and real output in the report. Done when nothing was written
that the level above already covers, and the full suite ran once at the end, not after every step.
