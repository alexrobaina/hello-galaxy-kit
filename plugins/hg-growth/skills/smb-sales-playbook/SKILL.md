---
name: smb-sales-playbook
description: How to sell to small-business owners (shops, restaurants, workshops, local services) in small or Latin American markets, mostly over WhatsApp - the product-marketing context doc with [FACT]/[ASSUMPTION]/[GAP] markers, where the real voice of the customer lives, closing by chat instead of demos, one-to-one outreach, speed to lead, objections, testimonials with consent and the first-customers acquisition kernel. Use when writing outreach or follow-up messages, sales scripts, proposals, comparison copy, onboarding or trial-rescue messages, a go-to-market or "first 100 customers" plan, or when choosing sales channels for an SMB audience.
---

# SMB sales playbook

Small-business owners do not buy the way B2B playbooks assume. They rarely show up to a scheduled demo, they read WhatsApp before email, they decide in a chat after seeing the product work on something of theirs, and they talk to each other. Copy written from the vendor's theory of the problem, outreach sent in bulk, and plans that hinge on a video call all fail quietly: nobody complains, they just do not buy.

## Rules

1. **Write the context doc before any copy, and mark every claim.** One file (e.g. `docs/knowledge/product-marketing.md`) that generic marketing skills read first: who buys, the problem in their words, the offer, competitors, proof. Every line is tagged `[FACT]` (verified, with source), `[ASSUMPTION]` (our theory) or `[GAP]` (unknown). Copy that depends on a `[GAP]` says so instead of inventing. Detect it: a headline or message built on an untagged claim.
2. **Find the voice of the customer where owners actually talk.** For niche SMB tools, review sites and competitor pages are near-empty and vendors describe themselves, not their customers. The owners' own words usually live in the comments of YouTube channels run by practitioners of the trade, in large country-level Facebook groups, and in your own support chats. Where there is no public voice, interview. Never treat a competitor's marketing as what its customers think.
3. **Close by chat, not by demo.** Scheduled demos are often no-shows; owners decide in an asynchronous conversation. Design onboarding and rescue messages around one easy question and a short video, and keep "book a demo" as an option, not the path. Detect it: a funnel whose only next step is a calendar link.
4. **Never promise manual work in a template.** An automated or templated message must not offer work a person would have to do by hand ("I'll set it up for you with your data"): it does not scale and breaks trust when it is late. Offer what the product does, plus a guide.
5. **Speed to lead, then follow-up.** Contact each new signup or trial within the first hour, and schedule the second touch; most stuck trials received one message and no follow-up. Measure the median time to first contact.
6. **One-to-one outreach only.** Personalized messages sent by a person: the business name, one real observation, one idea of value, one easy question; no price in the first message; at most 10–15 new contacts per day. No cold bulk sends or broadcast lists: the number gets reported and banned, and small markets talk.
7. **WhatsApp links use `https://api.whatsapp.com/send?phone=<digits>&text=<URL-encoded>`.** Never `wa.me`: it breaks on some devices and in-app browsers. Digits only, with country code, no `+`.
8. **Lead lists are third-party personal data.** Never upload them to external services, never paste a full list into a shared document, keep them out of public repos.
9. **Answer the leaving objection honestly.** "What if I want to leave?" and "what happens to my data?" are top fears. Have a real answer (an export that works even after the subscription lapses) before writing comparison copy.
10. **Do not lead with what you cannot promise.** Regulatory or fiscal compliance, integrations or results you do not control: if it is optional or depends on a third party, say exactly that.
11. **Testimonials need consent built into the flow.** The review form says up front that the opinion may be published; a person curates what goes live; nothing is invented or edited into a different claim. Detect it: a testimonial on the site with no record of how it was collected.
12. **Count paid spend in the cost per customer.** If ads run, the plan and the weekly review include their spend; a "no-ads" plan stops describing reality the day ads start.
13. **Personal outreach before a generic sales pack.** Third-party sales packs written for US cold email (see `third-party.md`) need a local overlay: language and register, WhatsApp instead of email, local law for messages. Apply it as a project overlay, not as edits scattered in the pack.

## First-customers acquisition kernel

For a product sold to SMB owners with a free trial, in order:

1. **Activation before traffic.** Measure what share of signups never do the core action. If most never start, more traffic only fills the leak.
2. **Founder contact in under an hour**, then a scheduled follow-up (rules 3–5).
3. **Free, useful assets for the trade** (templates, checklists, calculators) on their own pages: they rank, get shared and need no sales call.
4. **One page per market** (country, trade) with its own vocabulary, not thin city pages.
5. **Reviews where buyers look:** your reviews visible on the site and on the trade's directories.
6. **Gatekeepers:** trade associations, training institutes, large groups per country. One partnership beats a hundred cold messages.
7. **Referral built into the product** (a "made with" link on documents the customer sends, with its own source tag) so every customer document markets.
8. **Do not:** cold bulk WhatsApp, lengthening the trial as a reflex, leading with compliance.

## Checks before calling it done
- [ ] Every claim in the copy is `[FACT]`, or flagged.
- [ ] No message depends on a scheduled call or on promised manual work.
- [ ] WhatsApp links use `api.whatsapp.com/send`; nothing is sent without a person.
- [ ] No lead data left the project or entered a shared document.
- [ ] Ad spend, if any, is in the cost per customer.
