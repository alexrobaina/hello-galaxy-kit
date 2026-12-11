---
name: cash-vs-accrual
description: What counts as income, expense, or just cash moving — cash-basis vs accrual-basis profit, when cost is recognized, why paying an accrued commission or repaying loan principal or buying inventory is not an expense, why salary is, and why "put cash in the drawer" is not a sale. Use when building or changing profit, income, expense, payroll/payout, debt payment, inventory purchase, cash deposit/withdrawal, counter sale, "invoiced vs collected" cards, or any formula like `revenue − costs`.
---

# Cash vs accrual: which money is profit

Small-business owners ask two different questions: "how much money came in?" (cash basis) and "was I profitable this month regardless of collections?" (accrual basis). Mixing them yields totals that mean nothing, and most mixing errors inflate profit — the direction in which a business goes broke. A second family of errors classifies cash movements as income or expense: the same money is then counted twice, or never.

## Rules

1. **Keep the two profits separate; never mix an accrual line into a cash cascade.** The cash-basis profit heads the cash close and must reconcile with the drawer. The accrual-basis profit ("profit on what was invoiced") is a separate card. Detect: a new line in the cash waterfall that reads invoices instead of payments.
2. **Revenue and its cost come from the same document.** If cost is recognized at collection, then "invoiced − costs of the period" counts the sale of unpaid work without the parts that went into it. Example: 5.000 invoiced and 1.000 collected; the costs of the period belong to the 1.000 collected, so "5.000 − those costs" reports about 4.600 of profit where the honest accrual figure is about 1.300. Compute accrual profit per document with one shared function that both bases call.
3. **Accrual cards declare their caveats.** Expenses are the paid ones (not accrued); unpaid parts are valued at current cost (there is no frozen snapshot yet); a line without cost makes the figure overstated, and the card says so.
4. **Paying an accrued commission is not an expense.** The commission became an expense when the sale was collected (`labourCost` in the profit snapshot). Paying the employee cancels a liability. It lowers the drawer and net cash flow, never profit. Recording it as an expense counts it twice — and a seeded "Salaries" expense category invites exactly that; warn on screen.
5. **A fixed salary is the exception: it is an expense when paid.** It was never accrued on any sale. It lowers profit and must not cancel commission debt (paying a salary does not settle what is owed for jobs). Detect: `netCashFlow = netProfit − payouts` where `netProfit` already subtracted salaries → double discount.
6. **Debt principal is not an expense; interest is.** Repaying principal cancels a liability; it leaves the drawer and does not touch profit.
7. **Buying inventory is not an expense.** It swaps cash for an asset; the cost hits profit when the part is sold. If inventory purchases are recorded as expenses *and* the sale subtracts parts cost, every purchase is counted twice. If the app has no purchase model, the honest interim fix is a "parts purchase" category that leaves the drawer but not profit, for businesses whose sales carry cost. Shrinkage goes to its own line, never into parts cost. See `references/inventory-valuation.md`.
8. **Putting cash into the drawer is not income.** A button labelled "Add income" that creates a deposit movement ("neither income nor expense") hides sales from the profit report — the user records a sale, it never appears, and the list labels it "income" so nobody keeps looking. Name the button for what it does ("Put cash in / Take cash out") and route real sales to a counter-sale flow. A verb beats a warning paragraph.
9. **A counter sale is a facade over the existing model, not a parallel income table.** Every unit of revenue should remain a payment on a document, so the profit snapshot, cash count, category breakdown, tax and orphan-payment checks keep working. The facade creates document + line + issue + payment in one transaction, checks open register and stock *before* writing, and must not trigger the auto-send meant for customer invoices.
10. **"Invoiced" is shown next to "collected", never added to it.** Issuing a document moves no money. The "invoiced in period" block has three explicit states: no movement; collected but nothing invoiced (collections of older documents, with the amount); both. A silent gap reads as "the app lost my data".
11. **"Still to collect" in a closed window does not shrink with later payments.** A signed close cannot change when reprinted; today's balance lives in receivables.
12. **Money already promised is shown as such.** A drawer that looks full while commissions owed and tax collected are pending leads owners to spend money that is not theirs. Show "of this, already committed" (tax of the period as a floor, commissions owed) computed by the **same pipeline** as payroll, never a faster parallel query.

## Checks before calling it done
- [ ] Each new money movement is classified: income, expense, liability settlement, asset swap, or drawer-only.
- [ ] A test pays a commission and asserts profit unchanged, drawer and net cash flow lower.
- [ ] A test pays a salary and asserts profit lower and commission balance unchanged.
- [ ] Accrual figures use per-document revenue and cost from the shared function.
- [ ] No label calls a drawer deposit "income".
