---
name: spanish-copy
description: Writing Spanish UI copy for several Latin American countries — neutral Spanish with tú, converting voseo to tuteo (irregular imperatives, enclitic accents), the contractions "del"/"al" and never concatenating "de ${x}", a per-country glossary decided before catalogues, sparse locale catalogues with fallback, missing keys that stay visible, and tests against vocabulary leaking between countries. Use when writing or reviewing any Spanish user-facing text, i18n catalogues (es.json, es-XX.json), translation keys, template strings that build sentences, error messages, emails, or when copy contains "podés", "vos", "acá", "de el" or country-specific words (carro, auto, placa, patente, llanta, caucho).
---

# Spanish copy for many countries

A product sold in several Latin American countries reads foreign the moment it uses one country's grammar or words: voseo ("podés") reads as one region's grammar to everyone outside it, and words like "caucho" (tyre) or "cajuela" (car boot) belong to a single country each. Readers in voseo countries read neutral tú software every day without friction; the reverse is not true. And sentence-building templates produce errors like "de el período" on screens that talk about money, where a typo undercuts the number next to it.

## Rules

1. **Neutral Spanish with tú everywhere.** "puedes", "elige", "escribe" — no vos, no usted in product copy. Vocabulary varies by country through i18n; grammar does not. Detect: grep for common voseo forms (`podés`, `tenés`, `querés`, `elegí`, imperatives ending in stressed `-á/-é/-í`).
2. **Convert voseo carefully; stripping the accent is usually wrong.** Use the table in `references/voseo-to-tuteo.md` (irregular imperatives, enclitics that gain an accent, words identical in both variants that must not be "fixed"). Prefer "aquí/allí" over "acá/allá".
3. **Never concatenate `de ${x}` or `a ${x}`.** When `x` may start with "el", you print "de el" / "a el". Use helpers `deOf(x)` / `aOf(x)` that contract only the bare article: "de el período" → "del período", but "de este período" stays (a naive `.replace("de el", "del")` later generalized produces "deste"). Mirror the helper on mobile; keep tests on one side. Detect: template literals with `de ${` or ` a ${`.
4. **Decide a term in the glossary before writing it to a catalogue.** A `GLOSSARY` file per project records each concept, the neutral base word and each country's word with a confidence level ("confirm with a customer" when low). Catalogues are generated from decisions, not the other way round.
5. **The base catalogue is neutral; country catalogues are sparse overrides with a fallback chain.** `es-XX → es`. Every country, including the ones whose word seems "default", overrides its own terms.
6. **A missing key renders the key, not an empty string.** Gaps must be visible in review, not blank.
7. **Derive dependent labels from the country's declared noun.** If "tyre" is a country word, photo labels like "front left tyre photo" are built from it so gender agreement follows ("cubierta delantera izquierda" / "caucho delantero izquierdo"). Hardcoded label maps leak one country's dialect to all others and drift between duplicated copies.
8. **Every localizer walks every field.** A localizer that translates `questions` but not `photoRequirements` makes those labels untranslatable whatever the catalogue says. Same screen must not mix translated and hardcoded words.
9. **Guard with a test against cross-country leaks.** Assert that no country-exclusive word appears in another country's catalogue, and that a country that renames a noun also has the derived keys. Words shared by several countries (e.g. one term used in two Southern Cone countries) are listed as shared, not exclusive.
10. **Errors in the user's language say what to do.** Validation failures reach the user as a coded error with a Spanish message, never a raw "Invalid input" in English or an internal reference id.
11. **Spanish user-facing text is product content; code, comments and keys stay in English.** Values that cross a boundary (routes, storage keys) keep their spelling.

Examples (user-facing copy, Spanish):

| Avoid | Write |
|---|---|
| `Podés elegir la fecha acá` | `Puedes elegir la fecha aquí` |
| `` `Ingresos de ${periodNoun}` `` → "Ingresos de el período" | `` `Ingresos ${deOf(periodNoun)}` `` → "Ingresos del período" |
| `Error: Invalid input` | `Escribe el monto como lo ves en el recibo, por ejemplo 1.500,00` |

## Checks before calling it done
- [ ] No voseo or usted in new copy; irregulars checked against the table.
- [ ] No `de ${` / `a ${` templates.
- [ ] New country words entered in the glossary first.
- [ ] Cross-country leak test passes.
- [ ] Missing keys are visible, not blank.
