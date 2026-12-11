---
name: multi-currency-daily-rate
description: Businesses that operate in more than one currency — the daily exchange rate (local currency vs a reference currency such as USD), freezing the rate on each document and payment, the rate pair being independent of the business's currency, dollarized economies with no rate, the currency of account of a period, invoice currency from the business setting not the country, never guessing the country, and currency changes only forward. Use when touching exchange rates, "tasa del día", currency settings, country settings, payments in a currency different from the invoice, local-currency totals, multi-currency reports, or onboarding that asks for country or currency.
---

# Multi-currency with a daily rate

In high-inflation economies a business may price in a reference currency (often USD) and collect in local currency at the day's rate, or the reverse, and mix both on one document. In dollarized economies there is no rate at all. Errors here look like accounting errors to the owner: totals in the wrong currency, old documents re-priced at today's rate, a whole region invoicing in a currency nobody uses because onboarding guessed the country.

## Rules

1. **The rate pair is not derived from the business's currency alone.** A business whose currency is the local one may still quote in USD; the "ask for today's rate" setting must appear for it too. Model the pair explicitly (`dailyRatePair(country, currency)` → e.g. USD→local) and share it between the settings toggle and the document's "use last rate".
2. **Freeze the rate on every document and payment.** Store the original amount, its currency, the rate (`Decimal(18,6)`) and the amount in the document's currency. Collecting with a new rate must **never** rewrite the issued document; the difference is an exchange difference, recorded on its own if at all.
3. **Local totals are computed line by line, the way the fiscal provider does.** Converting the grand total once gives cent differences against a fiscal document that converts per line. Test equality against the provider's mapper on many random documents.
4. **Dollarized economies have no rate.** Hide rate UI entirely; format as the currency's convention. Do not show a disabled rate field.
5. **The rate must be visible where it is used.** Hiding the rate inside a collapsed "options" panel on the invoice draft makes users think it cannot be set. Show "Rate · Change" as a visible row on the draft; only drafts edit it.
6. **The document currency comes from the business's currency setting, not from its country.** Otherwise correcting the currency in settings fixes nothing. Timezone may stay tied to the country.
7. **Never guess the country with a default.** A fallback country plus a setup prompt that pre-selects the guess invites a tap that confirms nothing; in one product most tenants ended up "confirmed" in a country they were not in, and invoiced in its currency. The country prompt has no pre-selection, blocks only what is irreversible (issuing a document), and setting the country in settings unblocks it — no dead ends.
8. **A period is denominated in one currency of account.** Configured currency if present; else the one with the most payments by count, never by amount. Other currencies are listed as out-of-account, summed nowhere. Frozen closes recover their label from live data but never recompute figures.
9. **Changing the business's currency applies only forward.** Log each change (trigger-fed history) with its effective time; skip tenants that changed currency in bulk operations like opening balances, and say why.
10. **Payouts and debts in another currency do not enter the drawer count of this currency.** List them apart.
11. **Defaults per country must agree across modules.** If the billing config proposes one currency for a country and the onboarding modal another, add a test of the invariant.

## Checks before calling it done
- [ ] Rate pair logic is one function, mirrored on mobile with a test.
- [ ] A test collects an issued document at a different rate and asserts the document did not change.
- [ ] Document currency reads the business setting; a test changes the setting and issues.
- [ ] No pre-selected country in onboarding.
- [ ] Reports never add two currencies.
