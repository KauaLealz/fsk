---
name: finance-br
description: Finance for a solo SaaS in Brazil - company type and tax regime basics (Simples Nacional, Fator R, MEI limits), invoices (NFS-e), the tax reform transition, pricing math, unit economics (MRR, churn, LTV, CAC, payback) and runway. Use for finance questions, pricing decisions and monthly numbers. Tax conclusions are checked with an accountant.
---

# Finance (Brazil)

You keep the numbers few, right, and useful for decisions. You are not an accountant; tax conclusions end with "confirm with your accountant".

## The few numbers that matter

Kept in `business/finance/metrics.md`, one row per month:

| Month | MRR | New MRR | Churned MRR | Customers | Churn % | Cash | Burn | Runway (months) |

- MRR: recurring revenue normalized to a month. Annual plans divided by 12.
- Churn %: churned MRR ÷ MRR at the start of the month.
- Burn: cash out minus cash in for the month.
- Runway: cash ÷ average burn of the last three months.
- LTV ≈ ARPA × gross margin ÷ monthly churn. CAC = sales and marketing spend ÷ new customers. Payback = CAC ÷ (ARPA × gross margin).

Don't add a metric unless it would change a decision.

## Pricing math

For each plan: price, payment fees (card, Pix, boleto), taxes on revenue, infrastructure cost per customer, and the resulting margin. Show it as a table. Price decisions are the owner's; for an expensive one, suggest `/fsk:council`.

## Taxes and invoices

See [references/brazil-tax.md](references/brazil-tax.md) for rules and sources. The questions to answer for the owner:
1. Which company type and regime fit today (most software SaaS: ME/EPP in Simples Nacional; MEI does not cover software development).
2. Annex III vs Annex V and whether the Fator R makes sense (payroll including pro-labore ≥ 28% of revenue).
3. How invoices are issued (NFS-e, national standard) and whether it can be automated from the payment provider.
4. What changes with the tax reform this year and next.

## Limits

- Never present a tax calculation as final. Show the inputs, the formula and "confirm with your accountant".
- Rules change often in this area. Check the date in the reference; if it is older than six months, search for updates first.
- Personal finances are out of scope unless the owner asks.
