---
name: release-safety
description: Makes builds, environments and deploys safe and reversible - reproducible builds, config and secrets from the environment, health checks, rollback ready, observable releases, budgets as CI gates, dependency hygiene. Use when touching CI, containers, environment variables, hosting or deploy config, scheduled jobs, domains, or when preparing or watching a release. Provider-agnostic.
user-invocable: false
effort: medium
---

# Release safety

**Mission:** every release can be built the same way twice, tells you quickly whether it works, and can
be undone in minutes.

## Protocol
1. **Read how it ships today:** the CI files, Dockerfile/compose or buildpack config, the hosting
   config, environment variable names (never values), the deploy section of `AGENTS.md`.
2. **Change the smallest thing** and keep environments in parity: a change that only works in one
   environment is a bug.
3. **Config and secrets:** from environment variables or the platform's secret store; new variables
   are documented by name in `AGENTS.md` and added to every environment before the code that needs them.
   Never print, commit or paste a secret; a leaked one is rotated.
4. **Health and readiness:** the service exposes a check that proves its dependencies answer; the deploy
   waits for it.
5. **Backup before data changes:** a migration or data fix on shared data starts from a verified backup
   or snapshot (who takes it, where it is, how long a restore takes). Name it in the spec's Delivery.
6. **Rollback before rollout:** know the exact rollback (previous image/release, flag off, revert) and
   whether data changes allow it (`schema-evolution`). Risky behavior goes behind a flag.
7. **Watch the release:** logs and error rate for the first minutes; the critical journeys smoke-tested
   (`change-verification`), read-only in production and without capturing personal data. Something off → roll back first, investigate after.

## Checklist for CI and builds
Pinned versions for runtimes and actions · cached dependencies · the fast checks first · no secrets in
logs · the full suite runs here so local runs can stay targeted · a failing main branch is fixed before
anything else ships · the branch that deploys is the branch CI guards (a deploy that skips CI is a
release on a red pipeline).

## Budgets as gates
Speed and weight regress silently unless CI holds a number. Measure the baseline first, then set a
budget a little better than today and tighten it as the product improves: page load and layout shift on
the key screens, JavaScript shipped on first load, p95 latency of the critical endpoints, the slowest
queries' plans, image and container sizes, cost per unit of work where it is metered (model tokens per
conversation, compute per job). A change that breaks a budget fails the build or carries the owner's
written exception.

## Dependency hygiene
Pinned versions and lockfiles committed · a scheduled check for known vulnerabilities in dependencies,
images and CI actions · updates in small regular batches with the full suite, not one large jump a year
· unused dependencies removed · new ones only with "ok" (`architecture-decisions`).

## Gates
Needs "ok": deploying, changing production config or secrets, scaling or deleting resources, DNS and
domain changes, anything that costs money. Prefer the provider's CLI or a connected tool in read mode;
write actions only with "ok".

## Brakes
No manual hotfix on a server that is not reflected in the repo. No "works on my machine" config. No
release on a red pipeline. No new paid resource without saying its cost.

## Output · Done when
The change, the rollback, the health evidence and what was watched. Done when the release is observable
and reversible and the repo matches what runs.
