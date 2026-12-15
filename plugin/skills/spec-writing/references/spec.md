# Spec template

Organized by reader: each agent opens its section and finds everything it needs. Small work uses
Essence + Build + Verify in half a screen. If the team already has a spec/RFC format, use it and add
what is missing.

```markdown
# <Title>
**Lane:** Spec · **Type:** <feature|ui|data|refactor|mass|spike|infra|docs> · **Risk:** <high|medium|low>

## Essence
**Agreement (confirmed <date>):** <the understanding echoed and approved, in plain language>
**Acceptance criteria** (observable from outside; unhappy paths when risk ≥ medium):
- [ ] C1 <behavior> · expected: <business outcome> · channel: <browser|API|persisted state> · durable test: <yes|no>

## Build
| Slice | Files : where | Approach | Why | Copy from | Agent | State |
|---|---|---|---|---|---|---|
| 1 | `src/…:lines` | <how> | <why> | `example:lines` | <main|software-engineer|product-designer|devops-engineer> | pending |
- **Order:** <1 → 2; 3 in parallel> · **Interfaces:** <signatures when defined>
- **Do not touch:** <looks related, is out of scope> · **Run:** AGENTS.md → Commands

## Verify
- **Setup:** <seed, test user, data, how to reach the screen/endpoint>
- **Script per criterion:** C1 → <exact steps> → <what to observe: screen, network, persisted state>
- **Required negatives** (auth, permission, tenant, input): <which>
- **Likely failure modes:** <the 2–3 most likely ways THIS change breaks>

## Review
| Before | After | Authorized by |
|---|---|---|
| <behavior today> | <behavior after> | C1 |
Anything outside this table is unauthorized.
- **Where to look:** <risky spots> · **Callers / what breaks:** `file:lines`
- **Contracts:** <API, event, schema; additive or breaking>

## Delivery
- **Data:** <migration? deploy order? rollback?> · **Flag / rollout:** <if any>
- **Done when:** <this work's definition of done> · **Ticket:** <link>

## Decisions
- <decision> · <why> · <becomes a rule? which>

## Sweep (dimensions dismissed, with reason)
- <dimension> · no impact because <reason>

## Changelog (every change after "ok")
- <date> <what changed> · <why> · approved: <"ok" | additive, recorded>
```

Rules: a criterion is observable from outside and its expected value comes from the business, never
recomputed from the implementation. A decision without a why is not a decision. Sections carry content,
not "see above".
