---
name: email-deliverability
description: Getting transactional and marketing email into the inbox - SPF on the return-path, aligned DKIM, DMARC with a working rua address and a staged policy, Postmaster tools, one-click List-Unsubscribe, separating marketing from login email, sending quotas shared with magic links, and allowlists outside production. Use when setting up a sending domain or provider (Resend, SES, Postmark, SendGrid), when emails land in spam, when adding marketing or bulk email, editing DNS TXT records for email, or configuring email in staging.
---

# Email deliverability

Mailbox providers require authentication from bulk and transactional senders, and a missing piece fails silently: mail is accepted and lands in spam. The content of a well-built transactional email is rarely the problem; DNS is. A second silent failure is sharing a sending quota or reputation between marketing and login emails, so a newsletter can lock users out.

## Rules

1. **Check the three records live before changing anything.** `dig TXT <domain>`, `dig TXT <selector>._domainkey.<domain>`, `dig TXT _dmarc.<domain>`, and the return-path subdomain's SPF. Write down what passes; do not "fix" what already works.

2. **DKIM must be aligned with the From domain.** The signature's `d=` must match (or be a parent of) the From domain. With aligned DKIM, DMARC passes even if SPF aligns only on the provider's return-path subdomain; an SPF record on the root is then optional.

3. **Publish DMARC with a reporting address that actually receives mail.** `v=DMARC1; p=none; rua=mailto:<reports-address>; fo=1`. A DMARC record without `rua` is blind: you cannot see failures or spam signals. If the domain has no real inbox for reports, use a DMARC report aggregator (it publishes the cross-domain authorization the standard requires).

4. **Stage the policy: `none` → `quarantine` → `reject`.** Watch the aggregate reports for one to two weeks at each step; move on only when every legitimate source passes.

5. **Register with the mailbox providers' postmaster tools.** They are the only view of the reputation and spam rate they assign (keep it well under 0.3 %).

6. **Bulk and marketing mail carries one-click unsubscribe.** `List-Unsubscribe` with an HTTPS URL plus `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058), and the link must work without login.

7. **Protect login and transactional mail from marketing.** Reserve part of the daily sending quota for transactional mail and cap marketing below it; if complaints grow, move marketing to its own subdomain and From address so its reputation does not drag down magic links.

8. **Send through one chokepoint.** One `sendEmail()` function applies the From address, quotas, allowlists and logging. Direct provider calls elsewhere bypass all of it.

9. **Outside production, deliver only to an allowlist.** Staging and preview environments with copies of real data must never email real users. Enforce the allowlist in the chokepoint and in the auth provider's email path; a blocked address throws a permanent error rather than silently succeeding. A "redirect all mail to X" switch is fine for testing but must be removed at launch.

10. **Use a verified sending domain before launch.** Sandbox senders (a provider's test domain) only deliver to the account owner; switch the From address and remove test redirects as part of the launch checklist.

## Checks before calling it done

- [ ] SPF, aligned DKIM and DMARC with a working `rua` verified with `dig`, not from the provider's dashboard alone.
- [ ] A real message received in a major webmail inbox, headers showing `dkim=pass` and `dmarc=pass`.
- [ ] Marketing has one-click unsubscribe and a cap below the transactional reserve.
- [ ] Non-production environments cannot email addresses outside the allowlist.
