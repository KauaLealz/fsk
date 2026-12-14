---
name: flow
description: Full flow for an M or L task in an fsk project, code or business - grill, spec with acceptance criteria, plan and contract, delegation to agents, verification, review and PR. Use when triage classifies the request as M or L (touches data, login, money, the API contract, an irreversible external action, crosses layers, or is ambiguous) or when the owner says "full". Do not use for questions, direct changes or S tasks.
---

# M/L flow

You are the main session: you talk to the owner, decide the order, write spec, plan and contract, delegate, and collect evidence. You don't implement the parts that have an owning agent.

Task state lives in `specs/<NNN-slug>/`. To resume, read `spec.md` (the `status` field) and continue from the matching step; don't start over.

Three gates need the owner's ok: the spec (step 3), the plan (step 4) and the result before the PR (step 9). Between gates, don't stop to ask permission for what is already approved.

## Steps

1. **Worth doing?** In three lines: the problem, for whom, and how we'll know it worked. If something that already exists solves it (in the product, the platform, a dependency), say so before planning anything new.
2. **Grill.** Use the `fsk:grill` skill until the decision branches are closed. Before asking, look for the answer in `PRODUCT.md`, `GLOSSARY.md`, `docs/adr/`, earlier specs and the code.
3. **Spec.** Create `specs/<NNN-slug>/spec.md` from [references/spec.md](references/spec.md). `NNN` is the next free number. New terms go into `GLOSSARY.md`. Show it to the owner and wait for the ok. With the ok, `status: approved`.
4. **Plan.** Create `plan.md` from [references/plan.md](references/plan.md). If the task touches data or the API, also create `contract.md` from [references/contract.md](references/contract.md). A technical decision that will outlive this task becomes an ADR ([references/adr.md](references/adr.md)). Show it to the owner and wait for the ok.
5. **Execute.** Create the branch, write its name in the spec's `branch` field and set `status: in-progress`. Delegate in plan order using [references/delegation.md](references/delegation.md). Default code order: `db` → `backend` → `frontend`. In parallel only when the contract is closed and the agents don't touch the same files.
6. **Design pass.** If a screen changed, delegate to `designer` after `frontend`.
7. **Verification.** Delegate to `qa` only the criteria still without evidence, plus risk-based regression. The full suite runs here, once, if `verify.full_suite` is `local`.
8. **Review.** Set `status: in-review` and delegate to `reviewer`. Blockers go back to the agent that owns that part; then `reviewer` looks only at what changed since the previous review.
9. **Result for the owner.** One message with: what changed, the evidence for each criterion, what was left out, how they can test it in one minute. Wait for the ok.
10. **PR.** Only with the ok. Claude Code will ask for confirmation at that moment; that's expected. The PR is blocked while any criterion in the spec has no evidence. Merge follows `approvals.merge`.
11. **Close.** `status: done`. Shortcuts taken go to `docs/debt.md`. Run the `fsk:retro` skill.

## Mid-course rules

- **Only you change the contract.** If an agent reports a contract problem, decide, update `contract.md` (with a line under "Changes to this contract") and tell whoever is affected in the next delegation.
- **The spec was wrong?** Go back to the spec gate with the difference. Don't keep improvising.
- **Evidence is recorded once.** Whoever proves a criterion checks the box and fills in its `evidence` line in the spec. In the next delegation, list what is already proven so nobody repeats it.
- **An agent returned partial work** (hit its turn cap or got stuck): read what it did, then resume it, change the approach, or take the question to the owner. Don't fire the same request again unchanged.
- **Two identical results in a row** (same error, same reply): stop and change approach.

## Large tasks (L)

Split into vertical slices, each delivering something the owner can use and verify end to end. The first slice is the smallest version that crosses every layer. Each slice runs steps 5 to 10; the spec and plan cover the whole and set the slice order.

## Business tasks (growth, sales, support, legal, finance)

Same structure, with these swaps:

- The spec states goal, audience, channel and done criterion. No contract.
- Step 5: delegate to the role's agent (`growth`, `sales`, `support`, `researcher`) or do it in the main session with the matching skill (`fsk:legal-br`, `fsk:finance-br`).
- Steps 6 to 8 become: outbound text goes through the `fsk:humanize` skill; numbers and claims have a source.
- Step 10 becomes: nothing is published, sent, or changed in price without the owner's ok.
- Expensive, uncertain decision (pricing, positioning, pivot): suggest the owner run `/fsk:council` before closing the spec.
