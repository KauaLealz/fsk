---
name: verify
description: Check a web flow in a real browser, locally or in staging, and record the evidence against the spec's acceptance criteria. Use after changing a screen or flow, before returning frontend or design work, or to prove a criterion. Uses playwright-cli.
allowed-tools: Bash(playwright-cli:*) Bash(npx playwright-cli:*)
---

# Verify in the browser

Prove the flow works the way a user would use it, once per block of work.

## Before you start

1. Read `verify.base_url_local` (or `base_url_staging`, when asked) and `verify.dev_command` from `.fsk/config.json`.
2. Is the app running? Check the URL. If not, start it with the dev command in the background and wait until it answers.
3. `playwright-cli` missing? Tell the main session; the owner installs it once with `npm install -g @playwright/cli@latest`. Don't install it yourself.

## Run

Use one named session per project so state doesn't leak between projects: `-s=<project name>`.

```bash
playwright-cli -s=<proj> open <base_url>/<path>
playwright-cli -s=<proj> snapshot            # find element refs
playwright-cli -s=<proj> fill e5 "user@example.com"
playwright-cli -s=<proj> click e12
playwright-cli -s=<proj> screenshot --filename=specs/<id>/evidence/ac1.png
playwright-cli -s=<proj> console             # errors from this flow
playwright-cli -s=<proj> requests            # failed network calls
playwright-cli -s=<proj> close
```

Login: sign in once and save the state (`state-save .fsk/state/auth.json`), then `state-load` it in later runs. Never put real passwords in files; use test accounts from the project's environment.

## What to check, per criterion

- The "then" of the criterion happens, seen on screen.
- No new error in the console and no failed request for this flow.
- The four states, when the criterion involves data: loading, empty, error, success.
- The narrowest viewport the product supports (`resize 375 812`), for screens users open on phones.

## Record

For each criterion proven: save the screenshot in `specs/<id>/evidence/`, check the box in the spec and fill in `evidence: evidence/<file> · <short commit> · <role>`. Tasks without a spec (Direct or S): show the screenshot in your reply instead.

## Don't

- Re-run the same flow on the same code to "be sure". One pass per block.
- Write a new Playwright test file unless the spec asks for one.
- Use stealth or anti-bot browsers; verify with the engine users use.
