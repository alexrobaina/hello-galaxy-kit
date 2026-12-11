---
name: content-ops
description: How to publish and send marketing content safely - blog posts as the source with email as a teaser, keywords enforced by the publishing script, structured data and social images that platforms accept, content stored in a database, resumable bulk email sends (one recipient row written before sending), email quota shared with login links, unsubscribe, and proof that a send happened. Use when building or changing a blog, newsletter, email campaign sender, marketing cron, publishing script, or when publishing a post, scheduling a campaign or sending any bulk message.
---

# Content ops

Marketing pipelines fail in expensive ways: a campaign that mails the same person twice after a crash, a newsletter that uses up the email quota so customers cannot receive their login link, a post published without keywords, a link that shares with no image, a deploy that "published" a post that lives in the database. None of these throws an error.

## Rules

1. **Write once, send twice.** The blog post is the source of truth; the email is a teaser plus a link to it. Do not convert post HTML into email HTML: it renders badly, hurts deliverability and duplicates content.
2. **A bulk send is resumable by design.** Write one row per recipient (unique on campaign + person, status `PENDING`) **before** sending anything; the sender processes pending rows in batches and marks each as it resolves; the campaign is `SENT` only when none is pending. A crash or a redeploy resumes where it stopped and can never mail twice. Detect it: a sender that loops over an audience query and sends directly.
3. **One audience function.** The UI preview, the sender and any CLI script use the same function to select recipients. Two filters drift, and the CLI ends up mailing everyone.
4. **Transient errors do not burn attempts.** Rate-limit and daily-quota responses pause the batch and retry later without counting an attempt; only real failures count, with a cap. Space sends to stay under the provider's per-second limit, and take a global lock (e.g. a database advisory lock) so a cron run and a manual "send now" never process the same campaign at once.
5. **Protect the transactional reserve.** Marketing and transactional email (login links, invoices, receipts) usually share one provider quota per account; separate API keys do not separate quotas. Compute the marketing budget as `daily limit − transactional reserve − already sent today`, counting every email sent; what does not fit stays pending for tomorrow. Detect it: a fixed marketing cap that ignores transactional volume.
6. **Deliverability before volume.** SPF, DKIM and a DMARC record with a reporting address before any campaign; an RFC 8058 one-click unsubscribe link in every marketing email; unsubscribed people excluded by the audience function; a real reply-to.
7. **Keywords are enforced by the publishing script, not by memory.** The script that publishes a post merges the post's topic keywords with the site's base set, dedupes case-insensitively, caps the length the schema allows, and refuses a post with no topic keywords. Detect it: a "remember to add keywords" note instead of code.
8. **Structured data the platforms accept.** FAQ answers in plain text (no markup); no `FAQPage` without visible questions (an empty one is an error); social preview images as PNG/JPG, never SVG (WhatsApp, Facebook and X do not render it).
9. **Content in a database is not deployed by a deploy.** If posts live in the database, publishing is a separate, idempotent script run against the right environment; re-running it for an edit must not reset the original publish date unless asked. Public routes that read from the database need revalidation, or a new post 404s from cache until the next build.
10. **Nothing goes out without an OK, and "sent" needs proof.** Every campaign, post or bulk message is approved by a person before it goes out. "Done" means evidence: the provider's message ids or the recipient rows marked sent, the live URL returning 200 — not "the job ran".
11. **Never test a real blast on real users.** Test the sender against a seeded audience in a non-production database; in production, a first campaign goes to an internal segment.

## Checks before calling it done
- [ ] Recipient rows are written before sending; re-running cannot double-send.
- [ ] One audience function is shared by preview, sender and CLI; unsubscribed people are excluded.
- [ ] The marketing budget leaves the transactional reserve intact.
- [ ] Posts carry keywords through the script; previews are raster; FAQs are plain text.
- [ ] There is proof of the send or the publish, and a person approved it.
