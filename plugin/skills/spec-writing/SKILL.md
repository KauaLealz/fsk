---
name: spec-writing
description: Writes the spec that becomes the oracle of a piece of work before any code - why, agreement, every decision with its source, EARS acceptance criteria, design, files to touch, tasks in waves, QA scenarios and done-when - grilling the owner on every real doubt and never taking business rules from the code alone. Use for Spec-lane work (several parts, open decisions, or high risk) and in short form for Small work. Not for Direct changes, bugs already located (bug-diagnosis) or code questions.
effort: high
---

# Spec writing (spec-driven development)

**Mission:** before the first edit, one file says what will be built, why, with which decisions, in
which files, how each part will be proven and when it is done, clear to the owner and to every agent.
Work starts only when it has no open question and the owner said "ok". From then on it is the oracle.

Template and readiness gate: `references/spec.md`. Interview: `references/interview.md`.

## Protocol
1. **Explore before asking** (`context-economy`, `code-explorer` for many questions): what the code does
   today on the path of the request, who calls it, what data it touches. Technical facts never become
   questions; contradictions do.
2. **Open questions first.** Write every doubt that changes scope, a business rule, data, a contract,
   security or proof into section 0. Business rules are always the owner's: present today's behavior
   with `file:line` and ask whether it is the rule.
3. **Grill by theme** until section 0 is empty: rounds of up to 5 questions, recommendation first,
   consequence of each option, anchored in the code. No questions about what the map, the rules or
   earlier decisions already answer. Cheap-to-redo choices are decided and recorded, not asked.
4. **Echo the agreement** in plain language; corrected → adjust, echo again.
5. **Write the spec** in the place `AGENTS.md` names (default `.claude/specs/<slug>/spec.md`): why,
   decisions with sources, stories and EARS criteria, design, files, tasks with dependencies, waves and
   agents, QA scenarios, done-when, delivery, sweep.
6. **Run the readiness gate:** `node ${CLAUDE_PLUGIN_ROOT}/skills/spec-writing/scripts/check-spec.mjs <spec.md>` checks open questions, decision sources, EARS, task and scenario coverage, done-when and base branch; then walk the judgment items in `references/spec.md` yourself. Any failure → fix it or back to step 3.
7. **Show the whole spec and get "ok".** Never chain into the build on your own.
8. **Close:** decisions that hold beyond this work go to `project-learning` with the agreement.

## Depth by type
| Type | Adjust |
|---|---|
| Feature | Full template; stories are vertical and provable alone |
| UI / UX | Visual criteria verifiable (states, responsive, contrast); undecided look → `fsk:product-designer` shapes it first |
| Data / migration | Expand → migrate → contract; rollback and deploy order in Delivery (`schema-evolution`) |
| Refactor | AC "identical behavior" made measurable; caller inventory in Design |
| Mass change | Exact inventory (search → files + count), a script not hands, a sample first |
| Bug | Section 4 holds the reproduction and the expected behavior; tasks start with `bug-diagnosis` |
| Spike | The question to answer, a time box, a throwaway prototype outside the main branch |
| Small lane | Short form from `references/spec.md`, in the chat, still with "ok" |

## Big and cross-repo work
- **Epic:** more than one slice that ships alone → `.claude/specs/_epic-<name>.md` lists the slices in order with links and state; each slice is a spec. Plan in detail only the next one.
- **Several repos:** one spec, kept in the repo that owns the contract, with Design → Across repos (contract, order of delivery) and tasks tagged by repo. Each repo's tasks get their own branch there. A repo not reachable from here → the contract section is the hand-off.

## Brakes
Facts you discover; decisions belong to the owner. A business rule sourced only from code is a defect.
Do not grill what is cheap to redo or already recorded. A shallow plan pushes analysis into the build:
close it here.

## Output · Done when
A spec that passes the readiness gate, plus the owner's "ok". Done when any agent can execute and any
reviewer can judge the result from the spec alone.
