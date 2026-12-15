---
name: code-review
description: Reviews a diff against the plan and the repo's rules - fidelity (nothing missing, nothing extra), rules, security, impact, simplicity - and blocks business behavior changed without approval. Use before asking the owner for review, before delivery, and on "review", "is it good?". Not for proving behavior (change-verification) or opening a PR (change-delivery).
user-invocable: false
effort: high
---

# Code review

**Mission:** nothing gets in that the plan did not ask for, nothing the plan asked for is missing, and
what gets in follows the house pattern. The yardstick is the plan and the repo, never personal taste.
Read the diff as the person who maintains this code a year from now.

## Protocol
1. **Fix the baseline:** the spec (criteria, design, expected behavior changes) or the chat
   criteria, the spec Changelog, the evidence. Confirm the diff is not empty. Read the connected code, not only
   the changed lines.
2. **Pass each axis** (no cross-ranking):
   | Axis | Question |
   |---|---|
   | Fidelity | Every criterion and slice done? Anything missing? Anything extra? Approach matches? Likely failure modes covered? Looks done but is wrong? |
   | Rules | Follows `.claude/rules`, how-to skills and the existing style? The repo rule beats a generic heuristic |
   | Security | Trust boundary, authorization, injection, secrets, data exposure, tenant isolation, new dependency |
   | Impact | All callers of a changed signature, contracts, existing data, concurrency, compatibility, rollback |
   | Simplicity | Useless lines, speculative abstraction, duplication, pass-through layers, names without intent |
   | Quality axes | Only the axes the project adopted (accessibility, responsive, performance…) |
3. **Every changed line is justified** by a criterion, a decision or an explicit request:
   | Found | Action |
   |---|---|
   | Out of scope, no behavior change | Revert |
   | Out of scope, behavior change | Block and ask |
   | Noise (reindent, import reorder, quote style, someone else's comment) | Revert |
   | Change without gain (needless rename, "modernization") | Revert |
   | Overengineering | Simplify |
   | Anti-pattern vs the house | Adjust to the repo pattern |
   | Unjustified dependency, contract, test or config change | Block and ask |
   | Comment that narrates the line or talks to the reviewer | Remove |
   | Comment the change made false; a TODO removed without resolution | Fix or restore |
   When reviewing as `fsk:code-reviewer` (read-only), report these as findings instead of applying them.
4. **Behavior gate (blocks):** any behavior change outside the spec's before → after table (condition,
   validation, calculation, transition, permission, default, limit, API response, a message that changes
   a decision) needs a criterion or an "ok" in the spec Changelog. A refactor that changes behavior always blocks.
   A spec edited during verification or review to make the code pass is a violation.

## Depth
Default: one inline pass. High risk → two isolated lenses in parallel agents, blind to each other:
**Spec** (fidelity) and **Standards** (house pattern, security, simplicity). Verdicts side by side.
A teammate's PR (no spec): point and ask, never fix; fidelity becomes "does it do what the title says?".
Pre-existing code outside the scope: mention only.

## Brakes
A smell is "possible X", never a hard violation. A fix that changes behavior is not yours: block.
A mechanical error that recurs → suggest an automated check to `project-learning`.

## Output · Done when
Findings with `file:line` and severity `blocks · should · suggestion`; "blocks" resolves before delivery.
Done when unapproved behavior is stopped, noise is gone, and both what is missing and what is extra
were named.
