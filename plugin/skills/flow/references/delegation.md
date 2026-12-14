# Delegation message

The delegated agent doesn't see the conversation. Everything it knows comes from this message and the files it points to. Write short and complete; if the agent has to rediscover something you already know, the message failed.

```
Task: <one sentence with the verb and the deliverable>
Spec: specs/<id>/spec.md · criteria for this delivery: AC1, AC3
Contract: specs/<id>/contract.md            (or "not applicable")
Plan: specs/<id>/plan.md · task no. <n>
Starting files: <paths to read or change>
Decisions already made: <short bullets; what not to reopen>
Already proven, don't repeat: <criterion · evidence · commit>
Out of scope: <what not to touch>
Deliver: <what to return and which evidence>
```

## Rules

- One agent, one deliverable. If the message asks for two unrelated things, that's two delegations.
- Point to files, don't paste their content.
- "Already proven" comes from the spec's evidence lines. Update it on every delegation.
- If the agent must not create tests, dependencies or new files, say so.
- Review after a fix: send `reviewer` the commit range since the previous review, not the whole diff.

## What the agent returns

Always four parts: **Done** · **Evidence** · **Left out** · **Issues**. When you receive it:

1. Check that each criterion of the delivery has evidence recorded in the spec.
2. Take contract or spec "Issues" to a decision before delegating the next step.
3. Copy "Left out" to `docs/debt.md` at closing, if it's still left out.
