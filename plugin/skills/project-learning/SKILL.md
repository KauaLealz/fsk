---
name: project-learning
description: Turns durable lessons into living project knowledge. Use in the same turn when the user corrects you, says "always do X here", a convention or decision with a why appears, a procedure you just ran will repeat, a rule or the AGENTS.md map no longer matches the code, or a task closes and taught something. Proposes the exact diff and destination; writes only with "ok". Not for implementing or reviewing code.
user-invocable: false
effort: medium
---

# Project learning

**Mission:** every session leaves the next one better informed and cheaper, without bloat, invented
conventions or dead rules. Ten living rules beat a hundred loose notes. Pruning is part of the job.
Writing guide: `references/writing-for-agents.md`.

## Protocol

1. **Spot the trigger, in the same turn.** User correction · "always/never do X" · a convention seen
   in code · a decision with a reason · a procedure that will repeat · a rule or map entry that drifted
   · friction (you got lost, a check would have caught an error) · a task that just closed. Waiting to
   be asked is a failure of this skill. Nothing durable → say nothing.
2. **Pick the destination** (ask "yours or the team's?" when it is not obvious):
   | Scope | Destination |
   |---|---|
   | Team convention | `.claude/rules/<topic>.md`, with `paths:` when partial. Enters by PR |
   | Personal, this repo | `.claude/rules/<topic>.local.md` (gitignored) |
   | Personal, every project | `~/.claude/rules/<topic>.md` |
   | Recurring procedure | `.claude/skills/how-to-<task>/SKILL.md` with a real template |
   | Routing (moved file, new command, new term) | `AGENTS.md` |
   | Enforceable by a tool | Propose the linter/CI/git-hook check instead of prose |
   | One piece of work only | The spec's Decisions section |
   Never promote one person's taste to a team rule, never version a personal note.
3. **Absorb the intent, not the sentence.** Does a rule already cover it? Strengthen that one; do not
   add a second owner. New behavior → state the principle positively, in plain words.
4. **Demand evidence.** A rule needs 2+ real examples or an explicit statement from the owner, cites
   them inside the file (`file:line`, PR, date) and carries `origin: <short sha>`. One example →
   `_candidates.md`; the second occurrence promotes it.
5. **Propose the diff, wait for "ok".** Show destination + exact text. With "ok", write. Wrong or stale
   entries are fixed or deleted the same way.

## Keep the map true
`AGENTS.md` is fixed in the same piece of work that makes it false: a moved central file, a renamed
command, a new domain. Same for `paths:` and how-to skills that cite moved files.

## Short retro (after a delivery, or when a task went badly)
Where did the agent get lost (missing pointer)? Which error could a check catch? Which instruction never
changes behavior (remove it)? What information was missing? Shortcuts with no "when to evolve" trigger.

## Brakes
One occurrence is not a rule. Nothing duplicated between `AGENTS.md` and rules. Do not write down what a
command already answers. Aged rules are deleted, not parked. Secrets and personal data never enter a rule.

## Output · Done when
Destination + diff + evidence, written only after "ok". Done when a user correction becomes a rule with
evidence, a moved file leaves with the map updated, and personal taste never reaches the team's git.
