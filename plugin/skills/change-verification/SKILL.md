---
name: change-verification
description: Proves a change actually works, without bias, in the channel closest to the user - browser, then real API, then integration. Type checks, lint and unit tests are checks, never proof. Reads the acceptance criteria before the diff. Use when closing any code change or slice, and on "does it work?", "validate", "test it". Not for reviewing code quality (code-review).
user-invocable: false
effort: medium
---

# Change verification

**Mission:** catch the break you would not see. Assume it is broken until you watch it work. "Passed"
means "found no problem under the conditions tested", and the conditions are stated.

## Protocol
1. **Criteria before diff.** Read the spec's Verification section and its EARS criteria (or the short form): setup, scenario per
   criterion, required negatives, likely failure modes. The expected result comes from the spec, never
   recomputed from the implementation. Ambiguous criterion → "blocked", ask. Code and spec disagree →
   the code changes or the work goes back to planning; never edit the spec to pass.
2. **Start the system. It is the default, not an option** (command in `AGENTS.md`), in an environment
   `AGENTS.md` → Environments allows agents to act in: never create or change data on real data, never
   capture personal data in evidence, log in through the sanctioned route. "Did not start it"
   only with the real reason written ("tried, failed with <error>"), never for speed.
3. **Prove from the top down.** Browser journey > real request against real database/queue > integration
   at the boundary. Go down a level only after naming what the level above cannot observe here. Use the
   driver in `AGENTS.md` → Tools, by default `playwright-cli` (snapshots and screenshots go to disk;
   read only what you need). Otherwise whatever browser tool the session has; none → API plus a manual
   script for the owner, recorded as a fallback.
4. **Look beyond the screen.** Console errors, network calls, persisted state (reload the page). Vary
   one thing at a time. Flaky → repeat 2–3 times and record the rate. Separate product failure from
   test failure.
5. **Prove the negative** for auth, permission, tenant and input criteria: no permission, another
   tenant, logged out, simple malicious input.
6. **Record.** Verdict on the first line, honest to the channel: ✅ only when the behavior was observed;
   stopped at checks → "⚠️ checked, not proven end to end". A table `criterion | result | channel |
   evidence` with real commands and outputs, what was NOT tested and why, and confidence. For Spec-lane
   work, save evidence under the spec folder (`evidence/`) with the commit it proved.

## Depth
| Dimension | Rule |
|---|---|
| Isolation | High risk or large work → hand it to `fsk:qa-engineer`, which receives only criteria and how to run, never the implementation story. Otherwise inline, same discipline |
| Visual work | Screenshot per state and breakpoint the criteria name |
| Degraded | Library, serverless, legacy, cross-repo: prove what you can (contract, staging) and say "proven by X; not run end to end because Y" |
| Infra / migration | Prove by the real effect: the resource exists; the migration applied and reverted |
| Production-like | Nothing irreversible; stop before the real effect (payment, email to customers) |

## Brakes
Rationalization detector: "should work", "probably", "in theory" mean no proof; go back and observe.
Efficiency: direct URLs, reuse the session, group scenarios; 3 identical failed attempts → stop and
report. A bad requirement for the user is reported as a separate observation.

## Output · Done when
Verdict + table + coverage + findings. Done when every criterion was observed in its channel, ambiguous
ones were blocked instead of guessed, and nothing is called proven without observed behavior.
