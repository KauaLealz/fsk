# Interview: decision tree and sweep

A shallow interview asks two obvious questions and stops. A deep one works as a tree by theme.

1. **Before any question,** check what is already answered: rules, `AGENTS.md` vocabulary, earlier
   specs' decisions. The same question is never asked twice; if an answer was lost, record it now.
2. **Build the decision tree,** prune what exploration closed. A branch stays when it is ambiguous,
   dangerous to infer, or changes scope, risk or proof.
3. **Group by theme;** each theme is a round of at most 5 questions, prioritized scope > security/data
   > UX. Answers may open new branches → new round.
4. **Question shape:** 2–4 options, recommended first, each with its consequence in one sentence, and an
   anchor in today's code.
5. **Stop** when the remaining decisions do not change the result or are cheap to redo.

## Dimensions to sweep
Each one touching the request becomes a question or a dismissal with a reason in the spec.

| Dimension | Examples |
|---|---|
| Data and existing records | Stored where? Derived or copied? What happens to records that already exist? |
| Undo and reversal | What happens on uncheck, delete or cancel after saving? |
| Edges and unhappy paths | Empty, invalid, duplicate input; two users at once; 0, 1, many; what the user sees on error |
| Permissions and tenants | Who can do and see it? Per role? Can it leak across organizations? |
| States and UX | Empty, loading, error; navigating away mid-flow; per entity or per context |
| Consumers | Who reads this data later: reports, exports, integrations, dashboards |
| Scale | Expected volume; batch; does it block the screen? Declare the assumed load |
| Rollout and compatibility | Flag? Deploy order? Breaks a published contract? Coexists with the old flow? |
| Proof | How each criterion will be proven: channel, test data, test user. If you cannot say, the criterion is badly written |

By type, add: UI → visual states, responsive, contrast, real content vs placeholder · data → window,
locks, tested rollback · refactor → caller inventory · infra → per environment, secrets, cost.
