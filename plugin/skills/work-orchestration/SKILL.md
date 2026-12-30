---
name: work-orchestration
description: Decides how approved work runs - inline in the main session, delegated to one subagent, or in parallel waves - from the task graph, the cost of isolation, and the machine's free memory and CPU measured right before each wave. Use when starting the build of an approved spec, before launching any subagent, and before each new wave. Prevents launching parallel agents on a machine that is already short of memory.
user-invocable: false
effort: low
---

# Work orchestration

**Mission:** finish approved work in the shortest wall-clock time that the machine can actually carry,
without wasting tokens on delegation that does not pay. Ten subagents on a machine short of memory is
slower than two.

## Protocol
1. **Read the plan:** tasks, dependencies, files, waves (spec section 6). No approved spec → not here.
2. **Inline, one subagent, or parallel?**
   | Situation | Run |
   |---|---|
   | Small or Direct work; a task under ~15 minutes; tasks that share files | Inline, in the main session |
   | A big slice whose exploration would flood the main context; blind QA; independent review | One subagent |
   | 2+ tasks in a wave with disjoint files, no shared state (same migration, same config) and each big enough to pay its start-up cost | Parallel subagents, if resources allow |
3. **Measure the machine right before the wave** with the script (it reads *available* memory, not
   "free", which Linux keeps low on purpose): `node ${CLAUDE_PLUGIN_ROOT}/skills/work-orchestration/scripts/probe.mjs --tasks <n in the wave> --agent-gb <1 code-only | 3 with browser or app>`.
   It prints cores, available GB, swap, load and a verdict (`sequential` or `parallel xN`) with the
   reasons. Also note what is already running that the agents will need (dev server, database
   container, browser). Script fails → sequential.
4. **Decide how many run at once:** the verdict is the ceiling (never more than 4). Sequential when
   available memory < 2 GB, swap is growing, macOS memory pressure is not normal, or load is above the
   cores. Builders run in parallel; browser verification runs one at a time against a single running
   app. One app, one database and one browser per machine; agents share them.
5. **Give each parallel agent its own worktree and branch.** Two agents in one working tree break each
   other's builds, and any shared file (migrations, lockfiles, generated code, config) is a conflict.
   `git worktree add ../<repo>-<task> -b <type>/<slug>-<task>`, distinct ports when they run the app.
   The spec reserves migration numbers and fixes shared interfaces before the wave (packet field
   `Fixed`). Packets carry the `Git:` line from the core rules: commit in the worktree, never merge,
   rebase, push or switch branches. Cannot isolate → do not parallelize.
6. **Between waves:** check the git state against what the agents reported (`git status`, `git log`,
   `git worktree list`: nothing merged, nothing pushed, nothing on the wrong branch), merge the task
   branches yourself in order, update task state in the spec (`spec-execution`), collect `Learned`,
   measure again. A failed task blocks only its dependents. Stop the processes the agents left running.
7. **Say the plan in one line** before launching: "Wave 1: T1 and T2 in parallel (16 GB free, 8 cores),
   T3 inline after."

## Brakes
Never launch a subagent for what one search or one edit solves. Never parallelize tasks that touch the
same file, the same migration or the same working tree. Never run two full suites or two browsers at the same time.
Packets never ask for the full suite, the whole browser suite or the journey suite: each agent proves only
what it touched. Full checks run once per integration batch: merge every approved branch that is ready,
run the full checks once, fix what broke in that batch. Never one full run per branch or per fix round;
queued full runs waiting on a shared lock are the sign the batch rule was broken. Resources
unknown (command failed) → sequential.

## Output · Done when
A one-line run plan per wave with the measured numbers. Done when the machine never runs out of memory
because of the agents and no task waits on a slot it did not need.
