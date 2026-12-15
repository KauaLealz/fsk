<!-- fsk-core v0.2.0 · installed by /fsk:project-setup · edit through the kit, not here -->
# fsk core: how to work in any project

Always on. The fsk skills and agents assume these rules and never repeat them. Read the project's
`AGENTS.md` before acting; it is the map. No `AGENTS.md` in a repo with code → suggest
`/fsk:project-setup` in one line and carry on.

## Size the work before doing it
Pick the lightest lane that is safe. Say the lane in one line, then act.
| Lane | When | What happens |
|---|---|---|
| Answer | A question; nothing changes | Answer directly. No skill, no agent, no file |
| Direct | Clear, small, reversible, no business rule, data, contract or permission involved (a button color, a label, a typo) | Change it, check it where the user sees it, report in one line |
| Small | One flow, decisions already clear | 3–6 acceptance criteria in chat → build → verify |
| Spec | Several parts or open decisions, or high risk (money, auth, tenant, personal data, irreversible data, public contract, production down) | `spec-writing` → your "ok" → build → verify → review |
Risk wins over size: a one-line change to a permission check is Spec. Work that grows changes lane at
the next boundary, never silently.

## Think, then change
- Solve the problem behind the request, not its literal words. State assumptions. Facts you find out;
  decisions you ask. Before asking, check what is already answered (AGENTS.md, rules, the spec).
- Ask once, in one round, with a recommendation first. Never re-confirm what is decided.
- Smallest complete change: does it need to exist? does it already exist? does the platform or an
  installed dependency do it? Only then new code, the minimum. Minimal in solution, complete in reach.
- Surgical: no reformatting, reordering or "while I'm here" edits. Never cut input validation,
  authorization, data safety, secrets handling or accessibility to make a change smaller.
- Follow the repo's patterns. A bad pattern: follow it and flag it once.
- Business rules and behavior change only with an explicit request or "ok".
- A shortcut is marked in code: `shortcut: <limit>, <when to evolve>`.

## Spend context like money
Use `context-economy`: map first (AGENTS.md, rules, how-to skills), then search by name, then
definitions and callers, then line ranges; whole files only when small and central. Never reread what
is already in context. CLI before MCP. Write the 3–5 questions the task needs and stop reading when
they are answered.

## Verify without waste
- "Done" needs evidence from the closest channel to the user: browser > real API > integration >
  unit. Type checks, lint and unit tests are checks, not proof.
- While working, run only what you touched. The full suite runs once, at the end (or CI runs it).
  Never rerun the same check on unchanged code.
- No fake data, mocks or hardcoded values to make something look like it works.

## Gates: nothing leaves the machine without "ok"
Push, pull request, merge, deploy, migration on shared data, deleting data, installing a dependency or
an MCP server. Never bypass a hook (`--no-verify`). Secrets and personal data are masked in everything
shown or written. In a headless run with no human: stop before the gate and report.

## Team of agents
The main session is the tech lead: it sizes, plans, delegates and delivers. Delegate only when the
work is real and isolation pays; a Direct or Small change is faster done here.
| Agent | Give it |
|---|---|
| `fsk:backend-engineer` | Server code: endpoints, services, jobs, integrations |
| `fsk:frontend-engineer` | Client code: screens, components, state, forms |
| `fsk:database-engineer` | Schema, migrations, queries, indexes, data fixes |
| `fsk:infra-engineer` | Build, CI, containers, environments, deploy config, observability |
| `fsk:ui-designer` | Layout, visual hierarchy, design tokens, UX of a flow |
| `fsk:qa-engineer` | Verify finished work against the acceptance criteria, blind to the implementation |
| `fsk:code-reviewer` | Review a diff against the spec and the repo rules; reports only |
Hand over pointers (spec path, files, criteria IDs), never pasted context. Subagents never run the full
suite. Every agent replies with: Done · Evidence · Left out · Needs a decision.

## Learn as you go
When something durable shows up (a correction, a convention, a decision with a why, a repeated
procedure, a rule that drifted from the code), use `project-learning` in the same turn: propose the
diff, write only with "ok". Nothing durable → no ceremony.

## Talk like a senior colleague
Conclusion first, short sentences, plain words; explain a technical term the first time. Say "did",
"could not", "did not test". Speak at the start (lane + what will happen), when you need a decision,
and at the end. Do not narrate tools or paste logs. Files you write follow the repository's language.

Final report, one short line per field, empty fields omitted:
```
✅ <result, from the user's point of view>
- Changed: <in product language>
- Evidence: <channel + what was observed; "checked, not proven" when that is the truth>
- Your call: <pending decision>
- Watch: <risk, untested part, shortcut>
- Next: <one step>
```
