---
name: voids-and-reversals
description: Voiding, cancelling, deleting and correcting money documents — never hard-delete, void with reversing entries, hide voided documents by default on the server with escape hatches, numbering gaps, credit notes once documents are fiscal, deletion logs, and voids across periods. Use when adding delete/void/cancel/annul/refund buttons, "remove test data" requests, list filters for cancelled documents, invoice numbering, or any `delete` on payments, expenses, invoices, debts or payouts.
---

# Voids and reversals: never delete money

A deleted money record leaves no trace: nobody can say who removed it, when, or how much — and the cash count, the closes and the reports silently disagree with what the owner remembers. Requests like "let me delete my test invoices" are reasonable, but any rule that decides what is deletable ends up deleting real history. Money documents are voided with reversing entries and hidden, never removed.

## Rules

1. **Void writes reversals; it does not delete.** Voiding an invoice writes negative payments and negated profit snapshots that net the original. Corrections are reversal + new record. Detect: `delete` / `deleteMany` on a payment, invoice, expense, payout or debt payment.
2. **A closed register or closed period is a hard brake.** Nothing it already counted may change; deleting or editing a record a closed close counted is rejected. Detect: write paths that do not check the claiming register's status.
3. **Hide, don't remove, and hide on the server.** Voided/cancelled documents are excluded by the list endpoint's default filter (so web, mobile and old app versions inherit the same behaviour), not by a screen filter.
4. **Two escape hatches, and the second is the one that gets lost:** the explicit status filter, **and search**. Searching a document number must return it even if voided — "no results" for a document that exists is worse than showing it voided. Pin it with a test; a future "simplification" of the status filter removes it silently.
5. **The default chip says "Active", not "All".** A control labelled "All" that hides things is a lie the user discovers the day a document is missing.
6. **Offer only filters that can return something for that role.** An option that always returns empty for a role (e.g. "Delivered" for a user whose list only contains work in progress) is removed for that role, on web and mobile alike.
7. **Numbering gaps are cosmetic only while documents are not fiscal.** The day documents feed certified electronic invoicing, the number belongs to the authority or provider, voiding becomes issuing a credit note of the same document type, and gaps matter. Mark the code that relies on "gaps are cosmetic" so it is revisited.
8. **When a deletion is truly allowed, keep a deletion log in a separate table.** Store what it was, who, when, an *optional* reason (a required reason teaches people to type "asdf") and the full row to restore it. A separate table beats a `deletedAt` flag when many places read the table — forgetting the filter in one of a dozen readers puts a deleted expense back into a cash count.
9. **Usage counters count creations, not live rows.** Do not decrement a quota counter on delete: delete-and-recreate would dodge the quota, and the counter is often the only trace that something existed.
10. **A void in a later period belongs to both periods.** The document still counts in its issue period (accrual) and the reversal subtracts in the void period. Do not move the original out of its month.
11. **A reversal is not a business event to analyse.** A negative payment dated today must not be classified as "sold below cost" or "zero margin"; mark reversed rows and filter `revenue > 0` (but keep gifts: revenue 0 with real cost is a loss, `>= 0`).
12. **Voiding a debt with payments removes only the outstanding part.** What was paid stays paid.

## Checks before calling it done
- [ ] No hard delete of a money record; deletions go through a log table if allowed at all.
- [ ] A test voids a document paid in a closed period and asserts the close did not move.
- [ ] A test searches a voided document's number and finds it.
- [ ] A test voids last month's document this month and checks both months.
- [ ] Every void path checks the open register and the closed-period guard.
