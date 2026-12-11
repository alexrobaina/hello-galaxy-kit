---
name: subscription-billing
description: Charging customers for a SaaS subscription — grace period after a failed charge, reading card decline reasons, telling the customer, the plan price source of truth (database vs payment processor), plans never deleted, one catalogue module, stale session status, expiry paths in lockstep, manual/crypto payments under review, renewals and upgrades for manual payers. Use when touching plans, pricing, checkout, payment webhooks (Stripe or similar), past_due/expired/read-only status, paywalls, trial expiry, manual payment approval, or when a customer says "I paid and I'm still blocked" or "my card is declined".
---

# Subscription billing

Subscription bugs hit the people who pay: a declined card locks the app instantly, a paid customer keeps seeing the paywall, a price change in the database never reaches the processor, a hardcoded promo date silently moves new sign-ups to another plan. In markets where many cards are debit or prepaid, failed recurring charges are the normal case, not the edge case.

## Rules

1. **A failed charge starts a grace period, not a lock.** Processors retry for days; locking on the first `past_due` punishes customers who pay the next day and they experience it as "I paid and it blocked me". Record `pastDueSince`, keep the app usable for a fixed grace (e.g. 7 days), and route every gate through **one** rule (`isReadOnly(tenant)`). Detect: `past_due` listed in an "inactive statuses" array in middleware or mobile.
2. **Tell the customer, once per event.** A declined card and a manual renewal about to expire each produce a notice, deduplicated per invoice/period in a notices table. Silent failures become churn.
3. **Read the decline reason before reading the code.** "My card is declined" is usually the issuer: `insufficient_funds` (prepaid), `transaction_not_allowed` (debit cards that refuse recurring or foreign charges), `try_again_later`, high risk-score blocks. Look at the processor's charge outcome, then compare the subscription status with the tenant's access status. A customer whose automatic charges always fail but manual payments pass needs a manual or alternative method, not a code fix.
4. **The processor holds the real price.** Changing the plan's price in the database does not re-price the processor's product; setup scripts usually skip plans that already have a processor id. Verify in the processor dashboard before assuming what customers are charged, and change prices there deliberately (new price object, migration of subscriptions).
5. **Plans are never deleted; they are retired.** Subscriptions reference plans by foreign key forever. Retire with `isActive: false`; admins still see retired plans (labelled) so support can restore what was sold.
6. **One module decides the catalogue and the default plan.** Listing filters and "plan for new sign-ups" in several places drift apart. A hardcoded promo expiry date is a time bomb: the day it passes, the plan vanishes from every listing and new sign-ups fall back to another plan, silently. Resolve the default from the catalogue, not from a fixed slug.
7. **Internal slugs are keys; do not rename them for neatness.** Processor metadata, admin tools and payment flows look plans up by slug.
8. **Session status goes stale; refresh it from the database periodically.** If the access gate reads status from a token that only refreshes on login, an expired tenant keeps access for the token lifetime, and a tenant who just paid keeps hitting the paywall. Re-read status at most every few minutes in the server-side token callback, and refresh the session right after a payment.
9. **All expiry paths change state together.** A lazy check on write and a daily sweep must apply the same predicate (trial end *and* period end), skip the same tenants, and flip both the subscription and the tenant status. Extract the predicate into one pure builder.
10. **A manual payment under review holds the service.** When a customer uploads a receipt, do not cut them off while a human verifies it (bounded, e.g. 30 days); rejecting cuts immediately if the period has ended. Without a receipt, expiry happens on the due date.
11. **Renewing early extends from `max(now, currentPeriodEnd)`.** Otherwise early payers lose days.
12. **Upgrades for manual payers are prorated, not gifted.** Extending a higher plan from the current end gives the higher plan free for the remaining paid time. Quote the per-day difference, keep the end date, block manual downgrades mid-period, and never let a card checkout for an existing manual payer start a new full charge that overwrites the paid date.
13. **Payment and legal-acceptance routes are exempt from the paywall.** A lapsed tenant must be able to reach the renewal screen and accept updated terms (see the `legal-terms-saas-latam` skill in hg-latam).
14. **Cron jobs need a scheduler that actually exists on the host.** An expiry endpoint nobody calls expires nobody; verify the timer is installed and running.

## Checks before calling it done
- [ ] One function decides read-only access; web, API and mobile call it or mirror it with a test.
- [ ] A test: first failed charge → still usable; after grace → read-only; payment → usable again.
- [ ] Price changes were verified in the processor, not only in the database.
- [ ] No hardcoded plan slug or promo date decides sign-up behaviour.
- [ ] Expiry predicates are shared by the lazy check and the sweep.
