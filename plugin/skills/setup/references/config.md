# `.fsk/config.json`, field by field

Single source of the kit's settings in a project. The hooks, `scaffold.mjs` and the agents read it. After changing anything under `approvals` or `verify.commands`, run `scaffold.mjs` again so the permissions in `.claude/settings.json` follow.

| Field | Values | What it does |
|---|---|---|
| `project.name` | text | Name used in messages and in `CLAUDE.md`. |
| `project.stage` | `idea`, `building`, `launched` | Helps decide which business roles to turn on. |
| `approvals.open_pr` | `ask`, `free` | `ask`: Claude Code asks for confirmation before `gh pr create`. |
| `approvals.push` | `free`, `ask` | `free`: pushing work branches is free; pushing the default branch always asks. `ask`: every push asks. |
| `approvals.merge` | `owner`, `agent_after_ok` | `owner`: `gh pr merge` is denied, merging is yours. `agent_after_ok`: it asks. |
| `approvals.deploy_production` | `ask`, `free` | With `ask`, the commands in `deploy_patterns` ask for confirmation. |
| `approvals.deploy_patterns` | list of Bash rules | The project's deploy commands, e.g. `vercel --prod *` or `railway up *`. |
| `approvals.outbound_messages` | `ask`, `free` | Customer replies, emails, posts. Behavioral rule: agents return drafts and wait for the ok. |
| `approvals.price_changes` | `ask` | Price changes always go through the owner. |
| `approvals.destructive_migrations` | `ask` | Dropping a column, table or data always goes through the owner. |
| `backlog.type` | `markdown`, `github`, `projpro` | Where bugs and tasks become items. |
| `backlog.ref` | path, `owner/repo` or board id | Destination within the chosen type. |
| `verify.base_url_local` | URL | Where the app runs locally. |
| `verify.base_url_staging` | URL | Test environment, if any. |
| `verify.dev_command` | command | How to start the app locally. |
| `verify.commands.*` | command | The project's typecheck, lint, affected tests and full suite. Added to the allowed commands and recognized by the repeat guard. |
| `verify.full_suite` | `local`, `ci` | `local`: the full suite runs once before the owner's review. `ci`: only CI runs it. |
| `verify.repeat_guard` | `true`, `false` | Turns on the hook that blocks the same check on the same code state. |
| `verify.patterns` | list of regex | Verification commands beyond those the hook already recognizes. |
| `roles.growth`, `roles.sales`, `roles.support` | `true`, `false` | Active business roles. Turning one on installs that role's skills. |
| `design.impeccable` | `true`, `false` | Whether Impeccable is installed; the `designer` agent then uses its commands. |
| `stack` | list of text | What setup detected, e.g. `["nextjs", "postgres", "stripe"]`. |
| `kit.repo_path` | path | Local clone of the kit. With it, the `maintainer` proposes universal changes there. |
| `kit.github` | `owner/repo` or empty | The kit's GitHub repo (default `KauaLealz/fsk`). With it, the project declares the marketplace and plugin in `.claude/settings.json` so it works in cloud sessions too. |

## Forcing a repeated check

The repeat guard blocks the same test, typecheck or lint command when nothing changed in the code since the last run. If something outside the code changed (database, environment variable, external service), prefix the command with `FSK_FORCE=1`:

```bash
FSK_FORCE=1 npm test
```

What counts as "the code": everything tracked or untracked by git, except Markdown files, `specs/`, `business/`, `docs/` and `.fsk/`.
