# fsk

A technology-agnostic engineering kit for Claude Code. Seven role agents, each with the skills it needs
attached, a spec-driven flow, proof in the browser, and a project knowledge base that gets sharper every
session.

**The kit defines behavior, never technique.** Nothing in it knows your framework, database or host.
What is specific to a project (commands, conventions, how a DTO is written there) lives in that
project's `AGENTS.md` and `.claude/rules`, written by setup and kept true by learning.

Business roles (marketing, sales, support, legal, finance, data) live in a separate kit:
[fbk](https://github.com/KauaLealz/fbk).

## Install

In Claude Code:

```
/plugin install KauaLealz/fsk
```

From a shell: `claude plugin install fsk --marketplace KauaLealz/fsk`.

Then, once per project:

```
/fsk:project-setup
```

The first run also installs the always-on core rules in `~/.claude/rules/fsk-core.md`. Running it again
audits drift and changes nothing that is still true.

## How work flows

The main session is the tech lead. It sizes every request and picks the lightest safe lane:

| Lane | Example | What happens |
|---|---|---|
| Answer | "Where is the invoice total computed?" | An answer. No skill, no agent, no file |
| Direct | "Make the save button green" | Changed, checked where the user sees it, one-line report |
| Small | "Add a CPF filter to the client list" | 3–6 criteria in chat → build → verify |
| Spec | "Let tenants share invoices with their accountant" | `spec-writing` → your "ok" → agents build → `qa-engineer` verifies → `code-reviewer` reviews → `change-delivery` asks before push/PR |

Risk wins over size: a one-line change to a permission check is Spec.

Always on, in every lane: smallest complete change, cheap navigation, only touched tests while working
and the full suite once at the end, proof before "done", nothing leaves the machine without your "ok".

## Agents

Each agent preloads its skills and says when to use each one. Delegation is native: the main session
picks the agent from its description. You can also call one: `@agent-fsk:backend-engineer`.

| Agent | Does | Skills attached |
|---|---|---|
| `backend-engineer` | Endpoints, services, jobs, integrations | context-economy · architecture-decisions · test-strategy · bug-diagnosis |
| `frontend-engineer` | Screens, components, state, forms | context-economy · interface-design · test-strategy · bug-diagnosis |
| `database-engineer` | Schema, migrations, queries, data fixes | context-economy · schema-evolution · architecture-decisions |
| `infra-engineer` | CI, containers, environments, deploy config, observability | context-economy · release-safety · architecture-decisions |
| `ui-designer` | Visual direction, UX, states, design system | interface-design · context-economy |
| `qa-engineer` | Blind verification against the criteria | change-verification · test-strategy |
| `code-reviewer` | Read-only review against spec and rules | code-review · architecture-decisions |

The main session keeps `spec-writing`, `change-delivery`, `project-learning` and `project-setup`.

## Skills

Names follow one pattern: **object-practice**. Agents follow **area-role**.

| Skill | When |
|---|---|
| `project-setup` | You run it once per project; read-only on existing code |
| `project-learning` | Automatically, when something durable shows up; writes only with "ok" |
| `context-economy` | Before reading code or calling an MCP server |
| `spec-writing` | Spec-lane work: interview, agreement, criteria, attack plan |
| `test-strategy` | Writing, planning or running tests |
| `change-verification` | Closing any change: browser > API > integration |
| `code-review` | Before your review and before delivery |
| `bug-diagnosis` | Something broke |
| `architecture-decisions` | A structural choice, a new dependency or module |
| `interface-design` | Anything the user sees |
| `schema-evolution` | Schema, data or query changes |
| `release-safety` | Build, CI, environments, deploy |
| `change-delivery` | Commits, branch, PR, in the team's format |

## What setup writes in a project

```
AGENTS.md                   the map (stack, validated commands, domains, journeys, delivery flow)
CLAUDE.md                   @AGENTS.md
.claude/settings.json       approvals: push, PR, merge ask; force-push and .env reads denied
.claude/rules/<topic>.md    conventions with evidence; *.local.md for personal ones
.claude/rules/_candidates.md
.claude/skills/how-to-*     recurring tasks done the project's way (born from 2+ real examples)
```

## Develop

```
node --test tests/*.test.mjs
claude plugin validate ./plugin
```

The tests enforce the naming pattern, agent → skill links, references and vendor neutrality.

## Lineage

Evolved from [fullstack-skills-kit](https://github.com/KauaLealz/fullstack-skills-kit) (its curated v1:
project knowledge base, project learning, surgical testing). See `NOTICE.md`.

MIT license.
