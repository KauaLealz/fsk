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
3. **Measure the machine right before the wave** (one command, read only the numbers):
   | OS | Command |
   |---|---|
   | Linux | `nproc; free -m; cat /proc/loadavg` |
   | macOS | `sysctl -n hw.ncpu hw.memsize; memory_pressure \| tail -1; sysctl -n vm.loadavg` |
   | Windows | `powershell -c "(Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors; (Get-CimInstance Win32_OperatingSystem) \| Select FreePhysicalMemory; (Get-CimInstance Win32_Processor).LoadPercentage"` |
   Also note what is already running that the agents will need (dev server, database container, browser).
4. **Decide how many run at once:**
   - Stop and run sequentially when: free memory < 2 GB, swap is in use and growing, macOS memory
     pressure is not "normal", or the 1-minute load is above the number of cores.
   - Otherwise at most `min(tasks in the wave, cores ÷ 2, free GB ÷ cost per agent)`, where cost per
     agent is ~1 GB for code-only work and ~2–3 GB when it starts a browser or the app; never more than 4.
   - Builders run in parallel; browser verification runs one at a time against a single running app.
     Only one instance of the app, the database and the browser per machine; agents share them.
5. **Launch with packets** (core rules: Goal, Criteria, Read first, Do not touch, Done when). Parallel
   agents get disjoint files; when they must run the app at the same time, use git worktrees and
   distinct ports, or do not parallelize.
6. **Between waves:** merge results, update task state in the spec, collect `Learned`, measure again.
   A failed task blocks only its dependents.
7. **Say the plan in one line** before launching: "Wave 1: T1 and T2 in parallel (16 GB free, 8 cores),
   T3 inline after."

## Brakes
Never launch a subagent for what one search or one edit solves. Never parallelize tasks that touch the
same file or the same migration. Never run two full suites or two browsers at the same time. Resources
unknown (command failed) → sequential.

## Output · Done when
A one-line run plan per wave with the measured numbers. Done when the machine never runs out of memory
because of the agents and no task waits on a slot it did not need.
