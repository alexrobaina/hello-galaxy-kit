# Third-party packs

Packs we use but do not copy into the kit (CONVENTIONS §8). Each entry says where it comes from, its license as far as we know, how to install it and what to watch. The only third-party code that lives in the kit is a materially changed fork, with its original LICENSE kept and a FORK file.

Install commands run in the project, not in the kit. Pin a commit when the tool allows it and record it in the project (e.g. `skills-lock.json`).

## Skill packs

### coreyhaines31/marketingskills
- **Repo:** https://github.com/coreyhaines31/marketingskills
- **License:** stated as MIT upstream, but the copies we had locally carry no LICENSE file. **Install from upstream; never copy the files into the kit or between projects.**
- **Install:** `npx skills add coreyhaines31/marketingskills --skill <name>` (one per skill). If the agent's permission classifier blocks the installer, the user runs it.
- **Skills we use:** `ai-seo`, `aso`, `churn-prevention`, `competitors`, `content-strategy`, `copywriting`, `cro`, `customer-research`, `emails`, `launch`, `marketing-plan`, `offers`, `onboarding`, `paywalls`, `pricing`, `product-marketing`, `programmatic-seo`, `referrals`, `sales-enablement`, `seo-audit`, `signup`, `sms`.
- **Watch:** every skill reads `.agents/product-marketing.md` first. Keep the project's context doc there (or a symlink to `docs/knowledge/product-marketing.md`), written with `[FACT]` / `[ASSUMPTION]` / `[GAP]` markers (see `hg-growth:smb-sales-playbook`). Skills cite `tools/integrations/<vendor>.md`; copy only the integrations the project really uses, and treat any other as a proposal. Pair the pack with the project's ops adapter (`hg-growth:ops-adapter`), which says where things get published.

### Jakeschincariol/closer-skill
- **Repo:** https://github.com/Jakeschincariol/closer-skill (last reviewed at commit `0b01076`)
- **License:** MIT. Keep the upstream LICENSE next to the copy (e.g. `pipeline/LICENSE-closer-skill`).
- **Skills (11):** `prospector`, `follow-up`, `pipeline`, `record-keeper`, `researcher`, `scheduler`, `sales-coach`, `proposal-writer`, `contract-writer`, `win-back`, `forecaster`.
- **Install:** copy the skill folders from upstream at a pinned commit into the project's `.claude/skills/`. **Do not rename the folders:** the skills import each other through relative paths such as `../pipeline/deals.py`.
- **Project overlay** (how we adapt it without forking it into the kit):
  1. Write `pipeline/ORIGIN.md` in the project: upstream URL, commit, and the exact list of local changes, so an update can re-apply them.
  2. Typical local changes for Spanish-speaking SMB markets: `pipeline/deals.py` accepts "sí/si" and detects Spanish refusals and conditions ("no me interesa", "no, gracias", "darme de baja", "mañana", "pero…"); `prospector/leads.py` gets Spanish gap labels and the project's booking or ordering signals; `prospector/openers.json`, `follow-up/templates.json` and `sales-coach/objections.json` are rewritten in the project's language and register with the project's real offer.
  3. Add the data folder it writes at the repo root (`closer/`, with lead names and emails) to `.gitignore`.
- **Watch:** templates are written for US cold email (CAN-SPAM); in Latin America owners answer WhatsApp first, so outreach follows `hg-growth:smb-sales-playbook`. Python stdlib only; it fetches the leads' public sites and prints contracts to PDF with headless Chrome. Nothing is sent without a "yes" per message, from the user's own mailbox. Run its tests after each update.

### Jakeschincariol/instagram-agent-skill — forked in the kit
- **Repo:** https://github.com/Jakeschincariol/instagram-agent-skill (forked at commit `d03c56b`)
- **License:** MIT; each `plugins/hg-growth/skills/ig-*/LICENSE.txt` is the original.
- **Where:** `plugins/hg-growth/skills/ig-*` (13 skills). What changed and how to update: `plugins/hg-growth/skills/FORK-instagram.md`.
- **Do not also install upstream** in a project that enables hg-growth: two `ig-caption` skills would compete.

### GoogleChrome/modern-web-guidance
- **Repo:** https://github.com/GoogleChrome/modern-web-guidance
- **License:** see upstream.
- **Install:** `npx skills add GoogleChrome/modern-web-guidance` (records the commit in `skills-lock.json`).
- **Watch:** it is meant to run before HTML/CSS and client-side JS work; it complements `hg-design:design-craft` (process and judgment) with current platform APIs.

## Claude Code plugins

Add the marketplace once per machine, then install the plugin: `/plugin marketplace add <repo>` and `/plugin install <plugin>@<marketplace>`.

| Plugin | Marketplace name | Marketplace repo | Used for |
|---|---|---|---|
| `frontend-design` | `claude-plugins-official` | `anthropics/claude-plugins-official` | aesthetic direction and a two-pass plan for UI |
| `ui-ux-pro-max` | `ui-ux-pro-max-skill` | `nextlevelbuilder/ui-ux-pro-max-skill` | UX checklists, per-stack guidance; palettes and font pairs as a catalog only |
| `refero` | `refero` | `referodesign/refero_skill` | research-first design method; Refero MCP for real reference screens (needs authentication) |
| `logo-design` | `logo-design-skill` | `kaankiziltug/logo-design-skill` | logo briefs, concepts, SVG marks and test sheets |
| `upload-post` | `upload-post` | `Upload-Post/upload-post-plugin` | scheduling and analytics for social posts (needs an account) |

`hg-design:design-craft` defines the order between them: the user's request, then the project's brand, then the chosen references, then these skills. None overrides the brand.

## BMAD Method

- **Package:** `bmad-method` (https://github.com/bmad-code-org/BMAD-METHOD). Installed per project with its installer, never forked: `npx bmad-method install`.
- **Modules we use:** `core` and `bmm` (built in), `tea` (test architecture, npm `bmad-method-test-architecture-enterprise`), `cis` (creative intelligence suite, npm `bmad-creative-intelligence-suite`) and `bmb` (builder, npm `bmad-builder`, which can also generate module and marketplace manifests).
- **How the kit fits:** the persona agents in `hg-design` and `hg-growth` are BMAD-format skills (`SKILL.md` + `customize.toml`). A project overrides them in `_bmad/custom/<skill-name>.toml` (`persistent_facts` for brand, paths and clients) and they read `[core]` from `_bmad/config.toml` / `config.user.toml`. Without BMAD they run on their defaults and `docs/knowledge/`.
- **Watch:** set `communication_language` in `_bmad/config.user.toml` (or `_bmad/custom/config.user.toml`) to the language the team speaks; the installer may default it to English.
