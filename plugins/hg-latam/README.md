# hg-latam

UX, copy, money input, currency, fiscal and legal rules for products used by small businesses across Spanish-speaking Latin America. Domain plugin: enable it in any project whose users are in the region.

## Rule skills

- `latam-ux-principles` — the canonical 12 principles (P1–P12): mid-range Android first, 48 dp targets, sunlight contrast, text at 130 %, one big number, nothing behind hover or long-press, tú, offline as normal, loading and empty states, color plus word, WhatsApp and per-country money; plus unconditional touch reachability and `returnTo` on detours. Reference: the 16-point review checklist and what does not apply.
- `spanish-copy` — neutral Spanish with tú, voseo→tuteo conversion, `del`/`al` contractions instead of `de ${x}`, glossary before catalogues, sparse country catalogues with fallback, visible missing keys, cross-country leak tests. Reference: conversion table.
- `whatsapp-links` — `api.whatsapp.com/send` instead of `wa.me` (emoji corruption), code-point lengths, one `openLink` function, choosing WhatsApp vs WhatsApp Business on Android.
- `money-input-latam` — parse `1.500,00` correctly, no numeric inputs for money, reject unreadable amounts, separators per currency, schema traps that produce English errors.
- `multi-currency-daily-rate` — daily rate pair, frozen rates, line-by-line local totals, dollarized economies, document currency from the setting, never guess the country, currency of account.
- `fiscal-per-country` — one provider per country with capabilities, rollout per provider, isolation tests, claim-before-call numbering, unknown outcomes, credit notes, signing pitfalls, honest non-fiscal footers. Reference: adding a country.
- `legal-terms-saas-latam` — consumer-safe B2B terms, limit never exclude, misconduct carve-out, terms reviewed with the feature, publish vs bump, server-served acceptance gate exempt from the paywall.

Related plugin: `hg-finance` (money representation, tax as liability, cash close, the `accountant` reviewer).

## Install

```
/plugin install hg-latam@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-latam --marketplace <owner>/hello-galaxy-kit`.
