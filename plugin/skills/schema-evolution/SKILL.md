---
name: schema-evolution
description: Changes database schemas, data and stored contracts safely - backward compatible, reversible, deployed in the right order, never destructive without "ok". Use for migrations, new or changed columns/tables/indexes, data backfills or fixes, renames, constraint changes, and query performance work. Engine-agnostic.
user-invocable: false
effort: high
---

# Schema evolution

**Mission:** data outlives code. Every schema change can be deployed while old code still runs, can be
reversed, and never loses data by surprise.

## Protocol
1. **Read the current truth:** the latest migrations, the model/entity, and who reads and writes the
   table (all services, jobs, reports, exports). Use the project's migration tool and naming; never edit
   a migration that already ran anywhere shared.
2. **Classify the change:**
   | Change | Safe path |
   |---|---|
   | Add nullable column / new table / new index | One step; build indexes concurrently/online where the engine allows |
   | Add NOT NULL / constraint | Add nullable → backfill → enforce |
   | Rename or change type | Expand → migrate → contract: add new, write both, backfill, read new, stop writing old, drop old later |
   | Drop column/table | Stop using it in code first (deployed), then drop in a later release, after "ok" |
   | Data fix / backfill | Idempotent script, in batches, dry run with counts first, reversible or with a backup |
3. **Declare deploy order** in the spec: migration before or after code, and why. Old code must keep
   working with the new schema during the deploy.
4. **Write the down path** (or the restore plan when down is impossible) and test it: apply, revert,
   apply again on a local or disposable database.
5. **Prove the effect** on real data shapes: row counts before and after, a sample of migrated rows,
   the query plan for new queries on realistic volume.

## Queries and performance
Measure before changing (query plan, timing on realistic data). Index for the actual filter and sort,
not for every column. Watch N+1 patterns, unbounded selects, and missing pagination. Locks: know which
statements lock the table on this engine and keep them short.

## Gates
Needs "ok": any migration on shared data (staging, production), dropping or truncating anything,
data fixes, long-locking operations. Never run destructive statements against production from the
session; hand the reviewed script to the owner or the deploy pipeline.

## Brakes
No migration without a down path or a written restore plan. No schema change that breaks a running
version. No backfill without counts. Personal data: minimize, and never copy it into logs, fixtures or
the conversation.

## Output · Done when
Migration + down path + deploy order + evidence (apply/revert run, counts, plan). Done when the change
can ship while the old version runs and can be undone.
