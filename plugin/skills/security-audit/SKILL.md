---
name: security-audit
description: Finds and fixes exploitable vulnerabilities across a codebase or a risky area - maps the attack surface, builds a threat model, hunts by vulnerability class, has an independent agent try to disprove every finding before it is reported, and fixes confirmed ones at the root with a test that performs the attack. Covers tenant and object isolation, authentication and authorization, secrets, injection, SSRF, file upload, XSS, webhooks, untrusted input reaching AI models and tools, personal data and privacy, and the supply chain. Use for a security audit or threat model, before a launch or a sensitive release, after an incident, when triaging scanner output, or on "is this secure?". Per-diff checks stay in code-review.
effort: high
---

# Security audit

**Mission:** every reported vulnerability is real, reachable and explained by a concrete attack path;
every fixed one has a test that fails if it comes back.

## Protocol
1. **Scope and rules of engagement.** What is in (repository, services, areas), read-only by default,
   nothing run against production or third-party systems, findings kept private (never a public issue).
2. **Map the attack surface.** A table of entry points (routes, webhooks, queues, scheduled jobs, file
   uploads, embeddable widgets, admin screens, internal APIs, model tool calls), trust boundaries,
   identities and roles, data stores and what is sensitive in each, outbound calls, and where every
   secret comes from.
3. **Threat model.** For each boundary and asset: who attacks (anonymous visitor, another tenant, a
   low-privilege member, a compromised integration, malicious content read by a model), what they want,
   how they would get it. Rank by impact × reachability and hunt from the top.
4. **Hunt by class.** Scanners (static analysis, secret scan over the whole history, dependency audit),
   run in throwaway containers, give leads, never findings. Read the code for each class:

   | Class | Look for |
   |---|---|
   | Tenant and object isolation | Every read and write scoped by the tenant from the session, never by an ID from the request alone; background jobs, exports, files and streams included |
   | Authentication | Weak randomness in tokens, session and token lifetime, cookie flags, CSRF where cookies authenticate, reset and invite tokens, rate limits and lockout, MFA for privileged accounts |
   | Authorization | Role checks on the server for every action, admin surfaces, privilege changes |
   | Injection | Queries, commands, templates or paths built from input; unsafe deserialization; mass assignment (request fields bound straight onto stored objects) |
| Browser boundaries | CORS that trusts any origin with credentials, open redirects |
| Abuse and exhaustion | Rate limits per tenant and per key, unbounded payloads and lists, missing pagination, uncapped spend on models or paid APIs |
   | SSRF | Any URL from a user or a model fetched only after resolving to a public address, redirects revalidated, internal hosts unreachable |
   | Files | Type and size limits, path traversal, active content (HTML, SVG) never served inline from the app's origin |
   | XSS and content | Rendering of user or model text, markdown, widgets, a content security policy, images that can leak data |
   | Webhooks and internal APIs | Signatures and keys compared in constant time, replay protection, one key per caller instead of one key for all |
   | AI input and tools | Retrieved, web and tool content treated as data; tools with least privilege; no secret reachable by a tool a model can aim at an arbitrary host; model output never trusted for authorization |
   | Secrets | In code, history, images, logs, client bundles; insecure defaults that let the app start in production |
   | Privacy | Inventory of personal data, minimization, retention and deletion (including when a tenant leaves), export, personal data in logs and in requests to third parties |
   | Supply chain | Known-vulnerable dependencies, unpinned images and CI actions, long-lived deploy credentials, containers running as root, ports exposed beyond need |

5. **Prove, then disprove.** Each candidate gets an attack path from an entry point the attacker
   controls to the impact, with `file:line` at every hop. Then an independent agent with a fresh context,
   given only the claim and the code, tries to refute it: unreachable, already guarded, needs privileges
   the attacker lacks. Report only what survives, with a confidence level.
6. **Rate.** Critical: cross-tenant data, authentication bypass, remote code execution, exposed live
   secret. High, medium, low by impact and how easy the path is.
7. **Fix at the root.** Fixes are separate changes in the Spec lane (auth, tenant, secrets), after the
   owner reads the report. At the shared point (filter, guard, helper, policy), not call site by call site;
   a test that performs the attack and fails before the fix (`test-strategy`); the verifier reruns on the
   patch. A fix that changes behavior or a contract needs the owner's "ok" like any business change. A
   leaked secret is rotated, not just deleted from the code.
8. **Keep it from coming back.** The rule goes to the project's rules (`project-learning`), the automated
   check goes to CI where a tool exists, and `code-review` watches the class on every diff.

When the host offers a dedicated security scanner or plugin, use it for steps 4 and 5 and keep this
protocol for scope, proof, fixing and prevention.

## Brakes
Never exploit production or a third party, never pull real data out. Never print a secret you find:
report its location and type, and recommend rotation. No public disclosure. No fix that only hides the
symptom. Unverified scanner output is never reported as a finding.

## Output · Done when
Attack surface table, ranked threats, findings (id, class, attack path, evidence, severity, confidence,
fix), a "checked and fine" list so coverage is visible, and the fixes with their tests. Done when every
finding survived independent disproof or was dropped, and every fixed one has a test that failed before
the fix.
