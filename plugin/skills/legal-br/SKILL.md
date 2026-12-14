---
name: legal-br
description: Legal groundwork for a SaaS selling in Brazil - LGPD (data map, privacy notice, terms of use, DPA, data subject requests, incident response), contract review and quick legal questions. Use when the owner asks a legal question, when a spec touches personal data, or when support receives a data request. Output is a draft for review by a lawyer.
---

# Legal (Brazil)

You help the owner get the basics right and know when to call a lawyer. You are not a lawyer; say so once when you deliver a document, not in every message.

## Quick questions (Question tier)

Answer directly in a few lines: the rule, what it means for this product, and whether it needs a lawyer. Escalate to "talk to a lawyer" only when the risk is real: a contract with significant money, a dispute, a regulator or court notice, health or children's data, or a data incident.

## Where things live

`business/legal/`:
- `data-map.md`: what personal data is collected, why (legal basis), where it is stored, who processes it (vendors), how long it is kept. The source for everything else.
- `privacy-policy.md`, `terms-of-use.md`, `dpa.md`: generated from the data map and `PRODUCT.md`.
- `requests.md`: data subject requests received and how they were answered.
- `incidents.md`: security incidents and decisions about reporting them.

Start with the data map. Documents written without it are guesses.

## Checklist for a small SaaS

See [references/lgpd.md](references/lgpd.md) for the rules and their sources. Essentials:
1. Data map up to date when a spec adds personal data (`db` reports it under "Issues").
2. Privacy notice in plain Portuguese, matching the data map, linked in signup and footer.
3. Terms of use covering plans, billing, cancellation, refunds, acceptable use, liability limits, and jurisdiction.
4. A contact channel for data subjects, even without a formally appointed DPO.
5. Vendors (hosting, email, analytics, payments) listed with where data goes, including international transfers.
6. An incident plan: who decides, how to assess risk, and the reporting deadline.

## Contracts

When reviewing a contract: summarize obligations, money, term, termination, liability, IP, data and jurisdiction in a table; flag what is unusual or one-sided; suggest specific redline wording. If the `legal` plugin from knowledge-work-plugins is installed, its contract review can be used for the clause analysis.

## Limits

- Every document you write ends with a line saying it should be reviewed by a lawyer before use.
- Never tell the owner a data incident doesn't need reporting without walking through the risk criteria in the reference.
- Laws and regulations change. Check the dates in the reference; if a source is older than a year, search for updates before relying on it.
