---
name: knowledge-consolidation
description: Consolidates the project's knowledge base so it stays small, true and useful - proves every rule against the code, merges duplicates, resolves conflicts, promotes candidates, deletes stale entries, turns repeated procedures into how-to skills, fixes the AGENTS.md map and Knowledge index, and promotes the owner's cross-project patterns. Use after a delivery that touched structure, every ~10 tasks, when AGENTS.md passes 150 lines, when _candidates.md passes ~15 entries, or when two rules contradict.
effort: high
argument-hint: "[area]"
---

# Knowledge consolidation

**Mission:** the knowledge base gets better by getting smaller. Every entry is true today, has one
owner, is cheap to load, and changes behavior. What does not pass is merged, moved or deleted.

## Protocol
1. **Inventory** (read only what exists, nothing else): `AGENTS.md`, `CLAUDE.md`, `.claude/rules/**`,
   `.claude/rules/_candidates.md`, `.claude/skills/how-to-*`, `~/.claude/rules/owner-profile.md`, and
   instructions left by other tools. `$ARGUMENTS` narrows it to one area.
2. **Prove against the code** (cheap checks first, `context-economy`):
   | Entry | Check |
   |---|---|
   | Map paths, `paths:` globs, how-to file references | The path exists |
   | Commands | Run the cheap ones (`--version`, `--help`, a targeted test) |
   | Rule | Grep for its evidence and for violations; an entry the code no longer follows is stale or a bug — ask which |
   | How-to | Its template still matches the reference feature |
   Passing entries get `confirmed: <today>`.
3. **Merge and resolve.** Same topic in two places → one owner, the other deleted. Contradiction →
   show both with evidence and ask once. Rule repeated by review findings → propose a mechanical check.
4. **Promote.** Candidates seen twice → rules. Procedures that appear in 2+ tasks (notes, specs, handoffs,
   git history) → a how-to skill built with `skill-creator` (structure and a quick validation; full evals
   only for high-value, often-used how-tos). Owner preferences seen in 2+ projects → owner profile,
   Confirmed.
5. **Prune.** Delete what is stale, never used, or does not change behavior ("write clean code").
   Candidates older than ~3 months with one occurrence → delete.
6. **Fit the budgets:**
   | File | Budget |
   |---|---|
   | `AGENTS.md` | ≤150 lines; detail moves to path-scoped rules |
   | One rule | ≤30 lines, one topic |
   | Owner profile, Confirmed | ≤60 lines |
   | Always-on rules (no `paths:`) | Only what applies to nearly every task |
7. **Rebuild the Knowledge index** in `AGENTS.md`: one line per rule and how-to, saying when it applies.
8. **Propose one diff** grouped as: proven · merged · promoted · deleted · new checks · questions.
   Write with "ok"; team files go by PR, personal files directly.

## Counter
When it finishes, reset `AGENTS.md` → Health → learning batches to 0 and set the consolidation date.

## Brakes
Never invent a convention to fill a gap. Never delete a rule the owner ordered without asking. Do not
touch product code. Do not rewrite style for its own sake; keep diffs reviewable.

## Output · Done when
A consolidation report and one diff. Done when every entry is proven or gone, nothing is said twice,
budgets hold, and the index lists everything that exists.
