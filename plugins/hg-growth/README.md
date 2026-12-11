# hg-growth

Sales, marketing, SEO and Instagram for products and studios that sell to small businesses. Market, offer, prices, lead lists and voice never live here: each project keeps them in `docs/knowledge/`, `_bmad/custom/<skill>.toml` and `.claude/hg-kit.json`.

## Skills

- `smb-sales-playbook` — selling to SMB owners over WhatsApp: context doc with `[FACT]/[ASSUMPTION]/[GAP]`, where the voice of the customer lives, close by chat not demo, one-to-one outreach, `api.whatsapp.com` links, testimonials with consent, first-customers kernel.
- `growth-experiments-and-metrics` — funnel signals that predict payment (returning on another day), suspicious 0 %/100 %, fields cleared on conversion, attribution, ad spend in CAC, ad conversions that undercount, one-change experiments.
- `content-ops` — post as source and email as teaser, resumable bulk sends (recipient rows written before sending), transactional quota reserve, keywords enforced by script, structured data and raster previews, proof of send.
- `ops-adapter` — run by name: creates the project's own marketing-ops skill from `assets/marketing-ops-template.md` (bridge between generic marketing skills and the real publishing pipeline).
- `agent-sales` — Catalina, sales and marketing persona (BMAD format, works without BMAD): lead scoring, CSV pipeline, WhatsApp messages, packages, proposals, scripts, follow-up, metrics, own Instagram.
- `agent-seo` — Abril, SEO persona (BMAD format, works without BMAD): briefs the `seo-auditor` with fresh eyes, saves and compares reports, launch checklists, searches and pages, Business Profile, AI search, ads measurement.
- `ig-audit`, `ig-caption`, `ig-carousel`, `ig-comment`, `ig-dm`, `ig-human`, `ig-plan`, `ig-profile`, `ig-reel`, `ig-reply`, `ig-repurpose`, `ig-story`, `ig-viral` — fork of instagram-agent-skill (MIT) with Spanish support, per-project voice file, working folder and register; see `skills/FORK-instagram.md`.

## Agents

- `seo-auditor` — read-only SEO and Google-ecosystem auditor for local-business and SaaS sites; fresh eyes (receives no earlier reports), P0–P3 with evidence, never invents Google metrics (hypotheses are marked).

## Overrides per project

- `_bmad/custom/agent-sales.toml`, `_bmad/custom/agent-seo.toml`: `persistent_facts` with offer, market, sites and paths.
- Without BMAD: `docs/knowledge/product-marketing.md`, `sales-strategy.md`, `sales-paths.md`, `seo-sites.md`.
- Instagram: `.claude/hg-kit.json` → `{ "instagram": { "voice", "dir", "register", "language" } }`.

## Install

```
/plugin install hg-growth@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-growth --marketplace <owner>/hello-galaxy-kit`.
