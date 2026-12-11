---
name: <project>-marketing-ops
description: "How marketing is published in THIS repo (<product>). Use whenever the task is to publish or change marketing: a blog post, an email to <customers>, a tutorial, landing or pricing copy, the app store listing, or <other surface>. Also when a generic marketing skill (copywriting, emails, content-strategy, seo-audit, ai-seo, aso, launch, programmatic-seo) has decided WHAT to say and it has to reach production. Contains the real paths, the publishing pipeline and the limits that already broke things."
---

# Marketing ops for <product>

Generic marketing skills know **what** to write. This one knows **where it lives and how it is published** in this repo, and its limits. Always read `<path to product-marketing context doc>` first.

## Before starting

1. Read `<context doc>`. If the task depends on something marked `[GAP]` or `[ASSUMPTION]`, say so instead of inventing the fact.
2. Customer-facing copy goes in `<language and register, e.g. neutral Spanish with tú>`. Regional vocabulary comes from `<glossary path>`, never hardcoded.
3. Never promise: `<claims the product cannot make, e.g. legal compliance it does not have>`.
4. Never invent testimonials, customer counts, logos or results. Publishable proof today: `<what exists, or "none">`.

## Marketing surfaces

| Surface | Where | How it is published |
|---|---|---|
| Landing | `<path>` | `<deploy>` |
| Pricing | `<path>` | `<deploy>` |
| Blog | `<repo files or database rows; source path>` | `<script and where it runs>` |
| Email to customers | `<admin screen + sender module>` | `<from the admin / CLI / cron>` |
| Tutorials / guides | `<path or table>` | `<seed / deploy>` |
| Public pages per customer | `<route>` | `<who publishes them>` |
| Global metadata / base keywords | `<path>` | `<deploy>` |
| App store listings | `<path to metadata or release doc>` | `<manual in each store>` |

## Publishing a blog post

1. Source file: `<path pattern>` (+ `<cover image rule>`).
2. Keywords: `<frontmatter field>`; the script `<script>` merges them with the base set in `<path>`, dedupes and caps at `<n>` characters. A post without topic keywords is refused.
3. FAQ: `<format>`, plain text (goes to `FAQPage`).
4. Publish: `<exact command and environment>`. Idempotent: re-running updates. To edit without changing the publish date: `<flag or omission>`.
5. Social image: `<route that renders a PNG>`; never an SVG URL.
6. Public routes that read from the database need `<revalidation setting>`.

## Sending an email to customers

- Provider and plan: `<provider>`, limits `<per day / per month / per second>`, set in `<env vars>`; verify the live values in `<where>`.
- Shared quota: `<yes/no>`. Marketing budget = `<formula>`; the transactional reserve protects `<login links, invoices…>`.
- DMARC/SPF/DKIM status: `<verified on date / missing>`.
- Model: the post is the source; the email is a teaser plus a link.
- Audiences: `<list>`, decided by `<single function>` only.
- Renderer limits: `<e.g. no images, no tables>`.
- Flow: `<admin path → draft → schedule/send>`. Recipient rows are written before the send, so it resumes and never double-sends.

## Landing and pricing

- The price charged comes from `<billing provider / catalog path>`; changing `<display field>` does not change what is charged. Verify in `<panel>` before publishing a number.
- Trial length: single constant `<name>` in `<path>`; also appears in `<legal pages>`; if it changes, update them together.
- Legal pages tied to the offer: `<paths>`; reviewed in the same change as the offer.

## Tutorials and guides

`<pipeline: read the flow in code → seed shareable data → capture → write around the real misunderstanding → test → deploy>`; index source `<path or table>`.

## App store listings

`<where the listing text lives, known rejection causes, and "the repo describes the repo, not the binary in review">`.

## What does NOT exist (do not propose it without asking)

- `<CRM?>`
- `<marketing analytics?>`
- `<referral program?>`
- `<outbound messaging API?>`
- `<scheduled social posting?>`

## External tools named by generic skills

Installed integrations: `<list and where their docs are>`. Anything else a skill names is a proposal to validate with the owner, not something the project has.

## Which skill to combine with

| If the task is | Use | then |
|---|---|---|
| What to write on the blog | `content-strategy`, `copywriting` | §Publishing a blog post |
| An email sequence | `emails` | §Sending an email (quota first) |
| The landing does not convert | `cro`, `copywriting` | §Landing and pricing |
| Changing the price | `pricing` | §Landing and pricing + billing provider |
| Understanding the customer | `customer-research` | fill the `[GAP]`s of the context doc |
| Pages per city or country | `programmatic-seo` | `<reserved slugs or route conflicts>` |
