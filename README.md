# fsk

A technology-agnostic engineering kit for Claude Code. Six agents (explorer, developer, designer,
DevOps, QA, reviewer), each with its skills attached. Karpathy, Ponytail and I-Have-ADHD are always on,
everywhere. A spec that is the oracle of all work, resource-aware parallelism, proof in the browser, and
a learning loop that turns every task into better rules, skills and a truer `AGENTS.md`.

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

Then two setups, each with its own scope. Either one calls the other when needed:

| Command | Scope | Does |
|---|---|---|
| `/fsk:global-setup` | This machine (`~/.claude`, global tools) | Global rules, owner profile, humanizer, tool checks, personal safety permissions; offers `project-setup` when run inside a repo |
| `/fsk:project-setup` | One repository | Calls `global-setup` if the machine is missing or outdated; writes the knowledge base; on existing code offers the health pass: `prune-tests` → `untangle-codebase` → `knowledge-consolidation` |

Usually you only run `/fsk:project-setup` in each repo. The global rules it makes sure exist in
`~/.claude/rules/` (one "ok"):

| File | Owns |
|---|---|
| `fsk-core.md` | Lanes by risk, gates, verification without waste, routing to agents, learning |
| `karpathy-guidelines.md` | Think before coding, simplicity first, surgical changes, verifiable goals |
| `ponytail.md` | The smallest complete change; the laziness ladder |
| `i-have-adhd.md` | How every reply is shaped: action first, numbered steps, no tangents |

