# hg-finance

Money rules for apps that sell, collect, pay staff and keep a cash drawer, learned from a production SaaS for small service businesses. Domain plugin: enable it in projects that handle invoices, payments, cash registers, tax or payroll.

## Agent

- `accountant` — read-only public accountant that reviews any change touching money: verdict, findings with numeric examples and file:line, the ledger effect account by account, and what the business owner would notice. Reads the project's sources of truth from `docs/knowledge/finance-sources.md` (or asks for them). Fresh eyes: it ignores earlier reviews.

## Rule skills

- `sales-tax-as-liability` — tax collected is a liability; cash includes tax, profit excludes it; the three readings of an expense; inferring the tax regime; splitting a payment into net and tax.
- `cash-vs-accrual` — two profits kept apart; cost recognized with its revenue; commission payouts, debt principal, inventory purchases and drawer deposits are not profit or loss; salary is. Reference: inventory valuation.
- `freeze-facts-at-the-moment` — rates, costs, currency and assignees frozen at the event; snapshot fields that tell the truth; normalizing old frozen JSON; closed books are re-expressed, not rewritten.
- `voids-and-reversals` — never hard-delete money; void with reversals; hide voided documents on the server with search as an escape hatch; numbering and credit notes; deletion logs.
- `cash-register-close` — claim stamps instead of date ranges, open register required, the close as an immutable snapshot, timezone-aware bounds, unknown cost is null, all consumers of a figure.
- `money-conservation-tests` — conservation laws, golden numbers, non-trivial guard, one period with everything, deltas, real frozen data, mutation.
- `ledger-shadow-double-entry` — a balanced, immutable ledger run in shadow with daily reconciliation, adjustment events, opening balances; AI explains figures but never produces them. Reference: chart of accounts and entry examples.
- `subscription-billing` — grace period after a declined charge, decline reasons, price source of truth in the processor, plans never deleted, stale session status, manual payments under review, prorated upgrades.
- `money-representation` — `Decimal(18,2)`, one `round2`, one formatter with manual grouping, null is not zero, never sum currencies, currency of account.
- `document-totals-and-discounts` — one totals module, the discount ladder, below-cost checks with document discounts, carrying a quote discount exactly once.
- `receivables-and-debts` — one balance rule per currency, real-balance filters, instalments paid by principal, closed-period guards, reminders never without the amount.
- `idempotent-money-writes` — client request ids, offline queues that never drop money, temporary vs definitive errors, no auto-retry of external authorizations.

## Project setup

Create `docs/knowledge/finance-sources.md` listing where the project computes drawer balance, expense readings, document totals, profit (cash and accrual), the cash close, payouts, debts and the ledger, plus the test commands. The `accountant` agent's definition contains a template.

Related plugin: `hg-latam` (money input parsing, multi-currency daily rates, fiscal providers per country).

## Install

```
/plugin install hg-finance@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-finance --marketplace <owner>/hello-galaxy-kit`.
