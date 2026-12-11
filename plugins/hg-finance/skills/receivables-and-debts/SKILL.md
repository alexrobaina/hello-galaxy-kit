---
name: receivables-and-debts
description: Customer receivables and business debts — one debt rule per concept, balances per currency, overpayment is not debt, filtering "with debt" by real balance, instalment status from principal paid, rejecting overpayment of an instalment, principal vs interest, closed-period guards on debt payments, and collection messages that never go out without the balance. Use when touching accounts receivable, "who owes me", customer balances, debts/loans/instalments/payment plans, debt payments, overdue alerts, or a WhatsApp/email collection reminder.
---

# Receivables and debts

Balances are where small inconsistencies become wrong phone calls: a customer listed as owing who does not, an instalment marked paid after a tenth of it was paid, a reminder sent without the amount. Each comes from a second, slightly different definition of "debt" or from status flags set by a shortcut.

## Rules

1. **One rule per balance, shared by every screen.** The customer's debt on their profile, the receivables list and the collection screen call the same function (mirrored on mobile with a parity test). It counts issued and partially paid documents, reads each payment in the document's currency, groups **per currency**, and treats overpayment as credit, not debt.
2. **Filter "with debt" by the real balance, in the query.** `documents.some({ status: ISSUED })` lists customers with an overpaid or zero-total issued document as debtors and inflates pagination. Compute the set of debtor ids from balances in SQL; fix both places if the rule changes, with a database test.
3. **An instalment is paid when the principal paid covers it.** `paid ⇔ Σ principal of its payments ≥ amount`; interest does not count. Marking an instalment paid as soon as a payment names it lets 100 of 1.000 settle it; the total balance stays right while the schedule, "next instalments" and the payment modal lie. Recompute status on delete too.
4. **Overpaying an instalment is rejected (or explicitly split), never silently absorbed.** Pick one policy, write it in the rule, test it. A free payment against the whole debt stays available.
5. **Principal is not an expense; interest is.** Debt payments leave the drawer; only interest lowers profit (see `cash-vs-accrual`).
6. **Debt payments obey the same closed-period guard as everything else, on create and on delete.** Compare by calendar date with a shared helper; comparing a date-only column (midnight UTC) against local period instants makes the guard never fire for same-day payments in negative-offset timezones. Prefer a claim stamp to the open register (see `cash-register-close`).
7. **A debt with payments cannot be deleted; cancelling removes only the outstanding part.** Store `cancelledAt`; reject payments on a debt in a closed month, and warn when a selected range includes closed months.
8. **A collection message never goes out without the balance.** The "send reminder" button stays disabled while the balance is loading or failed; otherwise it sends a greeting without the amount to someone who owes money.
9. **Debts in another currency are listed apart, not added.** Exports list them separately.
10. **Overdue alerts use the document's due date in the business's timezone.** A due date is a calendar date; compare calendar to calendar.

## Checks before calling it done
- [ ] One balance function; mobile mirrors it with a test.
- [ ] A test with an overpaid document and a zero-total document asserts the customer is not a debtor.
- [ ] A test pays 100 of a 1.000 instalment and asserts it stays pending.
- [ ] Create and delete of debt payments both run the closed-period guard.
- [ ] Reminder actions are disabled until the balance is known.
