# fsk

A technology-agnostic engineering kit for Claude Code. Five agents (developer, designer, DevOps, QA,
reviewer), each with its skills attached. Karpathy, Ponytail and I-Have-ADHD are always on, everywhere.
A spec-driven flow with proof in the browser, and a project knowledge base that gets sharper every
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

The first run installs the global rules in `~/.claude/rules/` (one "ok"):

| File | Owns |
|---|---|
| `fsk-core.md` | Lanes by risk, gates, verification without waste, routing to agents, learning |
| `karpathy-guidelines.md` | Think before coding, simplicity first, surgical changes, verifiable goals |
| `ponytail.md` | The smallest complete change; the laziness ladder |
| `i-have-adhd.md` | How every reply is shaped: action first, numbered steps, no tangents |

It also installs one global skill, [humanizer](https://github.com/blader/humanizer), in
`~/.claude/skills/humanizer/`: any prose a person reads outside the chat (PR descriptions, docs, release
notes, UI copy, emails) goes through it.

Rules in `~/.claude/rules/` load in every session and in every subagent, so every agent that writes code
or tests works under them without preloading anything. Running setup again audits drift and changes
nothing that is still true.

## How work flows

The main session is the tech lead. It sizes every request and picks the lightest safe lane:

| Lane | Example | What happens |
|---|---|---|
| Answer | "Where is the invoice total computed?" | An answer. No skill, no agent, no file |
| Direct | "Make the save button green" | Changed, checked where the user sees it, one-line report |
| Small | "Add a CPF filter to the client list" | 3–6 criteria in chat → build → verify |
| Spec | "Let tenants share invoices with their accountant" | `spec-writing` → your "ok" → `product-designer` shapes the screens if undecided → `software-engineer` builds → `qa-engineer` verifies → `code-reviewer` reviews → `change-delivery` asks before push/PR |

Risk wins over size: a one-line change to a permission check is Spec.

## Agents

Each agent preloads its skills and says when to use each one. Delegation is native: the main session
picks the agent from its description. You can also call one: `@agent-fsk:software-engineer`.

| Agent | Does | Skills attached |
|---|---|---|
| `software-engineer` | Frontend, backend and database: screens, endpoints, services, schema, migrations | context-economy · architecture-decisions · schema-evolution · test-strategy · bug-diagnosis |
| `product-designer` | UI, UX, visual design, design system | impeccable · context-economy · humanizer |
| `devops-engineer` | CI, containers, environments, deploy config, observability | context-economy · release-safety · architecture-decisions · bug-diagnosis |
| `qa-engineer` | Blind verification against the criteria | change-verification · test-strategy |
| `code-reviewer` | Read-only review against spec and rules | code-review · architecture-decisions |

The main session keeps `spec-writing`, `change-delivery`, `project-learning`, `project-setup` and
`untangle-codebase`.

## Skills

The kit's own skills follow one pattern: **object-practice**. Agents follow **area-role**. Upstream
skills keep their original names so you recognize them and can update them.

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
| `schema-evolution` | Schema, data or query changes |
| `release-safety` | Build, CI, environments, deploy |
| `change-delivery` | Commits, branch, PR, in the team's format |
| `impeccable` (upstream) | Design: shape, critique, audit, polish, typeset, layout, animate, design system |
| `untangle-codebase` (upstream) | You run it: a full refactor so agents read less and break less |

## Upstream content

Pinned in `vendor.json`, shipped with their licenses, text unchanged apart from a one-line fsk note at
the top of each global rule.

| Name | Source | License | Ships as |
|---|---|---|---|
| karpathy-guidelines | forrestchang/andrej-karpathy-skills | MIT | Global rule |
| ponytail | DietrichGebert/ponytail | MIT | Global rule |
| i-have-adhd | ayghri/i-have-adhd | MIT | Global rule |
| impeccable | pbakaus/impeccable | Apache-2.0 | Skill (without its hooks and agents; reviewer steps run inline) |
| untangle-codebase | caldoai/skills (Maze) | MIT | Skill |
| humanizer | blader/humanizer | MIT | Global skill in `~/.claude/skills/` |

Impeccable downloads its engine from GitHub releases on first use; without it, it reads `PRODUCT.md` and
`DESIGN.md` directly.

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

The tests enforce the naming pattern, agent → skill links, references, vendor neutrality of the kit's
own skills, and pinned, licensed upstream content.

## Lineage

Evolved from [fullstack-skills-kit](https://github.com/KauaLealz/fullstack-skills-kit) (its curated v1:
project knowledge base, project learning, surgical testing). See `NOTICE.md`.

MIT license for the kit's own files; upstream files keep their licenses.