It installs `~/.claude/rules/owner-profile.md` only when missing (it is your learned profile), and
offers `playwright-cli` (Context7 needs no install). It also installs one global skill, [humanizer](https://github.com/blader/humanizer), in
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
| Small | "Add a CPF filter to the client list" | Spec short form in chat → your "ok" → build → verify |
| Spec | "Let tenants share invoices with their accountant" | `spec-writing` (grill until no open question) → your "ok" → `work-orchestration` plans the waves → `product-designer` shapes undecided screens → `software-engineer` builds → `qa-engineer` verifies → `code-reviewer` reviews → `change-delivery` asks before push/PR → `project-learning` |

Risk wins over size: a one-line change to a permission check is Spec.

### The spec is the oracle
Nothing outside the Direct lane is written before the plan exists and you said "ok". The spec
(`spec-writing/references/spec.md`) takes the best of GitHub Spec Kit (prioritized stories, open
questions marked instead of guessed, a readiness gate) and Kiro (EARS acceptance criteria, tasks in
waves), in one file organized by reader:

0 Open questions (must be empty) · 1 Why · 2 Agreement · 3 Decisions with source · 4 Stories and EARS
criteria, edge cases, behavior changes · 5 Design · 6 Files and tasks in waves · 7 QA scenarios ·
8 Done when · 9 Delivery · 10 Sweep · 11 Changelog

Every business rule needs **you** as its source. The code is evidence of what happens today, never the
rule by itself: the agent shows `file:line` and asks.

### Parallel only when the machine can carry it
`work-orchestration` decides inline, one subagent or parallel waves from the task graph, and measures
free memory, swap and load right before each wave. Short on memory or under load → sequential. One app,
one database and one browser per machine; builders may run in parallel, browser verification does not.

### The learning loop
capture → ledger → promote → consolidate.
- Every agent reply ends with `Learned`; `project-learning` turns those and your corrections into one
  batched proposal per task.
- Seen once → `.claude/rules/_candidates.md`; seen twice (or ordered by you) → a rule, a how-to skill
  (built with `skill-creator`) or a line in `AGENTS.md`, whose Knowledge index lists everything that exists.
- How you work across projects goes to `~/.claude/rules/owner-profile.md` (seen in a second project →
  confirmed).
- `knowledge-consolidation` proves every entry against the code, merges, prunes and keeps budgets.

## Agents

Each agent preloads its skills and says when to use each one. Delegation is native: the main session
picks the agent from its description. You can also call one: `@agent-fsk:software-engineer`.

Every agent receives the same delegation packet (Goal · Criteria · Read first · Do not touch · Done
when), has a context budget and a self-check, and answers with the same contract (Status · Done ·
Evidence · Left out · Needs a decision · Learned). Only the skills used on nearly every run are
preloaded; the rest load on demand.

| Agent | Does | Preloaded | On demand |
|---|---|---|---|
| `code-explorer` | Read-only answers with `file:line`; zoom-out maps (runs on Sonnet, low effort) | context-economy | find-docs |
| `software-engineer` | Frontend, backend and database | context-economy · test-strategy | schema-evolution · architecture-decisions · bug-diagnosis · system-observability · security-audit · find-docs · playwright-cli |
| `product-designer` | UI, UX, visual design, design system, UI copy | impeccable · humanizer | context-economy · playwright-cli |
| `devops-engineer` | CI, containers, environments, deploy, observability | release-safety · context-economy | system-observability · security-audit · architecture-decisions · bug-diagnosis · find-docs |
| `qa-engineer` | Blind verification against the criteria | change-verification · playwright-cli | test-strategy · bug-diagnosis |
| `code-reviewer` | Read-only review against spec and rules | code-review | architecture-decisions · schema-evolution · security-audit · find-docs |

The main session keeps `spec-writing`, `spec-execution`, `project-bootstrap`, `work-orchestration`, `change-delivery`, `project-learning`,
`knowledge-consolidation`, `global-setup`, `project-setup`, `prune-tests`, `untangle-codebase`, and the
commands `/fsk:handoff` and `/fsk:zoom-out`.

## Skills

The kit's own skills follow one pattern: **object-practice**. Agents follow **area-role**. Upstream
skills keep their original names so you recognize them and can update them.

| Skill | When |
|---|---|
| `global-setup` | Once per machine and after kit updates (project-setup calls it when needed) |
| `project-setup` | Once per project; read-only on existing code until "ok"; offers the health pass |
| `project-learning` | Automatically, when something durable shows up; writes only with "ok" |
| `context-economy` | Before reading code or calling an MCP server |
| `spec-writing` | Before any non-Direct work: the spec that becomes the oracle (readiness checked by a script) |
| `spec-execution` | After the spec's "ok": task state, commits, resume, fix loop (2 rounds), follow-ups |
| `project-bootstrap` | A new product from zero: product, stack decision, first slice deployed |
| `work-orchestration` | Before launching subagents: inline, one, or parallel waves in worktrees, by available memory (a script measures it) |
| `knowledge-consolidation` | After structural deliveries, every ~10 tasks, or when the base grows |
| `test-strategy` | Writing, planning or running tests; eval suites for model features; the regression net |
| `change-verification` | Closing any change: browser > API > integration |
| `code-review` | Before your review and before delivery |
| `bug-diagnosis` | Something broke |
| `architecture-decisions` | A structural choice, a new dependency or module |
| `schema-evolution` | Schema, data or query changes |
| `release-safety` | Build, CI, environments, deploy, budgets as gates, dependency hygiene |
| `system-observability` | Logs, metrics, traces, health checks, objectives, alerts, runbooks, read-only production investigation |
| `security-audit` | Attack surface, threat model, hunt by class, independent disproof, root fix with an attack test |
| `loop-engineering` | Work aimed at a target: ratchet, fix until green, drain, sweep, watch, guard, explore, converge |
| `change-delivery` | Commits, branch, PR, in the team's format |
| `impeccable` (upstream) | Design: shape, critique, audit, polish, typeset, layout, animate, design system |
| `prune-tests` (upstream) | Health pass step 1, or when you ask: deletes tests that guard no behavior |
| `untangle-codebase` (upstream) | Health pass step 2, or when you ask: a full refactor so agents read less and break less |
| `playwright-cli` (upstream) | Driving the browser for proof; snapshots stay on disk |
| `find-docs` (upstream, Context7) | Current library and framework docs instead of memory |
| `skill-creator` (upstream) | Building how-to skills during learning and consolidation |
| `handoff` (upstream) | You run it: a handoff document for a fresh session |
| `zoom-out` (upstream) | You run it: a map of the area one level up |

## Upstream content

Pinned in `vendor.json`, shipped with their licenses. Text unchanged apart from a one-line fsk note at
the top of each global rule and the frontmatter adjustments listed in `vendor.json` → `modified`.

| Name | Source | License | Ships as |
|---|---|---|---|
| karpathy-guidelines | forrestchang/andrej-karpathy-skills | MIT | Global rule |
| ponytail | DietrichGebert/ponytail | MIT | Global rule |
| i-have-adhd | ayghri/i-have-adhd | MIT | Global rule |
| impeccable | pbakaus/impeccable | Apache-2.0 | Skill (without its hooks and agents; reviewer steps run inline) |
| untangle-codebase | caldoai/skills (Maze) | MIT | Skill (description adjusted so project-setup can run it after your "ok") |
| prune-tests | caldoai/skills (Maze) | MIT | Skill (description adjusted: runs only when asked or accepted) |
| humanizer | blader/humanizer | MIT | Global skill in `~/.claude/skills/` |
| playwright-cli | microsoft/playwright-cli | Apache-2.0 | Skill (needs `npm i -g @playwright/cli` or a local Playwright) |
| find-docs | upstash/context7 | MIT | Skill (runs `npx ctx7@latest`) |
| skill-creator | anthropics/skills | Apache-2.0 | Skill |
| handoff | mattpocock/skills | MIT | Skill (command) |
| zoom-out | mattpocock/skills | MIT | Skill (command; removed upstream, pinned at the last commit that had it) |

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
