---
name: cash-register-close
description: Cash register sessions and the cash close (arqueo / cierre de caja / end-of-day close) — claim stamps instead of date ranges, open register required to move money, the close as an immutable signed snapshot, timezone-aware period bounds, overdue open registers, only cash moves the drawer, unknown cost is null not 0, declared caps, and every consumer of a close figure. Use when touching cash register open/close, cash counts, expected vs counted cash, shortages/overages, payment methods, per-period aggregation of payments/expenses/payouts/debt payments, or the close PDF/export.
---

# The cash close is a signed snapshot

A cash close answers "what money should be in the drawer, and what did we earn?" and is then signed. Two families of bugs break it: attribution (a payment, expense or payout counted by no close, or by two) and mutation (a figure someone already read changes later). Both are invisible until an owner counts real cash and the app disagrees.

## Rules

1. **Attribute by claim stamp, never by date range.** Each payment, expense, payout and debt payment stores the id of the open register that received it, stamped in the same transaction that reads the open register. The close aggregates by stamp — zero date arithmetic. Detect: `date BETWEEN periodStart AND periodEnd` on money rows. Why: a date-only column is midnight UTC; period bounds are local midnight. In any negative-offset timezone (all of Latin America) same-day records fall outside their own period, the drawer comes up short with no explanation, and the number freezes on close. Money recorded between a close and the next opening is counted by nobody.
2. **Moving money requires an open register — and the UI must not strand the user.** Creating a payment, expense or reversal with no open register throws a sentinel error (e.g. `CASH_REGISTER_CLOSED`); the screen catches it, offers to open the register inline, and **re-sends what the user already typed**. Issuing a document (no money moves) is not gated.
3. **The close verifies what it stamps.** Run the close as an interactive transaction and assert `stamped.count === counted.length`; abort on mismatch. Computing the figures before opening the transaction leaves a race where a record created in between gets stamped without being counted.
4. **A closed period cannot be reopened, and a new register cannot overlap a closed one.** Closing and reopening the same day would count twice.
5. **Period bounds are computed in the business's timezone, with an exclusive end.** Server-timezone bounds roll the "daily" close at 6–8 pm local. Use `[start, nextStart)` so there is no sub-second gap and DST is safe.
6. **Only cash moves the drawer.** Card, transfer and "other" methods appear in the method breakdown but not in expected cash. A payout or debt payment in another currency does not enter this drawer's count.
7. **Show the real period of an overdue register.** A "daily" register left open for weeks aggregates weeks of money under one day's label. Show the effective end and days overdue, and nudge to close.
8. **Unknown cost is `null`, never `0`.** A part sold without a recorded cost is not a 100 % margin line; it is a line nobody costed, and reporting it as profit is how a close inflates itself. A real zero cost (a gift) stays 0 — keep the two apart with `!= null`, with a test.
9. **Every figure of the close has several consumers; change them together.** A net-cash-flow figure typically feeds the screen, the mobile screen, the PDF, the monthly report and the API. Changing one and not the others makes the printed close hide an outflow the screen shows. List the consumers before editing.
10. **Caps are declared, and totals come from all rows.** When a list is capped (top N invoices), say how many are not shown, collapse the tail into a labelled row that keeps the total, and compute totals in the engine over all rows — never by summing the truncated list in a renderer. A cap constant documented as "enough for every customer" will be exceeded; check it against real volumes.
11. **Round the same way in every accumulator.** One method breakdown rounding per row and its neighbour not rounding gives cent differences on the same screen.
12. **A close stores both its figures and its full breakdown, and reads frozen figures afterwards.** The detail page of a closed register renders the frozen columns, not a live re-derivation. Old frozen breakdowns go through the normalizer (see `freeze-facts-at-the-moment`).
13. **The ledger of the close shows every payment, even ones that can no longer be costed.** Push the payment row before the profit computation; a payment whose document cannot be costed still moved money.

## Checks before calling it done
- [ ] Every money row type has a claim stamp written in the creating transaction.
- [ ] A database test runs in a negative-offset timezone (e.g. UTC−5) on purpose.
- [ ] A test creates a record between compute and close and expects the close to abort.
- [ ] Screen, PDF, export and API show the same figures for one close.
- [ ] Missing cost renders as "no cost recorded", not 0 and not 100 % margin.
