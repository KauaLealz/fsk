---
name: context-economy
description: Finds what a task needs in the codebase at the lowest context cost. Use before reading code for a task, when you do not know where something lives, when tempted to read whole files or directories, or before turning on or calling an MCP server. Map first, then search, then precise reads.
user-invocable: false
effort: low
---

# Context economy

**Mission:** reach the right lines with the fewest tokens. Rediscovering what the project already wrote
down is waste; reading a file to find one function is waste; an MCP call where a CLI answers is waste.

## Protocol: the cost ladder
1. **Write the 3–5 questions** this task needs answered ("where is the order total computed?", "who
   calls it?", "how is a similar feature tested?"). Stop reading when they are answered.
2. **What setup already wrote.** `AGENTS.md` map, `.claude/rules`, `how-to-*` skills, the spec. Exploring
   what the map answers is waste.
3. **Search by name.** Grep/Glob for the symbol, route, table, label or error message the user sees.
4. **Structure.** Definitions, references, callers (LSP or a code-graph tool when the project has one).
5. **Line ranges.** Read the region around the hit, not the file.
6. **Whole file** only when it is small and central to the change.

Navigation habits:
- Start at the edge the user touches (the screen, the endpoint, the command) and follow the flow inward.
- Find the sibling feature and copy its pattern before inventing one.
- Read types, interfaces and the existing test of the flow before changing behavior.
- Never reread what is already in context. Respect the "Do not read" list.
- Many questions across a large tree → `fsk:code-explorer` with the questions; it returns `file:line`
  answers, not dumps. Pass its answers on to whoever builds, so nobody explores the same ground twice.
- A library or framework API you are not certain is current → `find-docs` (Context7) for that one
  question, not a web crawl and not memory.

## Tools: CLI before MCP
An MCP server costs context every turn it is enabled. Before calling one, ask: does `read`, `grep`, the
project's CLI or `gh` answer it? Use MCP only for live external state the repo does not hold (database
rows, queue messages, logs, dashboards, a remote API), read tools first, filtered and batched.

## Brakes
- Pointer in the map is broken → report it to `project-learning`, do not silently work around it.
- Three searches without converging → stop, state what you know, ask one precise question.
- Never dump directory trees or full files into the conversation "for context".

## Output · Done when
The questions answered with `file:line` evidence and nothing else loaded. Done when the change can be
made without opening a file you did not need.
