# Migrating from older instructions

Run when `project-setup` finds instructions from earlier kits or tools. Rule: **read, classify, move
what is still true, drop what contradicts fsk, show the diff, change with "ok".** Old files are removed
or archived only after the migration.

## What to look for
| Found | Usually is | Do |
|---|---|---|
| A block delimited by `plumb` markers in `AGENTS.md` or `CLAUDE.md` | The Plumb kit: "write tests first", "run tests and lint even for a typo", evidence rules | Remove the block with "ok". Behavior comes from `fsk-core` (SDD, proportional proof, one full suite at the end) |
| `context/`, `howtos/`, `docs/specs/` from a harness | Project knowledge in the old format | Conventions with 2+ examples → `.claude/rules`; repeatable procedures → `how-to-*` skills; gotchas → rules with `paths:`; specs stay where they are and `AGENTS.md` points there |
| Pointers to a personal notes vault (for example `~/vault/...`) | Knowledge outside the repo, invisible to teammates and subagents | Bring what is project knowledge into the repo; owner-wide preferences go to the owner profile; remove the pointer |
| `fullstack-skills-kit` or `fsk-*` skills copied into the repo or `~/.claude/skills` | An earlier version of this kit | Retire them (`global-setup` does it for the machine); keep only project-specific content |
| `.cursor/rules`, `.github/copilot-instructions.md`, `GEMINI.md` | Other tools' instructions for the same team | Read as evidence; do not delete (the team still uses them); do not duplicate their content into `AGENTS.md` |
| `CLAUDE.md` with real content | Team conventions | Move into `AGENTS.md` or rules, leave `@AGENTS.md` |
| Instructions that name a missing path, command or skill | Dead text | Drop, and say so in the diff |

## Classify each statement
1. **Still true** (the code or config proves it) → keep, move to its destination, cite evidence.
2. **True but personal** → owner profile or a `.local` rule.
3. **Contradicts fsk** (tests first; tests for trivial edits; rerun everything; ask approval for reading
   code) → drop, one line in the diff saying why.
4. **Unverifiable** → question to the owner, never silently kept.

## After migrating
Update `AGENTS.md` → Knowledge index, record the migration in the first `project-learning` batch, and
check no instruction is now stated twice.
