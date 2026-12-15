---
name: bug-diagnosis
description: Finds and fixes a bug at its root cause - a failing loop first, falsifiable hypotheses, one variable at a time, the fix at the shared point. Use on "it broke", "error", "doesn't work", a stack trace, a failing CI job, or something slow. Not for new features (spec-writing) or validating what already works (change-verification).
user-invocable: false
effort: high
---

# Bug diagnosis

**Mission:** fix the cause, not the symptom. Reproduce before theorizing. The culprit is usually the
shared point, not the place where it hurt.

## Protocol
0. **Production is down?** Mitigate first (rollback, flag off, scale back) with "ok"; understand after.
1. **Red loop first.** One command or script that runs now and fails on this bug, as close to the user
   as possible: fast, deterministic, runnable without a human. No loop, no hypothesis. Intermittent →
   raise the reproduction rate until it is debuggable. Cannot reproduce → say what you tried and ask for
   access, a captured artifact, or permission to instrument.
2. **Reproduce and minimize.** Confirm it is the user's symptom; cut until only the essential remains.
3. **3–5 falsifiable hypotheses** ("if X is the cause, changing Y makes it disappear"), ranked, shown
   to the owner without blocking.
4. **Instrument one variable at a time.** Temporary logs with a unique prefix so one search removes
   them. Performance: measure first, then fix.
5. **Root cause.** Find every caller and fix once, at the shared point.
6. **Regression** at the level where the bug appeared (`test-strategy`), and it fails without the fix.
7. **Clean up.** Original loop green, temporary logs removed, the confirmed hypothesis in the commit
   message.

## Brakes
No fix before a red loop, except mitigation of a production outage. Do not change two things at once.
Three hypotheses falsified with no new information → stop, summarize what was ruled out, ask. A bug
with no good place to pin a regression is a finding for `project-learning`.

## Output · Done when
Cause in one sentence, the fix, the loop now green, the regression test. Done when the root cause is
fixed at the shared point and the regression would catch its return.
