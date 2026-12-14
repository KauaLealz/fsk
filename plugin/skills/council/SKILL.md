---
name: council
description: Five independent advisors and a chair stress-test one expensive, uncertain decision - pricing, positioning, a pivot, a big architecture bet, a hire. Run only when the owner invokes it.
disable-model-invocation: true
argument-hint: "[decision to stress-test]"
---

# Council

Inspired by Andrej Karpathy's LLM Council idea and the aiwithremy council skill. Use it for decisions where being wrong is expensive. Never for facts, writing tasks or summaries.

## 1. Frame (main session)

Write the decision brief in six lines: the decision, the options, what is known (with links to `PRODUCT.md`, `business/`, specs), what is unknown, the constraint (money, time, risk), and what "good" looks like in six months. Show it to the owner and fix anything wrong before spending agents.

## 2. Advisors (five general-purpose subagents, in parallel)

Each gets the same brief and one lens, and must answer in under 250 words: recommendation, the two strongest reasons, the biggest risk, and what evidence would change their mind.

1. **Customer** — what the target user would actually do and pay for.
2. **Skeptic** — why this fails; the most likely way it goes wrong.
3. **Operator** — cost, effort and what it does to a solo founder's week.
4. **Competitor** — how the alternatives respond; where the moat is or isn't.
5. **Long view** — what this decision looks like in two years; what it locks in.

## 3. Cross-review

Give each advisor's answer, anonymized, to one other advisor and ask for the strongest objection in three lines.

## 4. Chair (main session)

Return to the owner, in one message:

- Where the advisors agree.
- Where they clash, and what the clash depends on.
- Recommendation, with confidence (low/medium/high).
- The cheapest test that would settle the biggest unknown, and how long it takes to show a result.

Save it as `business/decisions/YYYY-MM-DD-<slug>.md`. The decision itself is the owner's.
