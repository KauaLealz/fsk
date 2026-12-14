---
name: retro
description: Short retrospective when an fsk spec closes, or when the owner asks - records measurements, and when a correction repeated, gets proposals from the maintainer agent and asks the owner to approve them. Triggered automatically by the kit's Stop hook when a spec is done with retro pending. Also runs the monthly kit review when the SessionStart reminder says it is due.
---

# Retro

Keep it short: the owner should spend under a minute on it.

## After a spec closes

1. Read the spec's frontmatter and `.fsk/log.md`.
2. Add one measurement line under "Measurements": `YYYY-MM-DD · <spec id> · <size> · questions: N · agents: N · repeats blocked: N`. Count questions asked to the owner, agents delegated, and repeat-guard blocks you saw in this task.
3. Look at the occurrences. Is there a correction that happened twice, or an explicit owner request for a rule?
   - **No:** set `retro: done` in the spec and finish with one line: "Retro: nothing to change."
   - **Yes:** delegate to the `maintainer` agent with the occurrence lines and the files involved. Show its proposals to the owner in one message and apply only what they approve.
4. Record each decision under "Decided proposals" (`accepted` or `rejected`, and where it went). Set `retro: done` in the spec.

## Monthly review

When the session start reminder says the review is due, or the owner asks:

1. Delegate to `maintainer` for the monthly review.
2. Show the proposals (mostly removals and merges) in one message; apply what is approved.
3. Add a line under "Reviews" in `.fsk/log.md` and write today's date to `.fsk/state/last-review`.

## Universal changes

Approved changes to the kit itself (rules, agents, skills) are made in `kit.repo_path`. After editing the rules there, tell the owner to run `/fsk:setup` in each project so the new rules are copied in.
