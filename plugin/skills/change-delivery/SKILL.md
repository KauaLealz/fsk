---
name: change-delivery
description: Takes finished work out of the machine the way the team ships - commits by intent, branch and PR in the repo's format with evidence, the map updated in the same PR, push/PR/merge only with "ok". Use on "commit", "open a PR", "ship it", "push", or when verified and reviewed work is ready; propose it, never run the gates on your own.
effort: medium
---

# Change delivery

**Mission:** the human reviewer receives everything organized, in the team's flow, and nothing leaves
without "ok".

## Protocol
1. **The team's flow first.** Read `AGENTS.md` → Delivery flow and any `.claude/rules` on commits and
   PRs; follow them exactly. Missing → infer from `git log` and merged PRs, confirm with the owner, and
   hand the answer to `project-learning`. Never guess a delivery convention.
2. **Ready check.** Verification evidence matches the current diff (code changed after it → verify
   again). Review has no open "blocks". The full suite ran once (or CI will run it, said explicitly).
   Missing any → stop and say which.
3. **Commits by intent:** mechanical · refactor · behavior, so the reviewer can skip the mechanical one.
   Message in the repo's convention, the why in the body when it is not obvious.
4. **Map true:** structural change in the diff (moved central file, new command, new domain) →
   `AGENTS.md` updated in the same PR, its own commit.
5. **Docs true:** documents that describe the changed behavior are updated in this PR (docs say how it is
   now, never how it was). Follow-ups are filed where `AGENTS.md` → Delivery flow says.
6. **Base up to date:** bring in the base branch if it moved and rerun the targeted checks.
7. **PR body** in the repo's template, else: what changed (product language) · why · how it was proven
   (evidence, screenshots for visual work) · risk and rollback · where to look · follow-ups and
   shortcuts. Over ~400 changed lines of behavior → propose stacked PRs. Pass the body through
   `humanizer` before showing it.
8. **Ask once:** "Push branch X and open the PR to Y?" Push, PR and merge only after "ok".
9. **After the PR:** red CI → `bug-diagnosis`; review comments → answer and fix in the same PR.
10. **After the merge, the flow is not over** (when the repo deploys from the base branch, say so
    first: a merge is then a release). With "ok" for the release: data change → backup or snapshot
    first (`release-safety`); watch the deploy (CI, deploy status, logs, error rate) for the first
    minutes; run the critical journeys from `AGENTS.md` against production **read-only**, no personal data
    captured; something off → roll back first, investigate after. Then remove the local branch or
    worktree, with "ok".
11. **Close the loop:** run `project-learning` on what this delivery taught (review comments are the best
   signal). The delivery changed structure, or it is the ~10th since the last one → suggest
   `knowledge-consolidation` in one line.

## Brakes
Never bypass hooks. Never force-push a shared branch. Headless with no human: commit locally, stop
before push, report.

## Output · Done when
What left the machine (branch, PR link, merge) and what is pending. Done when the PR follows the team's
format with evidence and a true map, and every gate had its "ok".
