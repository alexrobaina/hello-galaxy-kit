---
name: technical-seo
description: Technical SEO for Next.js sites - one canonical host, honest structured data (no self-declared ratings, real prices), public Open Graph image routes, noindex on auth pages, titles and meta descriptions within length, separate SEO title from H1, sitemap lastmod, stable public image URLs, duplicate landings, and measuring instead of inventing metrics. Use when touching metadata, generateMetadata, JSON-LD, robots, sitemap, opengraph-image routes, redirects between www and apex, the landing page, blog post titles, or when Search Console reports duplicates, "Page with redirect", "Blocked by robots.txt" or lost clicks.
---

# Technical SEO

Search engines punish two kinds of mistakes: technical ones that split or hide pages (two hosts, OG images redirecting to login, signed image URLs that expire) and honesty ones (structured data that claims ratings or prices that are not real). Both are cheap to prevent and slow to recover from: a fix takes weeks to show in Search Console.

## Rules

### Hosts, canonicals, indexing

1. **One canonical host.** Pick apex or `www`, 301 the other at the proxy and in the app, and emit a self-referencing canonical on every page. Search engines otherwise choose for you, often the host you are not linking to. Detect: `curl -I` both hosts and `http://`; only one returns 200.

2. **One page per intent.** Two landings sharing the same sections are duplicate content and two places to update copy. Merge them and redirect the old path permanently; keep the old slug reserved if it is printed anywhere.

3. **Open Graph image routes must be public.** If auth middleware matches `/<slug>/opengraph-image`, every share preview redirects to login and Search Console fills with "Page with redirect". Exclude those routes from the auth matcher and from robots blocks.

4. **`noindex` login, invite, token and account pages.** And make the 404 page emit exactly one robots meta (`noindex`) and its own title, not the home title.

5. **Public images need stable URLs.** Signed storage URLs that expire in hours cannot be indexed and break cached pages. Serve public images through a stable route that resizes and caches, and allow it in robots.

6. **Sitemap `lastmod` comes from the content's own update time.** Using a row that a cron touches daily tells crawlers everything changed every day.

### Structured data

7. **Never publish a self-declared `aggregateRating` or `review` about your own product or business.** Search engines forbid self-serving ratings; it is grounds for a manual action and losing rich results. Delete it, do not "fix" it. Add ratings only from real, third-party-verifiable reviews.

8. **Every claim in JSON-LD must match the page and reality.** Price, currency, "free plan", operating systems, opening hours, phone numbers. Read the price from the same source the pricing page uses; keep a single build-time fallback next to the code. Phone numbers in E.164; `tel:` links with `+`.

9. **Validate JSON-LD after every change** with the rich results test or a schema validator, and render it through one helper so escaping is consistent.

### Titles and descriptions

10. **Title ≤ 60 characters including the brand suffix; meta description ≤ 155.** Longer gets truncated or rewritten by the engine. Check every template, not just the home.

11. **Keep a separate SEO title from the on-page H1.** An editorial hook makes a good H1 and a bad title; give content an optional `metaTitle` that contains the search term, and validate its length at publish time.

12. **Do not touch a title or H1 that already earns clicks without looking at Search Console first.** Rankings that bring traffic are an asset; "improving" them is a bet.

### Performance that affects SEO

13. **Public pages must not ship the app.** Session providers, query clients and heavy barrels in the root layout add hundreds of KB to marketing pages (see `nextjs-production-gotchas`).

14. **Measure, never invent.** Do not state rankings, CWV or traffic numbers that were not read from Search Console, PageSpeed Insights or field data. PSI without an API key is rate-limited; low-traffic sites have no CWV field data. Say "not measured" when it is not.

### After a deploy

15. **Close the loop in Search Console.** Request indexing for changed key pages, start "Validate fix" on resolved issue groups, and re-check in 2–4 weeks. Expect redirects that are correct (http → https, www → apex) to keep appearing in the redirect report.

## Checks before calling it done

- [ ] Only one host answers 200; canonicals are self-referencing.
- [ ] OG image URLs return an image to an anonymous request.
- [ ] JSON-LD validated; no self-declared ratings; prices and claims match the page.
- [ ] Titles and descriptions within length on every template touched.
- [ ] No metric in the report that was not measured.
