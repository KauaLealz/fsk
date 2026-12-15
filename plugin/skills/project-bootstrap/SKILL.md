---
name: project-bootstrap
description: Takes a brand-new product from idea to a running first slice - product definition, stack decision, repository skeleton with knowledge base, first vertical slice proven in the browser, deploy path and design baseline. Use when the owner starts a new project or app from zero, or a repo exists but has no product code yet. Called by project-setup in new mode; not for work on existing code.
effort: high
---

# Project bootstrap

**Mission:** the first working version of a new product is small, proven, deployable and consistent
with how the owner works, and the knowledge base is born with the code instead of after it.

References: `references/first-slice.md`.

## Protocol
1. **Product first, in one round.** Who is it for, what problem, the 3–5 flows that make it worth
   using, what is explicitly not in the first version, the constraints (budget, deadline, regulation,
   personal data). Check the owner profile and the owner's earlier projects before asking: stack and
   hosting choices usually repeat. Write the answer as `docs/product.md` (or where the owner says).
2. **Decide the stack with `architecture-decisions`.** One recommendation with two alternatives and
   the cost of switching later; the owner decides. Prefer what the owner already runs. Record it as an
   ADR. Business rules found here are the owner's decisions and are written as such.
3. **Skeleton.** Repository, the minimum layout for the chosen stack, one command to install, one to
   start everything, one to test one thing; `AGENTS.md` from the template via `project-setup`
   (new mode), permissions, `.gitignore`, a README that does not repeat `AGENTS.md`.
4. **The first slice, by `spec-writing` (Small or Spec):** the thinnest vertical path that touches every
   layer the product has (screen → server → database → deploy), usually sign-in plus one real flow.
   Built and proven in the browser through `spec-execution`. It becomes the **reference feature** that
   the Map names, so later work copies it.
5. **Deploy path early.** The first slice is deployed to a real environment (staging at least) with a
   health check, with `release-safety`, before a second feature starts. Environments and their data
   rules are written in `AGENTS.md` → Environments.
6. **Design baseline** when the product has a UI: `product-designer` shapes direction once and writes
   `DESIGN.md` (tokens, type, spacing, components); later screens follow it.
7. **Quality rails:** formatter, linter and a type check where the stack has them, wired to the
   commands in `AGENTS.md`; a CI file that runs them. A mechanical guardrail beats a written rule.
8. **Close** with `project-learning`: decisions, conventions chosen, the commands that were validated.
   Rules are born from real code, so they wait for the second feature.

## Large products
A product that is more than one slice becomes an epic: `.claude/specs/_epic-<name>.md` listing slices in
priority order with their spec links and state. Each slice is its own spec; nothing is planned in detail
before its turn.

## Brakes
No framework, service or paid tool the owner did not choose. No feature before the first slice is
deployed. No empty abstractions "for later".

## Output · Done when
A deployed first slice, a true `AGENTS.md`, the stack decision recorded, the owner's "ok" on each gate.
Done when a second feature can be specced by copying the first.
