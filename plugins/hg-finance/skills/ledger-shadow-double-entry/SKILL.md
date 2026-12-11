---
name: ledger-shadow-double-entry
description: Adding a double-entry ledger to an app whose figures are computed from operational tables — run it in shadow first, entries balance per currency and are immutable, project every money write inside its transaction, daily reconciliation, adjustment events, opening balances, and why AI must not be the source of figures. Use when adding a new money write (payment, expense, void, payout, debt, stock movement, fiscal document), touching ledger/chart-of-accounts/journal/entries/reconciliation code, planning to make reports read from a ledger, or asking an LLM to compute financial figures.
---

# Shadow double-entry ledger

Most figure errors in small-business apps come from recomputing at read time from editable tables. A double-entry ledger is the structural fix: every money event posts an immutable, balanced entry, and figures become sums of entries. Switching a live product to it in one step is risky, so the ledger runs **in shadow** first: it posts alongside the existing tables, a daily reconciliation compares both, and reports move to the ledger only after weeks of clean reconciliation.

## Rules

1. **Each entry balances to zero per currency, enforced by the database.** Use a statement-level trigger (so all lines of an entry must be inserted in one statement), plus: a line's currency equals its account's currency, and an entry without lines cannot exist. Detect: line inserts in a loop.
2. **Entries are immutable.** No update, no delete — enforced by trigger. Edit = reversal + new entry; delete = reversal. The only bypass is a session flag used by test cleanup.
3. **Every new money write projects inside its own transaction.** Payment, reversal, change of payment method, void, expense (create/edit/delete), payout, debt and debt payment, counter sale, cash-close commission override. Anything that does not move money must not post. Detect in review: a new write to a money table with no projection call next to it.
4. **Shadow mode never breaks the operation.** Wrap the projection in a savepoint; on failure, record a projection-failure row and let the business operation continue. A kill switch env var turns it off. In tests, strict mode makes a projection failure fail the test.
5. **Reconcile daily and alert only on differences.** A read-only job compares the ledger with the operational tables per document and per balance, exits non-zero on any difference, and notifies only then (plus a periodic "still clean" summary). Treat every alert: either the ledger missed an event, or the reconciliation is wrong.
6. **The reconciliation and the projection share the same helper.** If a zero-total document legitimately posts nothing (100 % discount, no tax, no cost), reconciliation must use the same "lines of this document" function to decide that no entry is expected. A counter-test keeps a zero-total document with real cost flagged as missing.
7. **When a live value changes after an entry, post an adjustment event.** Assigning an employee or changing a rate after issue re-prices the commission; post a "re-costed" entry by difference, idempotent, and have the reconciliation compare against issued + re-costed.
8. **Opening balances come from a dry-run-by-default, idempotent script.** One "opened" entry per pre-cutover document against an opening-equity account (receivables and prior payments, debts and their paid principal, stock on hand). Applying in production requires an explicit confirm flag. Second run posts zero. Skip tenants whose currency changed (record why). Balance checks only run for tenants that were opened.
9. **Move reports to the ledger tenant by tenant, after a clean streak.** Plan phases: shadow → history/opening → reports read the ledger for a pilot tenant after ~30 clean days → everyone.
10. **AI explains figures; it never produces them.** LLMs get accounting flows wrong often enough (roughly one in five in published evaluations) that any figure must come from code. Give the model numbers already computed (and frozen closes' own figures), and let it explain, compare and flag.
11. **Fixing a posted document by SQL breaks the ledger.** If a document was issued wrong, the fix is void → reissue in the app, so both the tables and the ledger record it.

See `references/entries.md` for a minimal chart of accounts and entry examples.

## Checks before calling it done
- [ ] The new money write posts its entry in the same transaction, behind a savepoint.
- [ ] A database test in strict mode exercises the new path.
- [ ] Reconciliation knows the new event type and a mutation proves it catches a missing entry.
- [ ] Nothing updates or deletes ledger rows.
- [ ] No figure shown to users is produced by an LLM.
