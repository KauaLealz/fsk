---
name: system-observability
description: Makes any system observable and recoverable - structured logs with one correlation ID across every hop, the few metrics that matter (rate, errors, duration, saturation, queue age, business and cost signals), traces at the boundaries, honest health checks, service objectives, alerts that fire on user pain with a runbook each, and read-only investigation of production. Use when adding a service, endpoint, job, queue or integration, when production fails and nobody can see why, when setting up monitoring, error tracking, dashboards or alerts, after an incident, or on "why is it slow or broken in production?". Tool- and provider-agnostic.
effort: medium
---

# System observability

**Mission:** when something breaks, anyone on the team can tell what broke, where, for whom and since
when, in minutes, from the signals alone, without adding a log line and redeploying.

## Protocol
Production failing or slow right now → start at step 8 (with `bug-diagnosis`), then fill the gaps it
exposed.

1. **Read what exists.** Logging library and format, where logs go, metrics, traces, error tracking,
   health endpoints, alerts, dashboards and runbooks named in `AGENTS.md`. List the gaps before adding
   anything.
2. **Logs.** One structured event per line with level, time, service, message and context. One
   correlation ID created at the edge and carried through every hop (HTTP header, queue message, job
   payload, function invocation, outbound call) and present on every line. Tenant and user as opaque
   IDs. Errors logged once, where they are handled, with the context needed to act. Never secrets, tokens
   or personal data; mask at the logger, not at each call.
3. **Metrics.** For each service: request rate, error rate, duration percentiles and saturation (CPU,
   memory, pool, connections). For async work: queue depth and the age of the oldest item. Business and
   cost signals the owner cares about (signups, orders, jobs done, model tokens and cost per unit). Labels
   stay low-cardinality: never a user, tenant or request ID as a metric label.
4. **Traces.** When a request crosses more than one process, spans at the boundaries: inbound request,
   database, queue, external API, model call (model, tokens, latency, outcome). Sample, but keep every
   error.
5. **Health that tells the truth.** Liveness says the process runs; readiness checks the dependencies it
   cannot work without. A check that always answers "ok" is a bug. Deploys wait for readiness
   (`release-safety`).
6. **Objectives and alerts.** For each critical journey, an objective in user terms (share of requests
   that succeed, p95 latency, time for a job to finish). Alert on symptoms users feel (error rate,
   latency over objective, stuck queue, no successful job in N minutes), not on every cause. Each alert
   has a threshold taken from the measured baseline, an owner and a runbook. An alert nobody acts on is
   deleted.
7. **Runbooks.** One short page per alert or critical journey: what it means, how to confirm, the first
   safe actions (roll back, turn a flag off, scale, drain a queue, fail over), who to call, how to tell
   it is over.
8. **Investigate production read-only.** Start from the symptom and its time window, find a correlation
   ID, follow it across services, compare with the last deploy and config change, form one hypothesis at
   a time (`bug-diagnosis`). Slow: profile and read the slowest queries' plans before changing anything.
   No writes, no captured personal data; findings go to the work item.
9. **Prove it.** In a non-production environment, cause a known failure in a critical journey and find
   it from the signals: the error is tracked, the trace crosses every hop, the alert fires and points to
   its runbook (`change-verification`).

## Depth
| System | Minimum |
|---|---|
| Small app, one process | Structured logs, correlation ID, error tracking, honest health check |
| Product with paying users | Plus the four golden signals, 1 to 3 objective-based alerts, runbooks, backup restore tested |
| Several services or async work | Plus traces across hops, queue metrics, business and cost dashboard, an incident review after each outage |

## Brakes
No secrets or personal data in any signal. No high-cardinality metric labels. No alert without a runbook
and an owner. No new paid tool or retention increase without stating the cost and getting "ok".
Production stays read-only. No log-and-rethrow at every layer.

## Output · Done when
The signals added and where to see them, the objectives and alerts with thresholds and runbooks, and the
evidence of a traced failure. Done when a failure in a critical journey can be found and explained from
the signals alone, and a broken dependency turns readiness red.
