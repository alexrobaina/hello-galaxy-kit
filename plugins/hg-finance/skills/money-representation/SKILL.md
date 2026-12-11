---
name: money-representation
description: How money is stored, rounded, formatted and summed — Decimal(18,2) columns, separate precisions for percentages and exchange rates, one canonical round2 and one formatter, manual digit grouping, null is not zero, never summing different currencies, and choosing a period's currency. Use when adding a money column or migration, formatting amounts for screen/PDF/export, writing `toFixed`, `toLocaleString`, `Intl.NumberFormat`, `Math.round(x*100)/100`, summing amounts, showing a figure that may be missing, or handling more than one currency.
---

# Money representation

Money bugs that are not accounting bugs are representation bugs: a column that overflows for high-denomination currencies, a formatter that drops separators on one runtime, a rounding helper copied five times with three behaviours, a missing figure shown as `0,00`, two currencies added into one meaningless total.

## Rules

1. **Money columns are `Decimal(18,2)`.** `(10,2)` caps below 10^8 and overflows for currencies where a car repair costs tens of millions. Percentages `Decimal(5,2)`, exchange rates `Decimal(18,6)`. Never floats in the database. Detect: a new money column with any other precision.
2. **One canonical `round2`, and every copy points to it.** Implement it once, robust to binary noise (e.g. round on `Number(x.toPrecision(15))`), mirror it on mobile with a parity test, and delete local copies. Different rounding in neighbouring accumulators produces cent differences on the same screen.
3. **Derive the last component by subtraction.** When splitting an amount into parts (net + tax, instalments, prorated cost), compute all parts but one and get the last by subtraction so the parts sum exactly to the whole.
4. **One formatter for money on every surface.** Screens, PDFs, exports and mobile call the same `formatMoney(amount, currency)`. Do not route through it: exchange rates, percentages, quantities, dates, file sizes, or values meant to be copied into a payment app.
5. **Group digits manually, not with `toLocaleString`.** Some JavaScript runtimes on devices ship without full ICU (Hermes, for example) and silently drop separators; manual grouping renders identically in Node, browsers and devices.
6. **Separators follow the currency's convention, decided once.** Example: USD-style `1,234,567.00` vs `1.234.567,00` for currencies whose users write it that way. Keep the table in one place. For parsing input in these formats, see the `money-input-latam` skill in hg-latam.
7. **Unknown is `null`, never `0`.** A figure the server did not return shows "—", not `0,00` (a zero reads as "I sold nothing today"). A cost nobody recorded is `null` and is declared, not treated as free. Real zero stays zero; separate them with `!= null`.
8. **Never sum different currencies.** Every aggregate is per currency. A payment stores its original amount, currency and rate, plus its amount in the document's currency. A total that mixes 2.000.000 of one currency with 8.000 of another is wrong even if the symbol looks right.
9. **A period is denominated in one currency of account.** Use the configured currency if it appears; otherwise the currency with the most *payments* — never the one with the largest *amount* (comparing magnitudes across currencies is the same category error one level up). Payments in other currencies are listed separately as out-of-account and summed nowhere.
10. **Missing figures are omitted and declared, not printed as zero.** In exports especially: a `NaN` or `undefined` cell looks like data and gets copied into someone's spreadsheet.

## Checks before calling it done
- [ ] New money columns are `Decimal(18,2)`; rates and percentages have their own precision.
- [ ] No `toLocaleString`/`Intl` for money outside the canonical formatter; no local `round2`.
- [ ] A test asserts parts sum exactly to the whole after splitting.
- [ ] Missing values render as "—" or a declared omission.
- [ ] No sum crosses currencies; a test with two currencies in one period exists.
