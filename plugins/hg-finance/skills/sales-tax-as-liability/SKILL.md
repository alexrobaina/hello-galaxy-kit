---
name: sales-tax-as-liability
description: Sales tax / VAT / IVA / IGV / GST handling in an app that sells, collects and records expenses — tax collected is a liability, cash includes tax and profit excludes it, the three readings of an expense (outlay, cost, tax credit), inferring whether the business charges tax, splitting a payment into net and tax, and customer withholdings. Use when touching tax rates, invoice totals, payments, expenses with tax, profit or income reports, dashboards with "income" or "profit", cash counts, tax settlement screens, or any code that adds `taxAmount` to something.
---

# Sales tax is a liability, never income

The business collects sales tax on behalf of the tax authority. It is money that passes through the drawer but belongs to someone else. When a report adds the tax collected to income, profit is inflated by exactly the tax — and the owner reads a cash figure as if it were profit and spends money that is owed. The opposite error exists on expenses: counting the tax on a supplier invoice in the wrong reading produces phantom shortages in the cash count or a "tax credit" the business can never recover.

## Rules

1. **Two views, both correct: cash includes tax; income and profit never do.** The drawer and the cash count see the gross money that moved. Revenue, profit, margins and every "income" card are net of tax. Detect: any profit/income aggregation that sums raw `payment.amount` (tax-inclusive) instead of the net portion; two places in the app that both call something "net profit" and compute it differently.
2. **An expense has three readings, and each consumer must pick the right one.** *Outlay* = what left the drawer = amount + tax, always. *Cost* = what lowers profit = amount if the business recovers input tax, amount + tax if it does not. *Tax credit* = tax if recoverable, else 0. Invariant `cost + credit === outlay`, with a test. Detect: the cash count using cost (phantom shortage equal to the tax), or profit using outlay for a tax-registered business.
3. **The cash count reconciles against outlay, never against cost.** In one screen, the same expense must count the same way everywhere. Example: an expense of 100 + 16 tax; profit used 116, the drawer breakdown used 100 → every taxed expense produced a 16 "shortage". Detect: two helpers on one screen reading `amount` vs `amount + tax`.
4. **Infer the tax regime from sales evidence, not from expenses and not from a toggle.** "Has this business ever issued a document with tax?" is the honest signal. Tax printed on a supplier invoice proves nothing: a business not registered for tax still receives it and can never recover it. A configuration toggle adds friction and is usually asymmetric with what the sales side already infers. Detect: a new "tax registered" setting, or a rule that looks at expense tax to decide recoverability.
5. **When unsure, the tax is cost.** The two errors do not cost the same: treating unrecoverable tax as credit lowers expenses, *raises* profit and shows a credit balance that does not exist. Overstating profit is the dangerous error; understating it is the safe one.
6. **A payment carries a proportional share of its own document's tax, and net is derived by subtraction.** `split(payment, documentTotal, documentTax) → { tax: round2(payment × documentTax / documentTotal), net: payment − tax }`. Per document, not a global rate, so documents with and without tax mix correctly. Deriving `net` by subtraction guarantees `net + tax === payment` — no orphan cents between "income without tax" and the drawer. Detect: both `net` and `tax` computed by multiplication.
7. **The taxable base is derivable; do not store a second copy.** `taxableBase = subtotal − documentDiscount = total − tax`, guaranteed by the single totals module. A stored copy is a second source free to disagree.
8. **One source of truth for headline figures.** A dashboard that builds its own query ("only fully paid invoices", raw amounts) will disagree with the profit and loss report. Dashboards call the same function as the report. Detect: a new query for "income this month" outside the finance module. Side check: gating the finance block by role must happen in the shared function too.
9. **Customer withholdings are a settlement, not cash.** When a customer withholds part of the tax and pays the rest, the withheld portion settles the receivable and becomes a "tax withheld by customers" asset. It is excluded from drawer income and from "collected" figures, lowers tax payable, and still counts for profit and commission (the sale was 100 %). It cannot be edited by hand; a different amount is reversal + new.
10. **Fixing a read-time calculation fixes history for free; frozen closes need a reconciling script.** Reports computed on read correct themselves. Closed periods are frozen and must be repaired by a script that rebuilds the figure, **compares against the frozen value and only writes if it matches to the cent**, logging before/after of any figure someone already read. See `freeze-facts-at-the-moment`.

## Checks before calling it done
- [ ] No income/profit figure sums tax-inclusive amounts.
- [ ] Every expense consumer names which reading it uses (outlay / cost / credit) and the invariant test exists.
- [ ] A test mixes a taxed and an untaxed document in one period, plus a partial payment.
- [ ] A test proves an expense with tax causes no cash-count difference.
- [ ] Dashboards, reports, PDF and mobile all read the same function.
