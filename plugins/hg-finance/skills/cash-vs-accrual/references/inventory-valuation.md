# Inventory valuation: the kernel

Many apps track inventory **quantities** but not **value**: a stock movement records how many units came in or out and never how much money. One side of the books is missing, and several defects follow from it.

## Failures this causes

1. **Double counting of purchases.** A seeded expense category such as "Parts purchases" invites recording restocks as expenses; when the part is sold, parts cost is subtracted again. Buying inventory swaps cash for an asset; it is not an expense.
2. **No correct way to record a purchase.** Without a purchase model, skipping the expense leaves no monetary record at all and the cash count does not close. The user has no right answer.
3. **Fossil cost.** If an inbound movement only updates the quantity, the unit cost is whatever was typed when the item was created. In inflationary markets the error is systematic, monotonic, and grows with every restock. Stock valuation and cost of sales inherit it.
4. **Unaudited cost edits.** A cost field anyone can edit without a log is the only money figure in the system with no history.
5. **No currency on the item.** Sales defend against mixed currencies; cost often does not.
6. **Shrinkage costs nothing.** A negative adjustment that does not cost anything partially cancels the double count above, so fixing one without the other moves profit unexpectedly.

## Target design

- Stock movements carry `unitCost`, `totalCost`, `currency`, `taxAmount` and the claiming register id.
- The item's cost becomes **derived** (weighted average, one writer) and stops being editable; corrections are revaluation movements.
- A purchase = inbound movement + cash withdrawal (paid now) or a payable (on credit). Never an expense row.
- Shrinkage goes to its own line in the profit cascade, never into cost of parts sold. Ship shrinkage together with the purchase model.
- Current costs migrate as an opening entry; keep a cost-history table so `costAt(item, date)` is answerable.

## Interim fix while the purchase model does not exist

A "parts purchase" expense category leaves the drawer but not profit (like debt principal), enabled only for businesses whose sales carry cost; warn when the share of sales with recorded cost is low (e.g. under 90 %), because those businesses then show purchases nowhere in profit.

## Parts-sold breakdown

When splitting the frozen parts cost of a period across items, **distribute** the frozen cost; never recompute `unitCost × quantity` (a second calculation free to disagree with the signed close). Weights must use the same cost rule as the engine, or cost silently migrates between items while the total still matches.
