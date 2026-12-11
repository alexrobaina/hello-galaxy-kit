---
name: document-totals-and-discounts
description: Quote and invoice totals — one calculation module, the order line discount → subtotal → document discount → tax, explaining the gap between the sum of lines and the total, below-cost checks that include the document discount, carrying a quote's discount to the invoice exactly once, and lines with no price. Use when touching line items, discounts (percentage or fixed), tax rate on documents, quote-to-invoice conversion, totals cards, PDFs of quotes or invoices, margin or "sold below cost" warnings, or "missing price" states.
---

# Document totals and discounts

The math of a document is simple and copied everywhere: the form's live preview, the server action, two PDFs, mobile. Each copy drifts. Discounts then hide in places a line-level check cannot see, and a quote's discount quietly fails to reach the invoice — the customer pays the quoted price and is left "owing" the discount.

## Rules

1. **One module computes document totals; everything calls it.** Server actions, live totals in the UI, every PDF and the mobile mirror (with a parity test). Order: line gross → minus line discount → Σ = subtotal → minus document discount → plus tax. Edit the math only there. Detect: arithmetic on `quantity * unitPrice` outside that module.
2. **Explain the ladder between lines and total.** Lines that sum 1.000 and a total of 900 with nothing in between reads as a bug. Show subtotal, document discount and tax. When reading frozen data that did not store the discount, derive it: `discount = Σ lines + tax − total`, and check the identity holds on real data before trusting it.
3. **A below-cost check must include the document discount.** Line-level margin checks see line discounts only; a 40 % document discount on lines with healthy margins still sells the document below cost. Prorate the document discount across lines (the same factor the profit engine uses) and warn on the totals card while the discount is being edited. Reuse the profit engine; do not write a second margin rule. Pin with a test that, without a document discount, the document check equals the line check for every line shape.
4. **"Sold below cost" is a business finding, not a data-integrity warning.** Show it where accrual results are shown, not in an "incomplete figures" band.
5. **A quote's discount reaches the first live invoice automatically, exactly once.** The invoice created from a quote inherits its discount and tax, pre-filled and visible. Mark the invoice that consumed the discount and decide under a lock on the order, so a second invoice from the same order does not apply it again. If the user changes it, send an explicit "do not apply" flag. Old clients that send no flag keep working. Detect: discount offered only behind a collapsed "Apply" control.
6. **A line without a price is visible and fixable — never silently zero.** "Missing price" must offer the fix for every line kind, and a line without price must not enter an invoice pre-selected at 0.
7. **Classify lines by what they are, not by how they were typed.** A hand-written bundle ("full oil change 250") with no inventory link resolves to labour, so the oil never reaches parts cost and commission is paid on it. Prefer linking to catalogue items; flag unlinked bundles.
8. **Outsourced lines are checked before line type.** A line done by a third party has a cost even if it looks like labour; check `isOutsourced` first. Who did it is internal data that never prints on customer documents.
9. **Public payloads are allow-lists.** Unit cost, commission rate and supplier name never leave the server in a customer-facing document or link; add a test per sensitive field.

## Checks before calling it done
- [ ] All totals come from the single module; mobile has a parity test.
- [ ] A test applies line discount + document discount + tax and checks the ladder.
- [ ] A test converts a discounted quote twice and the discount applies once.
- [ ] A below-cost test uses a document discount on lines that pass individually.
- [ ] Public payload tests cover cost, commission and supplier fields.
