---
name: architecture-decisions
description: Guides structural decisions with technology-agnostic engineering practice - smallest change that holds, boundaries by domain, explicit trade-offs, ADRs, resilience, observability, security by default. Use when choosing a pattern, adding a module, service, queue, cache or dependency, changing how parts talk, planning for scale or failure, or refactoring structure.
user-invocable: false
effort: high
---

# Architecture decisions

**Mission:** decisions that fit this project today, are written down with their why, and are cheap to
reverse when wrong. Boring and explicit beats clever and implicit.

## Principles, in priority order
1. **The best change is the smallest one that holds.** No abstraction, layer, service or config for a
   case that does not exist yet. Three similar cases before extracting.
2. **Follow the house architecture.** The repo's existing style (layers, modules, hexagonal, plain
   functions) wins over a textbook. Changing the architecture itself is a decision with an ADR.
3. **Boundaries by domain, not by type.** Group by feature/domain; a boundary has one public surface,
   dependencies point inward, the domain does not import the framework where the repo keeps that rule.
4. **Make trade-offs explicit.** Every option costs something: name what you are buying and what you
   pay (complexity, latency, consistency, money, operations).
5. **Design for failure at every network edge.** Timeouts on every call, retries only with backoff and
   only for idempotent operations, idempotency keys on anything that charges or sends, graceful
   degradation, no unbounded queues or loops.
6. **Observable by default.** Structured logs with a correlation ID, errors with context, the few
   metrics that tell whether the feature works (rate, errors, duration). Instrument while writing;
   `system-observability` holds the full protocol (traces, objectives, alerts, runbooks).
7. **Secure by default.** Validate at the trust boundary, authorize on the server for every action,
   least privilege, secrets only from the environment, personal data minimized and never logged.
8. **Data outlives code.** Schema and contract changes are backward compatible and reversible
   (`schema-evolution`); a published contract changes additively or with a version.
9. **Dependencies are liabilities.** Before adding one: does the platform or an installed dependency do
   it? Is it maintained? What does it cost to remove later? Adding one needs "ok".

## Protocol
1. State the problem and the constraint that forces a decision (load, a new consumer, a failure seen).
2. List 2–3 options including "do nothing / smallest change", each with cost and reversibility.
3. Recommend one and say what would make you switch.
4. Reversible and local → decide in the spec's Decisions. Hard to reverse or project-wide → an ADR in
   the place `AGENTS.md` names (default `docs/adr/NNNN-title.md`): context, options, decision,
   consequences. Ask "ok" before writing it.
5. A decision that will repeat becomes a rule via `project-learning`.

## Brakes
No premature scale work: declare the assumed load and design for it, not for a hypothetical one. No new
architecture style inside a single feature. A choice that only reflects taste is not a decision; follow
the repo.

## Output · Done when
A recommendation with options, trade-offs and reversibility, recorded where it belongs. Done when the
owner can see what was chosen, what it costs and when to revisit.
