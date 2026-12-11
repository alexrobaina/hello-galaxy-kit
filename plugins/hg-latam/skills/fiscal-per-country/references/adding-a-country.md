# Adding a country

Everything a new Latin American country touches, fiscal integration or not. Patterns, not values: confirm current tax rates and rules with an official source when you add a country.

## Configuration

- **Currency and format.** Local currency or USD; separator convention (`1,234.56` vs `1.234,56`). Dollarized economies (USD as legal tender) have no exchange rate: hide rate UI.
- **Sales tax.** Name (IVA, IGV, ITBMS…) and default rate. A tenant's own default rate may be `null` meaning "no tax on new documents"; `null` must not silently take the country rate. Setting it is the tenant's decision.
- **Timezones.** Some countries have more than one (islands, regions); offer the list.
- **Business tax id.** Label and format validation (e.g. a fixed digit count). The first segment of the customer-document label is the *business's* tax label.
- **Customer documents.** National id, tax id for companies, passport, residence card — usually optional, placeholders rather than hard validation.
- **Payment methods.** Local wallets and QR apps mapped to generic categories (transfer, card) so cash counts and reports keep working. Methods that stopped being mandatory (a currency made optional by reform) become optional methods.
- **Vehicle or asset identifiers.** Plate formats per country (cars and motorcycles differ) if the product uses them.
- **Recurring compliance dates.** Registration, inspection, insurance, licence renewals, if the product reminds them.
- **Vocabulary.** Country catalogue overrides through the glossary; mark low-confidence words to confirm with the first customer.

## Legal

- Non-fiscal footer naming the country's authority and its document names ("not an invoice, credit note or electronic document authorized by <authority>").
- Terms of service: add the country to the list of authorities in the non-fiscal clause (publishing text, not bumping the acceptance version, unless the change is material).

## Code traps

- Country codes hardcoded in validation enums and in `Record<CountryCode, …>` maps (PDF templates, defaults): the compiler finds some, a grep finds the rest.
- Defaults that must agree across modules (currency proposed by billing config vs onboarding).
- Country landing page and the "countries we serve" count in marketing.

## Existing tenants

A business that signed up before its country existed picked another one. Fixing it is a production data change: check documents and currency first, change country and timezone with explicit approval and a backup of the previous state.
