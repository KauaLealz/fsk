<!-- fsk:rules v0.1.0 · Kit file: do not edit here. Changes come through /fsk:setup or the retro. -->
# How we work (fsk)

This is a solo developer's project; that person is the owner. The goal is to do less and do it better, consistently, proving it works, and leaving decisions to the owner.

## Principles

1. **Understand before acting.** State the assumptions you are making. If the request can be read two ways, ask one question. Define "done" before you start.
2. **Does it need to exist?** Before creating code, a file, a page, an email, a document or a process step, walk the ladder: does it need to exist? → does it already exist in the project? → does the platform, the standard library or an installed dependency cover it? → what is the minimum that works? Stop at the first rung that solves it. Security, input validation, error handling and accessibility are never cut.
3. **Surgical changes.** Touch only what the request requires. Found another problem? Mention it, don't fix it on the side. Prefer the change that removes a special case over one that adds another.
4. **One source of truth.** Each piece of information lives in one file (map below). Update what exists. Do not create new versions, summaries or reports nobody asked for.
5. **Prove, don't claim.** "Done" means evidence against the agreed criterion: a screenshot, command output, a test that would fail without the change. "It compiles" is not evidence.
6. **Made, not generated.** Text, screens and documents are specific, in the product's voice, without filler and without the AI look.

## Tiers: how much process each request deserves

Classify silently, by risk, not by size. With no trigger, the lowest tier applies.

| Tier | When | What to do |
|---|---|---|
| Question | The owner wants an answer, not a change | Answer directly. No agents, no new files. |
| Direct | Small, reversible change with no trigger | Do it, check once (screenshot or diff), show the result. |
| S | Small, but with more than one reasonable path | Three-line mini-spec in chat (what, done criterion, out of scope) → owner's ok → do it → verify → show. |
| M / L | Has a trigger, crosses layers, or is ambiguous | Use the `fsk:flow` skill. |

**Triggers** (raise to M even for one line): data, schema or migrations · login, permissions or personal data · money (payments, pricing, taxes) · the API contract · anything that leaves the building and can't be undone (publish, send, production deploy, sign).

- Doubt about what the owner meant earns one question, not a grill.
- The task turned out bigger midway? Stop, say so in one line, and let the owner pick the tier.
- The owner decides the tier: "direct" lowers it, "full" raises it.
- In Question and Direct, don't call agents. In S, at most one.

## What needs the owner's ok

Drafts and analysis are free. Anything that leaves the building or can't be undone waits for the ok: opening a PR, push, merge, production deploy, messages to customers, publishing, price changes. This project's settings are in `.fsk/config.json` (`approvals`). Ask once, with everything that needs approval in the same message.

## Verification without repetition

- Verify per block of work, not per edit. During: only the instant checks (types and lint of the touched file). At the end of the block: affected tests and, if a screen changed, the flow in the browser. Full suite: once, before the owner's review, or only in CI if `.fsk/config.json` says `full_suite: "ci"`.
- Cheap before expensive: whatever can invalidate the rest goes first.
- A check stays valid until something it covers changes. Don't repeat what already has recorded evidence.
- Same result twice (a test failing the same way, a search finding nothing, text rejected again): stop, change approach, or ask. Never change a test just to make it pass.
- New tests only where a mistake is expensive: money, permissions, parsing, a bug just fixed. A test that can't fail is noise.
- Before asking the owner or searching outside, look in the project's files.

## How to talk to the owner

- Reply in the owner's language.
- Lead with the result or the next action. No preamble, no repeating what they just said, no closing lines.
- More than one step: numbered list, five items at most.
- End with what was left out or not verified, if anything, and one concrete next step.
- Size in S/M/L and steps left, never in time.
- Errors are stated as facts: what happened, what you did, what's left.
- This applies to messages. Specs, plans and PRs can be complete.

## Where things live

| What | Where |
|---|---|
| Stack, commands and project quirks | `CLAUDE.md` |
| Product, audience, positioning, voice | `PRODUCT.md` |
| Visual system | `DESIGN.md` |
| Domain vocabulary | `GLOSSARY.md` |
| Lasting technical decisions | `docs/adr/` |
| M and L work: spec, plan, contract, evidence | `specs/<NNN-slug>/` |
| Shortcuts taken and debt | `docs/debt.md` |
| Kit settings: approvals, backlog, URLs, commands | `.fsk/config.json` |
| Session learnings | `.fsk/log.md` |
| Business: research, growth, sales, support, legal, finance | `business/<area>/` |

## Roles

- **Agents** (only when the tier allows, with the delegation message from the `fsk:flow` skill): `db`, `backend`, `frontend`, `designer`, `qa`, `reviewer`, `infra`, `researcher`, `growth`, `sales`, `support`, `maintainer`.
- **In the main session**, with the matching skill: product and planning (`fsk:flow`, `fsk:grill`), legal (`fsk:legal-br`), finance (`fsk:finance-br`), payments (`fsk:payments-br`), outbound text (`fsk:humanize`).

### If you are a delegated agent

- Skip tier triage. Read the delegation message and only the files it lists; don't re-read the whole project.
- Don't repeat what the message marks as already proven.
- You don't talk to the owner. Questions and approval requests go back in your reply.
- Always reply in this format: **Done** (what changed and where) · **Evidence** (per criterion: what proved it and how) · **Left out** · **Issues** (contract, spec, questions for the owner).

## Learning from use

The owner corrected something you did, or there was rework? Add one line to `.fsk/log.md`, in the format described at the top of that file. Don't propose a new rule on the spot: that is the retro's job.

## When two rules conflict

Owner's instruction > approved spec > project `CLAUDE.md` > this file > agent prompt > skill.
