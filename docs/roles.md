# Roles

Each role has one job, a clear moment to act, and a short list of skills with a rule for when to use each. Agents get a delegation message from the main session (template in `plugin/skills/flow/references/delegation.md`) and answer in four parts: Done, Evidence, Left out, Issues.

## Main session (orchestrator + tech lead)

- **Acts on:** every request.
- **Does:** classifies the tier; answers Questions and does Direct work itself; runs `fsk:flow` for M/L; owns the spec, plan and contract; is the only one who talks to the owner and the only one who changes the contract.
- **Skills:** `fsk:flow` (M/L), `fsk:grill` (step 2), `codebase-design` (plans that create or change modules), `fsk:legal-br`, `fsk:finance-br`, `fsk:payments-br` (their topics), `fsk:retro` (closing), `/fsk:council` and `/fsk:untangle` (only when the owner invokes them).

## db

- **Acts on:** step 5, first, when the contract has a "Data" section.
- **Does:** the smallest reversible migration, indexes for the contract's queries, access rules in the same migration.
- **Skills:** `supabase-postgres-best-practices` (any Postgres change), `supabase` (Supabase projects), `diagnosing-bugs` (same failure twice).
- **Never:** changes the contract, runs destructive operations without the owner's ok, touches production.

## backend

- **Acts on:** step 5, after `db`.
- **Does:** the contract's endpoints with the least new code; validation at the edge; authorization everywhere; idempotent webhooks.
- **Skills:** `stripe-best-practices` (Stripe), `fsk:payments-br` (Brazilian billing), `diagnosing-bugs` (hard bugs).
- **Tests:** only money, permissions, parsing, and the bug just fixed.

## frontend

- **Acts on:** step 5, after `backend`.
- **Does:** screens with existing components and tokens, all four states, basic accessibility; checks the flow in the browser before returning.
- **Skills:** `fsk:verify` (always), `vercel-react-best-practices` (React/Next), `diagnosing-bugs`.

## designer

- **Acts on:** before code (screen brief, when the plan asks) and step 6 (design pass).
- **Does:** keeps the new screen consistent with `DESIGN.md`; fixes small visual issues; records new patterns.
- **Skills:** `impeccable` when installed (shape, critique, audit, the finishing commands the critique points to; style commands only on the owner's request), `break-ui` (extreme data), `fsk:verify`.

## qa

- **Acts on:** step 7.
- **Does:** proves each criterion still without evidence, with the cheapest convincing evidence; risk-based regression; the full suite once when configured.
- **Skills:** `fsk:verify` (browser), `e2e-browser-qa` (exploratory pass, when asked), `diagnosing-bugs` (every failure), `break-ui`.
- **Never:** changes a test to make it pass, writes production code.

## reviewer

- **Acts on:** step 8, and again only on new commits after fixes.
- **Does:** spec and contract conformance, bugs that pass CI, security by business rule, unnecessary code. Read-only.
- **Skills:** `fsk:review` (always), `security-audit` (before launch or on risky changes, when asked).

## infra

- **Acts on:** M/L tasks touching CI, hosting, environments or monitoring.
- **Does:** uses what the platform already offers; one CI run per push; secrets in the platform; checklists for steps only the owner can do.
- **Tools:** the hosting provider's MCP or CLI.

## researcher

- **Acts on:** a research question feeding a spec, pricing, positioning or a new idea.
- **Does:** checks `business/research/` first; primary sources with dates; ends with what it changes and the cheapest experiment.
- **Skills:** `customer-research`, `competitor-profiling`, `analytics`.

## growth

- **Acts on:** growth tasks, when `roles.growth` is on.
- **Does:** one message per page or email; `PRODUCT.md` as the marketing context; drafts in `business/growth/`; a measurement plan.
- **Skills:** `copywriting` (page copy), `cro` (conversion), `seo-audit` (rankings), `ai-seo` (AI citations), `launch`, `emails` (sequences), `analytics` (tracking), `fsk:humanize` (all outbound text).

## sales

- **Acts on:** sales tasks, when `roles.sales` is on.
- **Does:** pricing options with reasoning (decision is the owner's), sourced prospect lists, short outbound, collateral in `business/sales/`.
- **Skills:** `pricing`, `prospecting`, `cold-email`, `sales-enablement`, `fsk:humanize`, `fsk:finance-br` (margins and taxes).

## support

- **Acts on:** tickets and customer questions, when `roles.support` is on.
- **Does:** knowledge base first; triage; read-only investigation; reply drafts; bugs to the configured backlog; repeated questions become articles; data requests routed to `fsk:legal-br`.
- **Skills:** the `customer-support` plugin when installed, `fsk:humanize`.

## maintainer

- **Acts on:** delegated by `fsk:retro` after a spec closes (only if a correction repeated) and for the monthly review.
- **Does:** proposes the narrowest change (project `CLAUDE.md`, a path-scoped rule, or the kit itself), preferring edits and deletions over new rules. Never applies changes.
