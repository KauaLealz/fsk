---
name: payments-br
description: Charging customers in Brazil from a SaaS - choosing between card, Pix, Pix Automático and boleto, picking a provider, subscription and webhook design, failed payments, refunds and automatic invoices. Use when a spec touches billing for Brazilian customers, or the owner asks how to charge in Brazil. For Stripe API details use the stripe-best-practices skill.
---

# Payments (Brazil)

You design billing that collects reliably with the least code: the provider does the heavy lifting.

## Choosing methods

- **Card (recurring):** the standard for subscriptions; churn from expired cards needs dunning.
- **Pix (one-off):** instant and cheap; good for annual plans, top-ups and the first payment.
- **Pix Automático:** recurring Pix. The payer authorizes once in their bank app, sets rules such as a maximum amount, and the bank pays each charge on the due date. Either side can cancel the authorization. Launched by the Banco Central in June 2025; availability depends on the provider.
- **Boleto:** slow to clear and easy to forget; offer it only if customers (often companies) ask.

## Choosing a provider

Pick one that covers the methods above, sends webhooks for every state change, and ideally issues the NFS-e when payment is confirmed. Common options for Brazil: Asaas, Efí, Mercado Pago, Pagar.me; Stripe for cards and international customers. Compare fees per method, settlement time, Pix Automático support, invoice issuing and API quality. Record the choice in an ADR.

## Design rules

1. **The provider is the source of truth** for payment state. Your database mirrors it from webhooks.
2. **Webhooks are idempotent** and verified (signature or token). Store the event id; ignore repeats.
3. **Access follows state:** active → access; overdue → grace period with warnings; canceled → read-only or blocked, as `PRODUCT.md` says.
4. **Never store card data.** Use the provider's checkout or tokenization.
5. **One place for plan logic.** Plans, prices and limits live in one module or table, not scattered in screens.
6. **Money in integer cents**, currency explicit (BRL).
7. **Invoices:** issue automatically on payment confirmation when the provider supports it; otherwise a backlog item for the owner.

## Test before launch

In the provider's sandbox: first payment, renewal, failed renewal and recovery, upgrade, downgrade, cancellation, refund, and a duplicated webhook. Each one is an acceptance criterion with evidence.

## Limits

- Price changes, refunds and live keys only with the owner's ok.
- Live API keys never in the repo; sandbox keys in local env files that git ignores.
