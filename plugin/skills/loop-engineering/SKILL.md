---
name: loop-engineering
description: Runs work as a loop that repeats until a measurable goal or condition is met - improve toward a target (UI fidelity, coverage, speed, quality score), fix until green, drain a backlog, sweep a change across many places, watch something external and react, keep a system healthy on a schedule, explore until an answer is found, or revise until a reviewer passes. Sets the goal and stop rule, the scorecard, the turn, the keep-or-revert ratchet, cadence, cost ceiling and the gates where it stops for the owner. Use when the owner asks for a loop, "keep improving until", "until it passes", "watch X", "every N minutes", recurring maintenance, or work aimed at a target rather than a fixed plan. Uses the host's loop or schedule command as its engine; this skill decides the goal, stop rule and gates. Not for an approved plan with known tasks or the fix loop inside it (spec-execution), or a one-off fix.
effort: high
---

# Loop engineering

**Mission:** every loop knows what "done" is, proves each turn made things better or undoes it, and
stops on its own: at the goal, at the budget, or at a decision that belongs to the owner.

## Kinds of loop
Pick the kind first; it decides the turn and the stop rule. A large loop can nest smaller ones (a
ratchet whose turns are drains).

| Kind | Use when | One turn | Stops when |
|---|---|---|---|
| **Ratchet** | A score is below a target (fidelity to a design, coverage, bundle size, latency, eval pass rate, lint count) | Measure, take the item with most gain per effort, change, verify, keep only if the score improved and nothing regressed | Target met and 2 quiet turns; no gain in 3 turns |
| **Fix until green** | Checks are red (tests, build, types, lint, CI) | Run the failing check, fix the root cause (`bug-diagnosis`), rerun only that check | All green; the same failure 3 times goes to the owner |
| **Drain** | A list of items of one kind (findings, tickets, TODOs, review comments, scanner output) | Take the next batch, do it, verify, mark it done in the list | List empty, or only items that need a decision are left |
| **Sweep** | The same transformation across many places (rename, upgrade, codemod, porting screens, migrating modules) | One unit with its check, one commit per unit | All units done; a failure that repeats stops the loop to fix the recipe, not the units |
| **Watch** | External state you do not control (a pull request, CI run, deploy, queue, error rate, a price) | Check at the pace the state changes; act only on change | Merged, closed, deployed, recovered, or timed out |
| **Guard** | Something must stay healthy (nightly regression, dependency updates, broken links, cost drift, flaky tests) | Run the checks, fix what is small and safe, open items for the rest | Never on its own; the owner ends it; pauses when the same red repeats |
| **Explore** | An unknown to resolve (root cause, a name, design variants, a data question, a library choice) | Hypothesis, the cheapest probe, narrow down | An answer with evidence, or the budget ends with ranked candidates |
| **Converge** | An artifact must pass a reviewer (spec, design, prompt, document, code review rounds) | Produce or revise, independent critique, list what still fails | The reviewer passes; after 3 rounds (2 inside `spec-execution`, whose limit wins) go to the owner |

## Protocol
1. **Goal and stop rule in writing.** The measurable target, the hard stops (turns, time, money, failed
   turns in a row) and the gates where the loop stops for the owner. A goal that cannot be measured is
   clarified before the first turn ("clean" becomes "zero findings above minor in the audit"). Show it
   to the owner and start on "ok", unless the request already stated all of it.
2. **Scorecard and baseline.** The few numbers or checks that define better, each with the command that
   measures it, and today's value (fidelity to a design, for example, is a screenshot diff per screen and
   width against the reference). Measured, never felt. A non-deterministic metric needs repeated runs
   and a pass rate (`test-strategy`).
3. **State outside the conversation.** A state file or work item holds the goal, baseline, queue and a
   turn log (turn, change, score before and after, kept or reverted, cost). Any session resumes from
   it; a loop that lives only in context dies with it.
4. **One turn.** The smallest batch that can move the score: one item, or disjoint items in parallel as
   `work-orchestration` decides from the machine's free resources. Work in a branch or worktree. Verify
   in the channel closest to the user (`change-verification`) and add the test that would have caught
   the problem, so the gain cannot silently go back. Risky or large turns get an independent review
   (`code-review`). A turn runs only the checks of what it touched; the full suite, the whole browser
   suite and the journey suite run once per integration batch (several turns merged together), never
   per turn and never inside a subagent.
5. **Ratchet.** Compare with the previous scorecard. Better and nothing worse: keep and commit. Worse
   anywhere, or a check went red: revert, write down why, and never retry the same idea unchanged.
6. **Cadence.** Work loops start the next turn right away. Watch loops wait as long as the watched state
   takes to change; never poll what will notify you. Guard loops run on a schedule.
7. **Report briefly.** One line per turn in the state file. Tell the owner at the stop, at a gate, or
   when stuck, not every turn.
8. **Stop.** Goal met (plus the quiet turns for a ratchet), budget reached, gate reached, or stuck (the
   same failure three times, no gain in 3 turns). Then write the final report and the follow-ups.

## Running it
Choose the lightest engine that survives the loop's length:

| Length | Engine |
|---|---|
| Minutes, one session | Iterate directly in the conversation, state file kept anyway |
| Hours, self-paced or on an interval | The host's loop or wake-up command; for a watch, a long fallback wake-up plus the notification |
| Recurring or unattended | A scheduled job (host scheduler, cron, CI schedule) running a fixed prompt that reads the state file |
| Wide turns (many items at once) | A multi-agent workflow when the owner opted into one; otherwise parallel subagents per `work-orchestration` |
| Guard loops on a codebase | CI on a schedule measures the scorecard and opens items; the agent loop drains them |

## Brakes
- Never make the score easier to reach: no deleting or loosening tests, no raising thresholds, no
  excluding cases, no test double where the real thing ran. That is a failed turn, not a passed one.
- Business rules, visual direction, public contracts, data deletion, production and anything that costs
  money stop the loop at a gate and wait for "ok".
- Every turn ends green and committed, or reverted. No half-done turns left behind.
- A cost ceiling per turn and per day; the loop states what it spent.
- Subagents never merge, push or switch branches; whoever runs the loop integrates.
- A loop with no progress in 3 turns stops and reports instead of trying harder.

## Output · Done when
Each turn: one line with the change, score before → after, kept or reverted, cost. At the end: baseline
vs final scorecard, turns run, spend, what is left and why, and the follow-ups filed. Done when the stop
rule fired and the state file says which one.
