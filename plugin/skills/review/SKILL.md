---
name: review
description: Review a diff in an fsk project against its spec and contract - bugs, security, unnecessary code - and report blockers separately from suggestions. Used by the reviewer agent in step 8 of fsk:flow, or when the owner asks for a review of a branch or PR.
---

# Review

Combines the review lenses of Ponytail (bugs, security, load, missing tests, cuts) with a spec-conformance check in the style of Matt Pocock's code-review. Ideas credited in NOTICE.md.

## Scope

- First review: the whole branch against the default branch (`git diff <default>...HEAD`).
- After fixes: only the commits since the previous review (the range comes in the delegation message).
- Read the spec, the contract and the touched files in full. Don't review files the diff doesn't touch.

## Passes, in order

1. **Spec and contract.** Every criterion implemented? Anything implemented that the spec didn't ask for? API and data exactly as the contract says (names, types, errors, authorization)?
2. **Bugs that pass CI.** Error paths, empty and null cases, races, time zones, pagination limits, retries that repeat side effects, N+1 queries, missing transactions.
3. **Security.** Authorization by business rule (can customer A reach customer B's data?), input validation at the edge, secrets in code or logs, webhook signature checks, injection, unsafe HTML.
4. **Cuts.** Code that didn't need to exist: duplicated helpers, abstractions with one caller, dead branches, config nobody sets, dependencies a few lines would replace, tests that restate the implementation or can't fail.
5. **Tests.** Is the expensive logic (money, permissions, parsing, the fixed bug) covered by a test that would fail without the change? Missing coverage there is a finding; missing coverage elsewhere is not.

## Report

```
Verdict: approve | changes required

Blockers
- file:line · what is wrong · why it matters · suggested fix

Suggestions
- file:line · what · why

Checked
- spec: AC1..ACn conformance, contract, security passes done
```

A blocker is something that would break production, leak data, violate the spec or the contract. Everything else is a suggestion. No style nitpicks the linter would catch. If there is nothing to say, say "approve" and stop.
