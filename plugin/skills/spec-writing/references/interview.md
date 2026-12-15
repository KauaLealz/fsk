# Interview: grill until clear, never more

The goal is zero open questions with the fewest, sharpest rounds. A shallow interview asks two obvious
questions and starts guessing; an exaggerated one asks what the code or the map already answers.

## Code is evidence, not the rule
The code tells you what the system does today. It does not tell you what the business wants.
- A business rule (who can do what, how much, when, what is valid, what happens on failure) is decided
  by the owner. Present what the code does as a fact with `file:line` and ask whether that is the rule:
  "Today a cancelled order keeps its invoice (`orders/service.ts:88`). Should it stay that way?"
- Technical facts (where things live, how they connect, which library is used) you find out yourself;
  they never become questions.
- A business rule inferred from code and written into a spec without the owner's confirmation is a
  defect in the spec.

## When to grill
Any doubt that would change scope, a business rule, data, a contract, security or how the result is
proven. A doubt that changes nothing, or is cheap to redo, is not a question: decide, record it in
Decisions with source and move on.

## How
1. **Check first:** rules, `AGENTS.md` vocabulary, earlier specs' Decisions, the owner profile. The
   same question is never asked twice; a lost answer is recorded now.
2. **Explore first:** what the code does today on the path of the request (`code-explorer` for many
   questions). Contradictions between sources are questions.
3. **Build the decision tree;** prune what exploration closed.
4. **Rounds by theme,** at most 5 questions each, priority scope > security/data > business rules > UX.
   2–4 options per question, the recommended one first, each with its consequence in one sentence, each
   anchored in today's behavior.
5. **Repeat** while answers open new branches. Stop when Open questions is empty.

## Dimensions to sweep
Each one touching the request becomes a question or a dismissal with a reason in the Sweep.

| Dimension | Examples |
|---|---|
| Business rules | Who, how much, when, valid or not, what happens on failure; confirm today's behavior |
| Data and existing records | Stored where? What happens to records that already exist? |
| Undo and reversal | Uncheck, delete or cancel after saving? |
| Edges and unhappy paths | Empty, invalid, duplicate, concurrent, 0/1/many, what the user sees on error |
| Permissions and tenants | Who can do and see it? Can it leak across organizations? |
| States and UX | Empty, loading, error, leaving mid-flow |
| Consumers | Reports, exports, integrations, notifications that read this data |
| Scale | Expected volume, batch, blocking the screen |
| Rollout and compatibility | Flag? Deploy order? Breaks a published contract? |
| Proof | How each AC will be observed; environment, test data and user |
| Personal data and privacy | New personal data collected, shown, logged, exported or sent to a third party? Is consent or retention affected? |
| Language and locale | Copy language, formats (dates, money), translations |
| Cost and operations | Queries or paid API calls per use, storage growth, new alerts or logs needed |
| Other repos | Does another repo consume or provide this? Who changes first? |

## Smells of a shallow interview
One round on medium work · no question cites code · no dismissed dimension · a business rule with
`code` as its only source · criteria identical to the original request.
