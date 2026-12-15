# <Project name>

<One sentence: what the product does and for whom.>

> Works with the fsk kit. Rules for every task: `~/.claude/rules/fsk-core.md`. Project rules:
> `.claude/rules/`. Recurring tasks done our way: `.claude/skills/how-to-*`.

## Stack
<Language/runtime · framework · database · queue · hosting — one line each, only what exists.>

## Commands (validated <YYYY-MM-DD>)
| Need | Command |
|---|---|
| Install | `<cmd>` |
| Start everything | `<cmd>` (ready when `<health check>`) |
| Seed / test user | `<cmd>` · `<user>` |
| Test one thing | `<cmd> <target>` |
| Full suite (end only) | `<cmd>` |
| Build | `<cmd>` |
| Logs | `<where>` |

## Map
| Domain | Entry | Central files | Reference feature to copy |
|---|---|---|---|
| <domain> | `<path>` | `<path>`, `<path>` | `<path>` |

## Environments
Where the app runs and what an agent may do there. Real data = agents never write, never capture personal data.
| Environment | URL / how to reach | Data | Agents may |
|---|---|---|---|
| local | `<url>` | <seed | real data via X!> | <everything | read only> |
| staging | `<url>` | <test> | <deploy only with ok> |
| production | `<url>` | real | <read-only checks after a deploy, with ok> |
- Test login: <the sanctioned route, e.g. seed user created by `<cmd>`; never a credential in a file>
- Evidence is kept in `<path>`, outside git, without personal data.

## Tools
- Browser proof: <`playwright-cli` | `npx playwright cli` | none: API + manual script>
- Library docs: <`npx ctx7@latest` | none>
- Code navigation: <LSP / code graph tool, if any>

## Knowledge
One line per rule and how-to, so agents know what exists without loading it. Kept true by
`project-learning`; rebuilt by `knowledge-consolidation`.
| Entry | Applies when |
|---|---|
| `.claude/rules/<topic>.md` | <when> |
| `how-to-<task>` | <when> |

## Health
- Tests pruned: <date | never | declined> · Codebase untangled: <date | never | declined> · Knowledge consolidated: <date>
- Learning batches since last consolidation: 0 (consolidate at 10)

## Do not read
<Generated code, vendored code, lockfiles, build output, large fixtures.>

## Critical journeys
<Login, plus the 3–5 flows that sustain the product. These get proven before any release.>

## Delivery flow
- Branch: `<type>/<slug>` from `<base>` · Merge: <squash|merge> by <who>
- After merge: <deploy trigger and who watches> · Smoke: <critical journeys in production> · Migrations: <backup before; who applies>
- Follow-ups go to: <`docs/follow-ups.md` | GitHub issues | tracker>
- Commits: <convention, with an example from git log>
- PR: <template path or format> · Specs live in `<path>`

## Approvals
<What needs the owner's "ok" beyond the core gates, and what never does.>

## Vocabulary
| Term | Meaning here |
|---|---|
| <term> | <meaning> |
