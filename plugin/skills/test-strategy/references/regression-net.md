# Regression net for a product with users

The goal: no merge can break a critical journey, a screen's look, or accessibility without CI saying so.

## Build order
1. **Critical journeys list** (10 to 20): the flows that make the product work, written as user steps
   (sign up, the main create flow, the main daily task, payment, the admin's main task). Each one names
   the role and the expected result.
2. **Deterministic environment:** the stack started by one command, a seed that creates the same tenants,
   users and data every time, external services (payments, messaging, email, models) stubbed at the edge
   with recorded responses. No shared environment, no real third party.
3. **Journey tests** in the browser, one per journey, asserting what the user sees and what was stored.
   Stable selectors (roles, labels, test ids), no sleeps, each test creates or resets its own data.
4. **Visual checks:** a screenshot per key screen and width compared with an approved baseline; dynamic
   content masked; a baseline changes only in a reviewed commit with the reason.
5. **Accessibility:** an automated checker on every screen the journeys visit; serious violations fail.
6. **Contracts between services:** schemas validated on both sides in their own CI jobs.

## Running
| Trigger | Runs | Target time |
|---|---|---|
| Pull request | Unit, contract, the journeys touched by the change, visual and accessibility for touched screens | ~10 min |
| Merge to the deploying branch | Everything above for all journeys; this is the deploy gate | ~20 min |
| Nightly | Full suites, load checks against budgets, eval suites with real models, dependency scan | as needed |

## Flakiness
A test that fails without a code change goes to quarantine the same day with an owner and an item; it
keeps running but stops blocking. Quarantine has a limit; a test there for two weeks is fixed or deleted
with a reason. Retrying until green is not a fix.
