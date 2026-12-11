---
name: freeze-facts-at-the-moment
description: Freeze money facts when they happen — commission rates, unit costs, exchange rates, assigned employee, currency — and never recompute past figures from data that is editable today; snapshot fields that describe their own value; normalizing old frozen JSON snapshots with declared missing keys; closed books are re-expressed, not rewritten. Use when adding or reading a snapshot, a "rate" or "cost" field, a fallback like `line.rate ?? employee.rate`, a frozen breakdown/JSON column, a backfill or repair script, a currency change, or when a user says "old numbers changed".
---

# Freeze facts at the moment they happen

When a past figure is computed at read time from data anyone can edit today (an employee's commission %, a catalogue cost, the shop's currency, who is assigned to the job), every edit silently re-prices history. Owners see last month change and stop trusting every number. The cure is the same everywhere: copy the fact onto the record at the moment of the event, read the copy forever after, and record later changes as explicit adjustment events.

## Rules

1. **A default is a suggestion that gets frozen onto the line.** Choosing an employee pre-fills the line's commission %; the line stores it; the invoice copies it; collection freezes the resulting cost. Changing the employee's % later touches nothing already recorded. Detect: `line.rate ?? person.rate` evaluated at payment or report time — that fallback reads live data and re-prices everything invoiced-but-unpaid.
2. **Freeze cost at issue, not at collection.** A catalogue line that does not store its unit cost on issue takes the cost when it is collected (or when a report runs), so the accrual basis, reports and AI summaries recompute with today's catalogue. Drafts follow the catalogue; issued documents read their own frozen cost. Instalments prorate the frozen cost.
3. **A snapshot field must describe the value it produced.** A snapshot that stores `labourCost: 10.000` (computed at 10 %) next to `commissionRate: 50` (copied from somewhere else) lies about its own money; worse, it seeds an editable override field — the owner opens it, sees 50 %, saves without changing anything, and the commission jumps to 50.000. Detect: snapshot inputs copied from a different source than the one the calculation used.
4. **Zero is a decision; choose with `??`, never `||`.** A stored 0 % means "pays no commission". `rate || fallback` replaces that decision with someone else's rate. Same for prices and discounts.
5. **If the form offers a control, the field must be stored.** A quote form that shows a commission % with a live preview but has no column to save it collects an answer and drops it; on reopen it is empty. Trace every offered input to a column and through every hop (quote → order → invoice → snapshot) with a database test that uses **different numbers at each layer on purpose** (25 % quoted vs 40 % default) — with equal numbers, losing the field is indistinguishable from working.
6. **When a live-derived value legitimately changes after issue, record an adjustment event.** Example: an employee is assigned after the invoice was issued; the commission becomes real. Post an explicit "re-costed" event (by difference, idempotent) to the ledger and the payroll, instead of letting the next read silently disagree.
7. **Currency and other context changes apply only forward.** Log each change with its effective time (a trigger-fed history table). Old documents keep the currency they were issued in.
8. **Read frozen JSON through a normalizer that declares what is missing.** A frozen breakdown stored as JSON and cast to today's type lies: old rows lack sections and figures the type calls required. Missing sections crash; missing figures become `NaN` (`-undefined`), which in a spreadsheet looks like data and gets copied by the accountant. The normalizer fills arrays, sanitizes every money figure to a finite number **and returns `missing` / `missingFigures`**. Every consumer checks `missing` first: an absent section prints "not recorded in this close"; an absent figure **omits the row** and is declared in a footnote. Filling without declaring turns a crash into a false statement.
9. **Fixtures cannot find this; render real old records.** Every hand-written fixture has all its fields. Run new consumers of frozen data against real historical rows (read-only copy) before shipping.
10. **Closed books are re-expressed, never rewritten.** You may fix a label (the currency symbol of an old close) from live data; you may not recompute its figures — documents behind it may have been deleted, and the frozen figure is then the only record left. Measure first: in a typical audit most closes re-derive exactly, and the few that do not are usually the ones whose source documents no longer exist.
11. **Any script that rebuilds a frozen figure reconciles before it writes.** Dry-run by default, idempotent, compares the rebuilt value against the frozen one, writes only on an exact match, and logs both values otherwise. A date-range backfill once stamped expenses created *after* a close onto it; rebuilding from the stamp would have turned a signed profit of +2.000 into −8.000.
12. **Reconstructed legacy snapshots are marked as such** and do not feed decisions that need the original fact (commission balances).

## Checks before calling it done
- [ ] No report or close reads a rate, cost, currency or assignee from a live table for an already-issued document.
- [ ] Every `??` fallback to live data is justified or removed.
- [ ] A test changes the live source after the event and asserts the past figure did not move.
- [ ] New consumers of frozen JSON go through the normalizer and handle `missing`.
- [ ] Repair scripts are dry-run, idempotent and reconcile-before-write.
