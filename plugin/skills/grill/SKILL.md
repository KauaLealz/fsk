---
name: grill
description: Interview the owner one question at a time until every branch of a plan or decision is resolved. Use in step 2 of the fsk:flow skill, or when the owner says "grill me" about a plan, feature, pricing or business decision. Not for S or Direct tasks.
---

# Grill

Turn a vague request into decisions the owner agreed to. Adapted from Matt Pocock's grill-me (MIT).

## Rules

1. **Look before you ask.** If the answer is in the code, `PRODUCT.md`, `GLOSSARY.md`, `docs/adr/`, an earlier spec or `business/`, read it and state what you found instead of asking.
2. **One question at a time**, each with your recommended answer and the reason in one line. The owner can just say "ok".
3. **Walk the decision tree.** Start with the decisions others depend on (who it's for, what "done" means, what's out of scope). Skip branches that a previous answer closed.
4. **Ask only what changes the plan.** If either answer leads to the same work, don't ask; decide and note it.
5. **Use the domain's words.** New term? Agree on it and add it to `GLOSSARY.md`.
6. **Stop when** the remaining open points don't change the spec, or after the owner says "enough". Don't fish for edge cases the spec doesn't need.

## Output

Record each answer as one line under "Grill decisions" in the spec (`question → decision (reason)`). Decisions that will outlive the task and are technical go to an ADR.
