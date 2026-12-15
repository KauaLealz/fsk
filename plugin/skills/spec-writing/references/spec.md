# Spec template: the oracle

One file per piece of work, written before any code. While the work runs it is the single source of
truth: agents build from it, QA verifies against it, review compares to it, delivery closes it.

Built from the strongest ideas of the main spec builders, kept to our essence:
- GitHub Spec Kit: prioritized, independently testable user stories; open questions marked instead of
  guessed; measurable success criteria; a readiness checklist before planning.
- Kiro: acceptance criteria in EARS (WHEN … THE SYSTEM SHALL …), traceable from requirement to task to
  test; tasks grouped into waves that can run in parallel.
- fsk: lanes by risk, the owner decides business rules, proof in the browser, one file organized by
  reader, a change policy so the spec never bends to fit the code.

Small work uses the short form (section "Short form" at the end). If the team already has a spec or RFC
format, use it and add what is missing.

```markdown
# <Title>
**Status:** draft · awaiting ok · approved <date> · building · verifying · done
**Lane:** Spec · **Type:** <feature|ui|data|refactor|mass|bug|infra|spike> · **Risk:** <high|medium|low>

## 0. Open questions
Must be empty before "ok". Each one is decided by the owner, never by the agent.
- [ ] Q1 <question, anchored in today's behavior (`file:line`)> · options: A <consequence> / B <consequence> · recommended: A

## 1. Why
- **Problem:** <what hurts, for whom, with evidence (ticket, data, owner's words)>
- **Outcome:** <what is true when this is done, from the user's point of view>
- **Out of scope:** <what this deliberately does not do>

## 2. Agreement
<The request echoed in plain language and confirmed by the owner on <date>. A person who never saw the
conversation understands what will be built.>

## 3. Decisions
| ID | Decision | Why | Source | Rejected |
|---|---|---|---|---|
| D1 | <decision> | <reason> | owner <date> | <alternative and why not> |
Source is one of: **owner <date>** (required for every business rule) · **code** (`file:line`, a fact
about today, confirmed by the owner when it is a business rule) · **repo rule** (`.claude/rules/x.md`) ·
**standard** (security, law, platform constraint, with link).

## 4. Behavior
### Stories (priority order; each one can be built and proven alone)
- **S1 (P1)** As <who>, I <do what>, so that <value>.
### Acceptance criteria (EARS)
| ID | Story | Criterion | Proof channel | Durable test |
|---|---|---|---|---|
| AC1 | S1 | WHEN <trigger> THE SYSTEM SHALL <observable response> | browser | no |
| AC2 | S1 | IF <unwanted condition> THEN THE SYSTEM SHALL <response> | API | yes: permission |
EARS patterns: `THE SYSTEM SHALL …` (always) · `WHEN <event> …` · `WHILE <state> …` ·
`IF <unwanted condition> THEN …` · `WHERE <feature is present> …`. One observable behavior per line.
### Edge cases
<empty, invalid, duplicate, concurrent, limits, permission denied, another tenant, slow network>
### Behavior changes
| Before | After | Authorized by |
|---|---|---|
| <today> | <after> | D1, AC1 |
Anything outside this table is unauthorized.
### Measurable quality (only what matters here)
<e.g. "list of 10k rows renders in < 1 s", "no new query per row">

## 5. Design
- **Approach:** <how, in a paragraph> · **Copy from:** `<reference feature path>`
- **Data and contracts:** <entities, schema changes (expand → migrate → contract), API or event changes: additive or breaking>
- **Who calls / what breaks:** `file:lines`
- **Likely failure modes:** <the 2–3 most likely ways this breaks>

## 6. Plan
### Files
| File | Change | Task |
|---|---|---|
| `src/…` | create · modify · delete | T1 |
**Do not touch:** <looks related, is out of scope>
### Tasks
| T | What | Files | Depends on | Covers | Agent | Wave | Verify | State |
|---|---|---|---|---|---|---|---|---|
| T1 | <vertical slice> | `src/…` | — | AC1, AC2 | software-engineer | 1 | AC1 in browser | pending |
Tasks in the same wave touch disjoint files and share no state; how many run at once is decided by
`work-orchestration` at run time, from the machine's free resources.

## 7. Verification (QA)
- **Setup:** <seed, test user, data, how to reach the screen or endpoint>
- **Scenarios:**
  | AC | Given | When | Then (observe) |
  |---|---|---|---|
  | AC1 | <state> | <action> | <screen, network, persisted state> |
- **Required negatives:** <auth, permission, tenant, input>
- **Regression:** <critical journeys from AGENTS.md this change touches>

## 8. Done when
- [ ] Every AC observed in its channel, negatives included (evidence in `evidence/`)
- [ ] Review with no "blocks"; full suite green once (or CI)
- [ ] `AGENTS.md` and rules updated if structure changed
- [ ] <anything specific to this work: docs, migration applied in staging, owner demo>

## 9. Delivery
<Deploy order, migration and rollback, flag, announcement. Or "nothing special".>

## 10. Sweep
- <dimension> · no impact because <reason>

## 11. Changelog
- <date> <what changed> · <why> · approved: <"ok" | additive, recorded>
```

## Readiness gate (before asking for "ok")
- Open questions: none left.
- Every business rule in Decisions has `owner` as its source.
- Every AC is in EARS, observable from outside, mapped to a story, and has a proof channel.
- Every AC is covered by at least one task, and every task covers at least one AC.
- The file list is complete; Do not touch is written.
- Every QA scenario maps to an AC; negatives exist for auth, permission, tenant and input.
- Done when is a checklist someone else could tick.

## Change policy
Before "ok": free. While building: additive clarification → edit + changelog; a different approach with
the same behavior → `notes.md`; a change to criteria, scope or behavior → stop, back to Open questions,
new "ok". During verification and review: never edit the spec to make the code pass. After delivery:
frozen; new work is a new spec.

## Short form (Small lane, in the chat or a short file)
```
Why: <one line>                Decisions: <D1 … with source>
AC: <2–6 EARS lines>           Files: <list>
QA: <how each AC is observed>  Done when: <checklist>
Open questions: none
```
