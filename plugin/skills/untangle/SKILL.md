---
name: untangle
description: Gated refactor of an existing codebase so changes land in one place, special cases disappear and agents read less per change - audit first, owner approves the decision log, then fixes in small verified batches. Run only when the owner invokes it, usually after /fsk:setup on an existing repo.
disable-model-invocation: true
argument-hint: "[area or path, optional]"
---

# Untangle

Adapted from caldoai's untangle-codebase (MIT), with gates added: a behavior baseline, the owner's approval of the decision log before any change, small batches, and a scope limit. Credited in NOTICE.md.

## 0. Preconditions

- Clean working tree, on a new branch `untangle/<area>`.
- The kit's tier rules still apply: this is an L task with a spec (`specs/<NNN>-untangle-<area>/`).

## 1. Ask

Two optional additions; do only what the owner picks:
- Remove comments that only restate the code.
- Remove tests that repeat the implementation or can't fail, and rewrite tests tied to internals so they check behavior.

Also ask the scope: whole repo, or one area (a path or a feature).

## 2. Baseline (no changes)

Record how the system behaves today, so "nothing broke" is provable:
- Run the existing test suite once and save the result.
- Run the critical user flows once with `fsk:verify` and save screenshots in the spec's `evidence/`.
- Write the list of these flows as acceptance criteria ("AC1: <flow> behaves as in the baseline").

## 3. List every problem (no changes)

In the scope, find and write down:
- **Hidden links:** code that must change together but doesn't show it.
- **Needless links:** code tied together that changes for different reasons.
- **Surplus:** code with no reason to exist (dead, duplicated, one-caller abstractions).
- **Special cases:** an `if` for one value, a swallowed exception, a retry or sleep, a flag nobody flips.

## 4. Redesign → decision log (gate)

For groups of problems, find the single change that resolves several of them. Write `decisions.md` in the spec folder: each decision above the problems it solves, with the risk and how it will be verified. Order by value per risk.

**Show the decision log to the owner and wait for the ok.** Nothing is changed before that.

## 5. Fix in batches

- One decision per batch. Small enough to review in a few minutes.
- After each batch: affected tests and the baseline flows the batch can touch. Commit with the decision's id.
- Remove the special cases the redesign made unnecessary; keep the rest.
- Tests (if chosen) come last.
- Same failure twice in a batch: revert the batch, note it in the decision log, move on.

## 6. Stop

Stop when any of these is true, and put whatever is left in `docs/debt.md`:
- The decisions the owner approved are done.
- A typical change in the scope lands in one place, and few special cases remain.
- The next batch would touch code outside the agreed scope.

Before handing over: the full suite and every baseline flow once more, compared with the baseline. Behavior must match, except for bugs the refactor fixed (listed explicitly).

Then continue from step 8 of `fsk:flow` (review, result for the owner, PR).
