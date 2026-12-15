# Project layout

What `project-setup` creates and `project-learning` maintains. Everything technical about a project
lives here, never in the kit.

```
AGENTS.md                      Map, under 150 lines: stack, commands, tools, knowledge index, map,
                               do-not-read, journeys, delivery flow, approvals, vocabulary
CLAUDE.md                      Only "@AGENTS.md". Also next to every nested AGENTS.md (a package with its own
                               commands), so it is not hidden by the root CLAUDE.md
CLAUDE.local.md                Team repo overlay: the owner's personal copy of the knowledge base
                               (excluded through .git/info/exclude)
.claude/
  settings.json                Team permissions (ask / deny). Personal ones: settings.local.json
  rules/
    <topic>.md                 One convention per file, with evidence and origin sha.
                               "paths:" frontmatter when it applies to part of the tree
    <topic>.local.md           Personal, gitignored
    _candidates.md             Seen once; promoted on the second occurrence
  skills/
    how-to-<task>/SKILL.md     A recurring task done our way: concrete template, where it lives,
                               do and don't. Born after 2+ real examples
<specs dir>/<slug>/            Default .claude/specs/<slug>/ unless the repo already has a place
  spec.md                      The contract: decisions, criteria, plan, task state, changelog
  evidence/                    Screenshots, outputs, captures
```

## Where knowledge goes
| Kind | Destination |
|---|---|
| Team convention | `.claude/rules/<topic>.md` (versioned, enters by PR) |
| Personal preference in this repo | `.claude/rules/<topic>.local.md` |
| The owner's way, every project | `~/.claude/rules/owner-profile.md` (Seen in one project → Confirmed on the second) |
| Recurring procedure | `.claude/skills/how-to-<task>/` |
| Routing fact (a file moved, a new command) | `AGENTS.md` |
| Something a tool can enforce | A linter, CI or git-hook check, not prose |
| A decision for one piece of work | The spec's Decisions section |

## Rule file shape
```markdown
---
paths:
  - "src/api/**"
---
# API errors
Every handler returns errors through `ErrorResponse` (src/api/errors.ts:12).
- Do: map domain errors in the handler. Don't: throw raw exceptions to the client.
Evidence: src/api/orders.ts:40, src/api/users.ts:88 · origin: 3f2a1c9
```

## Precedence
Project → user (`~/.claude/rules`) → kit default. The project always wins; when it differs from the
kit, say so once.
