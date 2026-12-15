# Writing for agents

Rules, how-to skills and `AGENTS.md` are read by a model at the start of work. Write for that reader.

- **One topic per file, one owner per rule.** If two files say the same thing, delete one.
- **Positive and concrete.** "Handlers return errors through `ErrorResponse`" beats "don't return raw
  errors". Add the don't only when the wrong path is tempting.
- **Point, don't paste.** Cite `file:line` of a real example instead of copying a large block. A how-to
  skill is the exception: it carries the template, because the template is the point.
- **Why in one clause.** "…because the mobile client parses this shape" lets the agent handle the edge
  case the rule did not list.
- **Scope with `paths:`** so a frontend rule does not load while editing migrations.
- **No absolutes you do not mean.** "Always" and "never" are for real invariants (security, data loss).
- **No history.** A rule says what is true now. The reason a rule changed lives in git.
- **Short.** A rule over ~30 lines is probably two rules or a how-to skill.

## How-to skill shape
```markdown
---
name: how-to-add-endpoint
description: Adds an HTTP endpoint the way this repo does it. Use when creating or changing an endpoint.
---
# Add an endpoint
1. Route in `src/api/routes.ts` (example: line 40).
2. Handler in `src/api/<domain>/<name>.ts`, copying `src/api/orders/create.ts`.
3. Validate input with the domain schema; map errors with `ErrorResponse`.
4. Prove with a real request (`AGENTS.md` → Commands → Start everything).
Do: <...> · Don't: <...>
Evidence: src/api/orders/create.ts, src/api/users/update.ts · origin: <sha>
```
