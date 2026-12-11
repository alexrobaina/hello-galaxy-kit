---
name: money-input-latam
description: Reading money typed by Latin American users — parse "1.500,00", "1500,50" and "$1.500" correctly, never use input type=number for money, reject amounts that cannot be read instead of returning undefined, one canonical parser and one money field component, separators per currency, and devices without full ICU (Hermes). Use when adding or changing any price, cost, amount, payment, expense or discount input, form validation schemas for money (zod or similar), `parseFloat`/`Number()` on form text, `<input type="number">`, or when a user says "I saved the price and it still says missing price".
---

# Money input in Latin America

Many Latin American users write `1.500,00` (dot for thousands, comma for decimals). Code written for `1,500.00` turns it into `1.5`, drops the cents of `1500,50`, or returns `undefined` for `$1.500` — and `undefined` usually means "field not sent", so the save skips the column, the toast says "updated" and the price is still missing. A browser number input makes it worse: for text it cannot parse it reports an empty value while the user sees the number they typed.

## Rules

1. **One parser for every money field.** `readMoney(text)` understands both conventions, currency symbols and spaces, and every money schema is built on it (variants differ only in the floor `> 0` / `>= 0`, what empty means, and the message). Detect: `parseFloat`, `Number(x.replace(",", "."))` or a local regex on form text.
2. **An amount that cannot be read is rejected, with a message.** Never coerce it to `undefined`: in a partial update, `undefined` is indistinguishable from "nobody touched this field". Empty has an explicit meaning per field: required / leave the column alone / clear it (`null`).
3. **Money is never `<input type="number">`.** Use a dedicated money input component (and a form-library wrapper around it). Its value is **canonical text** (dot decimal, no grouping), parsed with the canonical parser, never re-parsed with the display parser.
4. **Percentages and quantities do use numeric inputs.** With a dot as thousands separator, a money field would read a quantity of "1.5" as 15. Write that in the money component's doc comment.
5. **Ambiguous separators follow the currency's convention.** `1.500` is one thousand five hundred where the currency writes `1.500,00`, and one point five where it writes `1,500.00`. Keep one table of conventions per currency (shared with the formatter) and use it to disambiguate a single separator.
6. **Format output manually, not with `toLocaleString`.** JavaScript engines on some devices (Hermes) ship without full ICU and silently drop grouping. See `money-representation` in hg-finance.
7. **Schema gotchas that produce English errors.** If a mobile client sends `NaN` for an empty field, the money union must accept `NaN` before the transform that explains it in Spanish, or the request dies with a generic "Invalid input". In schema libraries where `.optional()` after a transform changes key optionality (zod 4), put `.optional()` after `.transform()`; casting the type by hand compiles and breaks every form that omits the field.
8. **Every price must be writable where it is reported missing.** If a screen flags "missing price", it offers the fix for every line kind; a line without price is never pre-selected into an invoice at zero.
9. **No silent backfill of bad historical input.** Data saved wrong before the fix (prices of 1,5 that were 1.500) is surfaced by a filter ("no margin", "suspiciously low") and corrected by the user.

Examples of what the parser must return (convention `1.234,56`):

| Typed | Value |
|---|---|
| `1.500,00` | 1500.00 |
| `1500,50` | 1500.50 |
| `$ 1.500` | 1500.00 |
| `12,5` | 12.50 |
| `1.5.0` | rejected |
| `abc` | rejected |

## Checks before calling it done
- [ ] No money field uses a numeric input or raw `parseFloat`.
- [ ] Parser tests cover both conventions, symbols, spaces and rejection.
- [ ] A test saves a typed `1.500,00` end to end and reads 1500.
- [ ] Unreadable input shows a Spanish message, never "Invalid input".
