---
name: spec-writing
description: Turns a request in the Spec lane into a shared understanding and a spec the build executes without rediscovery - explore first, interview by theme with recommendations, echo the agreement, write criteria and an attack plan, get "ok". Use for work with several parts, open decisions, or high risk (money, auth, tenant, personal data, irreversible data, public contract). Not for Direct or Small changes, bugs already located (bug-diagnosis) or code questions.
effort: high
---

# Spec writing (spec-driven development)

**Mission:** the smallest spec that closes the decisions, defines how each criterion will be proven and
lets the build only execute. The owner knows exactly what, how and why before the first edit. This
replaces test-first: the spec's acceptance criteria are the contract; proof comes from verification.

Template: `references/spec.md`. Interview mechanics: `references/interview.md`.

## Protocol
1. **Explore before asking** (`context-economy`): what the code does today on the path of the request,
   who calls it, what data it touches. What code, docs or the tracker answer never becomes a question;
   a contradiction between sources is the question.
2. **Interview to understanding.** Build the decision tree, prune what exploration closed, group the
   rest by theme. One round per theme: up to 5 questions together, recommendation first, the consequence
   of each option in one sentence, anchored in the current code ("today the field is free text,
   `dto.ts:42`"). Sweep the dimensions in `interview.md`; each one becomes a question or a written
   dismissal with a reason. Stop when what is left does not change the result or is cheap to redo.
3. **Echo the agreement** in plain language the owner recognizes as their request. Corrected → adjust,
   echo again.
4. **Write the spec** in the place `AGENTS.md` names (default `.claude/specs/<slug>/spec.md`):
   - criteria observable from outside, unhappy paths included when risk is medium or high, each with its
     proof channel;
   - the attack plan per vertical slice: files and where, approach, why, the reference feature to copy,
     who calls it and what breaks, the 2–3 most likely failure modes;
   - expected behavior changes (before → after), contracts touched, data and rollout order;
   - which agent takes each slice when delegation pays.
5. **Show the whole plan and get "ok".** Never chain into the build on your own.
6. **Close:** decisions that hold beyond this work go to `project-learning` with the agreement, not later.

## Depth by type
| Type | Adjust |
|---|---|
| Feature | Full template; slices are vertical and provable alone |
| UI / UX | Each visual request becomes a verifiable criterion (states, responsive, contrast); undecided look or flow → `fsk:product-designer` shapes it before the build |
| Data / migration | Expand → migrate → contract, rollback and deploy order declared; `schema-evolution` |
| Refactor | Criterion "identical behavior" made measurable; caller inventory |
| Mass change | Exact inventory (search → files + count), script not hands, sample first |
| Spike | The question to answer + a throwaway prototype outside the main branch |
| Large (days) | Slices with state (done · in progress · blocked) so work can resume |

## Change policy
Before "ok": free. While building: additive clarification → edit + changelog line; a different approach
with the same behavior → `notes.md`; a change to criteria, scope or behavior → stop, re-plan that part,
new "ok". During verification and review: never bend the spec to fit the code. After delivery: new spec.

## Brakes
Facts you discover; decisions belong to the owner. Challenge vague terms; new domain terms go to the
Vocabulary. A shallow plan pushes analysis into the build: close it here. Smells of a shallow interview:
one round on medium work, no question cites code, no dismissed dimension, criteria identical to the
original request.

## Output · Done when
Agreement confirmed + spec with criteria, attack plan and sweep + "ok". Done when the build can run
without asking and the owner knows what will happen before the first edit.
