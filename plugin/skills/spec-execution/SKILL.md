---
name: spec-execution
description: Runs an approved spec to the end - owns task state and spec status, builds wave by wave, runs the fix loop with QA and review, commits at the right moments, resumes after an interrupted session, and files the follow-ups. Use right after the owner said "ok" to a spec or short plan, when resuming work from a spec folder, and whenever QA or review sends findings back. Not for writing the spec (spec-writing) or shipping it (change-delivery).
user-invocable: false
effort: medium
---

# Spec execution

**Mission:** the approved spec turns into verified, reviewed, committed work without anyone asking
"where are we?". Someone owns the state from "ok" to delivery, and it is the main session (the tech lead).

## Protocol
1. **Open the build.** Spec Status → `building`, tasks `pending`. Create the work branch from the base
   branch the spec names (Delivery). In a repo with other people's work in flight, check open PRs and
   branches on the same files first and record any overlap in the spec Changelog.
2. **Run waves** with `work-orchestration` (inline, one agent or parallel worktrees). Per task: state
   `pending → running → done | blocked`, written in the spec's task table the moment it changes, with
   the commit that holds it. The task table is the only progress tracker; do not keep a second one.
3. **Commit per task, locally, by intent** (mechanical · refactor · behavior) in the repo's message
   convention, on the work branch. Commits are cheap and let a failed task be undone alone. Pushing is
   not part of this skill.
4. **Resume.** A session that starts on a spec in `building` reads Status and the task table, checks
   `git log` and `git status` against it, fixes the table to what the repo really holds, and continues
   from the first task not `done`. The spec folder plus git is the memory; the chat is not.
5. **Verify** when all tasks are `done`: Status `verifying`; `fsk:qa-engineer` against section 7 (blind,
   high risk) or `change-verification` inline; evidence goes to `evidence/` with the commit it proved.
6. **Review**: `fsk:code-reviewer` against the spec; Status `reviewing`.
7. **Fix loop, at most 2 rounds.** Findings that block → the main session turns them into packets for the
   engineer (one packet per finding group), fixes, then re-runs **only** the scenarios and review items
   that the fix can affect, never the whole suite again. After round 2 still red → stop and take it to
   the owner with the options; do not loop.
   A finding that needs a different behavior is not a fix: back to the spec's Open questions, new "ok".
8. **Close the build:** Status `done` (pending delivery); the full suite once; the processes the work
   started are stopped; every "Left out", reviewer suggestion and technical debt is filed in the
   follow-up destination named in `AGENTS.md` → Delivery flow with a one-line context each; documents
   that describe the changed behavior are updated in the same branch (docs describe the current
   behavior only). Hand to `change-delivery`.
9. **Learn once:** `project-learning` with every agent's `Learned` and the corrections of this build.

## Brakes
Never start a task whose dependencies are not `done`. Never change criteria to make a task pass (spec
change policy). Never push, merge or deploy here. One fix loop, two rounds.

## Output · Done when
The spec table shows every task `done` with a commit, evidence is saved, review has no blocks, follow-ups
are filed. Done when a new session could continue or deliver from the spec folder alone.
