---
name: project-learning
description: Turns what a task taught into living knowledge - project conventions into rules, recurring procedures into how-to skills, routing facts into AGENTS.md, the owner's personal patterns into the owner profile. Use at the end of every task that taught something (including the "Learned" items agents return), and in the same turn when the owner corrects you, says "always/never", or a rule or the map drifted from the code. Proposes one batched diff; writes only with "ok".
user-invocable: false
effort: medium
---

# Project learning

**Mission:** every task leaves the next one cheaper and more consistent. Capture fast, write little,
prove it with evidence, never duplicate. Writing guide: `references/writing-for-agents.md`. Where each
kind of knowledge lives: `../project-setup/references/project-layout.md`.

## The loop
```
capture ──> ledger ──> promote ──> consolidate
 (every task)  (_candidates)  (2nd occurrence    (knowledge-consolidation:
                               or owner "always")  prune, merge, prove, index)
```

## Protocol
1. **Capture, batched.** Collect signals during the task; process them once, at the end (or
   immediately for a direct correction from the owner):
   | Signal | Example |
   |---|---|
   | Owner correction | "No, we never return entities from controllers" |
   | Owner standing order | "Always write commits in Portuguese here" |
   | Convention seen in code | Every handler maps errors through `ErrorResponse` |
   | Decision with a why | "Keep pagination server-side because tenants have 50k rows" |
   | Procedure that will repeat | The 6 steps it took to add an endpoint |
   | Friction | Got lost (missing pointer), repeated a search, a check would have caught an error |
   | Drift | A rule, a `paths:` glob or the map no longer matches the code |
   | Agent `Learned` items | Whatever subagents returned under "Learned" |
   Nothing durable → say nothing. No ceremony.
2. **Route each signal to one destination:**
   | Scope | Destination |
   |---|---|
   | Team convention | `.claude/rules/<topic>.md` (`paths:` when partial) |
   | Recurring procedure (2+ times) | `.claude/skills/how-to-<task>/SKILL.md`, built with `skill-creator`'s structure |
   | Routing (moved file, new command, new domain term) | `AGENTS.md` (Map, Commands, Vocabulary, Knowledge index) |
   | The owner's personal way, this repo only | `.claude/rules/<topic>.local.md` |
   | The owner's personal way, any project | `~/.claude/rules/owner-profile.md` → Confirmed (see below) |
   | A client's or organization's way (language, commit style, tools) | `owner-profile.md` → By organization; never copied to the owner's other clients |
   | A pitfall of one environment or tool | A rule with `paths:` (a gotcha), not prose in `AGENTS.md` |
   | Enforceable by a tool | Propose the lint/CI/git-hook check instead of prose |
   | One piece of work only | The spec's Decisions |
3. **Ledger before law.** One occurrence → a line in `.claude/rules/_candidates.md` with the date,
   evidence (`file:line`, PR, quote) and a count. Second occurrence → promote. An explicit owner order
   ("always", "never", a correction) promotes immediately.
4. **One owner per rule.** Before writing, search rules, `AGENTS.md`, the core rules and the owner profile
   for the same topic. Exists → strengthen or correct that entry. Never add a second one.
5. **Evidence and stamp.** A rule cites 2+ examples or the owner's words, and carries
   `origin: <short sha>` and `confirmed: <date>`. A how-to carries a real template from the code.
6. **Keep the Knowledge index true.** Every new or removed rule and how-to updates the one-line entry in
   `AGENTS.md` → Knowledge, so agents know what exists without loading it.
7. **Propose once, write with "ok".** One batched diff per task: destination + exact text + evidence.
   Ledger lines (`_candidates.md`) and the batch counter are bookkeeping and are written without asking.
8. **Count.** Every batch adds 1 to `AGENTS.md` → Health → learning batches; at 10 it suggests
   `knowledge-consolidation`, which resets it.

## Owner profile: learning how the owner works
`~/.claude/rules/owner-profile.md` holds how the owner likes things across every project: communication,
approvals, naming, commit and PR style, review taste, what they always reject. Three sections:
- **Confirmed** (always on, keep under ~60 lines).
- **By organization** (client or employer: language, commit and PR style, tools).
- **Seen in one project** (`preference · project · evidence · date`). When the same preference shows up
  in a second project, propose moving it to Confirmed; delete the project-local copies.
Corrections are the richest signal: each one asks "is this about this repo or about how the owner
works?". When unsure, ask in the same batch.

## Brakes
One occurrence is not a rule (unless the owner ordered it). Nothing duplicated across files. Do not write
what a command already answers. Aged rules are deleted, not parked. No secrets, no personal data of
customers, ever. Auto memory and handoff notes are scratch: anything durable is moved here.

## Output · Done when
One batched proposal (or nothing), written after "ok". Done when the same correction never has to be
made twice and the map, the rules and the Knowledge index match the code.
