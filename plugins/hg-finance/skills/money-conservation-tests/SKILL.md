---
name: money-conservation-tests
description: How to test money code so the tests have teeth — conservation laws (sum of rows equals total), golden numbers verified by hand, a "scenario is not trivial" guard, one period with every feature interacting, deltas for non-income cash, database tests for persistence, distinct numbers per layer, rendering real frozen data, and mutation to prove the tests fail. Use when writing or reviewing tests for profit, cash close, invoices, discounts, tax, commissions, payouts, exports or PDFs of financial figures, or when a finance test "passes" suspiciously.
---

# Money conservation tests

Finance suites usually test one scenario at a time — one discount, one tax, one commission — and each one closes. The discrepancies customers report come from the *interaction*: a document discount plus tax plus a partial payment plus a commission in the same period. And a conservation law (`Σ rows == total`) passes trivially when everything is zero. These rules make finance tests prove something.

## Rules

1. **Build one period with everything at once.** Line discount + document discount + tax + stocked part + part bought outside + labour with commission + outsourced line + partial payment + counter sale + expense with tax. Isolated scenarios do not find interaction bugs.
2. **Assert conservation laws.** `Σ per-car rows == period total`, `Σ per-method == total collected`, `cost + credit == outlay`, `net + tax == payment`, `Σ parts-sold rows == total parts cost` (to the cent). A table customers look at with no conservation assertion is a table that can be broken silently.
3. **Add golden numbers verified by hand.** Conservation proves consistency, not correctness: both sides can be equally wrong. Compute the expected profit, tax and cash on paper and assert the exact values.
4. **Guard that the scenario is not trivial.** Assert that revenue, cost, tax and commission are all non-zero before the laws run. Every conservation law passes when everything is 0; this guard is what makes the rest meaningful.
5. **Measure deltas for money that is not income.** For reversals, collections of old invoices, debt payments (principal vs interest), salary vs commission and payouts in another currency, assert the *change* in each figure (profit, drawer, net cash flow), not absolutes.
6. **Use distinct numbers at each layer.** 25 % quoted vs 40 % default; 1.000 vs 1.250. With equal numbers, a lost field looks like a working one. Watch for fixture collisions too: a margin test passed while printing the bare cost because `600 − 300 = 300`.
7. **Test persistence against a real database, not only pure math.** Pure calculation modules are usually well tested; the holes live in loaders, transactions, claim stamps and timezone bounds. Every money feature needs database tests; run at least one in a negative-offset timezone.
8. **Test the whole chain to the artifact.** Data → engine → PDF/spreadsheet → extracted text. Renderers mix sources (a footer that sums rows while the header reads period totals agree today and nothing guarantees it).
9. **Render real historical frozen records.** Hand-written fixtures always have every field; real old snapshots lack keys and produce `NaN` or crashes. Run new consumers against a read-only copy of real closes.
10. **Prove the test has teeth by mutation.** Break the engine on purpose (`revenue * 0.99`, `if (doc.orderId == null) continue`), confirm the tests go red in every layer that should notice, then revert and check `git diff` is clean. Do it whenever you touch these tests.
11. **No early returns in tests.** `if (!register) return` makes a test "pass" by skipping as soon as data is missing — or fail only once data exists. Use explicit setup and `expect` instead.
12. **Before building a detector, grep whether the figure is already computed.** Finance code often has complete, tested modules with zero consumers (a "below cost" figure computed, frozen and aggregated, rendered nowhere). The work may be wiring, not engine.

## Checks before calling it done
- [ ] One integration scenario combines all money features in one period.
- [ ] Each customer-visible table has a conservation assertion and at least one golden number.
- [ ] A non-trivial guard runs before the laws.
- [ ] Mutation was run and the red tests were observed.
- [ ] No `if (...) return` inside a test body.
