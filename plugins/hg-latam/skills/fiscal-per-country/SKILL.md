---
name: fiscal-per-country
description: Integrating certified electronic invoicing per Latin American country — one provider module per country behind a common interface with capabilities, no `if (country)` in UI, rollout and access per provider, country isolation tests, fiscal data in its own tables, claim-before-call numbering, unknown outcomes, credit notes instead of voids, signing pitfalls, honest non-fiscal disclaimers, and the checklist for adding a country. Use when adding or touching e-invoicing, tax authority or certified-provider APIs (SOAP/REST), fiscal document numbering, voiding fiscal documents, invoice legal footers, certificates/CMS signing, a new country, or a feature flag for fiscal rollout.
---

# Fiscal invoicing per country

Every Latin American country runs electronic invoicing differently: direct web services, mandatory certified providers, authorized digital printers, SOAP or REST, voids allowed for days or never. Code that branches on country in the UI turns each new country into a risk for the others. And the asymmetry that defines the design: a rejected request costs nothing, but an **authorization you fail to store** is close to irreparable — retrying it creates a second legal document.

## Rules

1. **One provider module per country/provider behind a common interface.** A core (`fiscal/`) that knows no country; each provider in its own folder, registered with one line in a registry. A boundary test fails if the core imports a provider or a provider imports another.
2. **Differences go through declared capabilities, not `if (country === …)`.** `capabilities: { cancel: { withinDays }, creditNote, withholding, contingency, multiCurrency, … }`. UI and services ask the provider what it can do. Country-specific copy (document labels, tax id names, local fiscal terms) is gated per provider.
3. **Rollout and access per provider, not one global flag.** Opening one country must not open another. Combine an env rollout (`none` / `all` / tenant ids) with a per-tenant access row an admin can toggle. Fiscal is opt-in per tenant: without an active profile, nothing changes, including numbering.
4. **Isolation test across every country.** A tenant of country A sees nothing of country B's fiscal UI or behaviour, and the active profile requires the tenant's *current* country to have that provider (a tenant that moves stops issuing). Include a mutation that proves the test catches a leak.
5. **Fiscal data lives in its own tables, not in invoice/tenant columns.** Profile (credentials per environment, encrypted), document (status, number, authority ids), attempts. One profile per environment, numbered separately; a demo connection never issues real documents in production.
6. **Claim before you call; store after.** Reserve the number (with an advisory lock per series) before calling the authority; write the authorization when it returns. If the process dies in between, a visible "unknown" state remains — not a silent duplicate. A unique index on (tenant, point of sale, document type, number) makes a duplicate unstorable.
7. **"Unknown" is a first-class state, resolved by querying the provider.** A sweep job asks the provider for the document status. Never auto-retry the authorization call (`retry: false`): a request that timed out *after* acceptance becomes a second document.
8. **Read the provider's code, not the HTTP status.** Some providers return errors with HTTP 200 and a code; some return the original result on a duplicate. Treat "duplicate" as reconciliation: same total → it is yours; different → number taken.
9. **An observation is not an error.** Some authorities grant the authorization *with* observations. Reading them as failure makes the user issue again → two authorized documents for one job.
10. **Voiding becomes a credit note.** Once documents are fiscal, "void" issues a credit note of the same document type (some countries allow cancelling within a few days, then credit note only). Issue the credit note **before** voiding internally and only void if it succeeds.
11. **Fiscal hooks never block the business operation.** Issue fiscally after the commit, before auto-sending; failures surface on the document, they do not roll back the sale. The ledger must be identical with and without fiscal (test it).
12. **Signing pitfalls.** Some crypto libraries sign happily with a private key that does not match the certificate and produce a valid-looking CMS the authority rejects with a generic auth error — assert key/certificate match yourself. Some services require the content *inside* the signature (attached), not detached.
13. **Framework trap: server-action files export only async functions.** Error classes and constants live in a separate plain module; the build finds this, the tests do not.
14. **Credentials and per-tenant tokens never go in the repo or logs.** Environment/secret manager for the platform's keys; encrypted columns for tenant credentials with a key that never rotates by accident (a key regenerated on each deploy makes stored credentials unreadable).
15. **Non-fiscal documents say so honestly.** Until a country is integrated, every document carries a footer naming the authority: "This document is for internal administrative purposes and is not a fiscal document under the rules of <authority>; the issuing business is responsible for issuing the fiscal document." Never claim certification you do not have. Snapshot the footer on each document at creation. Keep the terms of service in sync (see `legal-terms-saas-latam`).
16. **Translate provider error codes into actionable messages.** "Branch code invalid" means the tenant must configure the branch in the provider's portal — say that, not the code.

See `references/adding-a-country.md` for the checklist of everything a new country touches, fiscal or not.

## Checks before calling it done
- [ ] No `country ===` branches in UI or core for fiscal behaviour.
- [ ] Boundary and country-isolation tests pass, with a mutation run.
- [ ] Authorization calls have no automatic retry and an unknown state with a sweep.
- [ ] Numbering is reserved under a lock with a unique index.
- [ ] Ledger parity test with and without fiscal.
