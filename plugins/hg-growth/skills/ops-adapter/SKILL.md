---
name: ops-adapter
description: Create a project's marketing-ops adapter - a project skill that bridges generic marketing skills (copywriting, emails, content strategy, SEO, ASO, launch) and the project's real publishing pipeline - from a template with placeholders. Run by name when setting up marketing in a new project or when generic marketing skills keep proposing things the project cannot publish.
disable-model-invocation: true
---

# Ops adapter (template)

Generic marketing skills know **what** to say. They do not know where a post lives, how an email is sent, which numbers are true, or which limits already broke something. Without a bridge, they propose channels the project does not have, prices that differ from the billing system, and sends that exhaust a shared quota. The adapter is one skill **inside the project** (never in this kit) that answers "where does this live and how does it get published here".

## How to create it

1. Read the project before writing: the marketing surfaces in the code (landing, pricing, blog, email sender, public pages, app store listings), the publishing scripts, the deploy, and the product-marketing context doc if any (see `smb-sales-playbook`, rule 1).
2. Copy `assets/marketing-ops-template.md` to `{project-root}/.claude/skills/<project>-marketing-ops/SKILL.md` and replace every `<placeholder>`. Delete sections that do not apply instead of leaving them empty.
3. Every path in it must exist (`ls` each one). Every limit must cite where it is set (env var, constant, provider plan) and say how to verify the live value; mark unverified values as such.
4. Write "What does NOT exist" from a grep, not from memory: channels, tools and integrations the generic skills will assume (CRM, analytics, referral program, WhatsApp API, scheduled posts).
5. Keep it short and current: it describes the repo, not the history. State that changes over time (versions in review, campaign results) belongs in the project's knowledge files, not here.
6. Run the project's own secret and PII checks before committing it: it must contain no keys, account IDs or personal emails.

## Checks before calling it done
- [ ] Every path in the adapter exists; every limit names where it is configured.
- [ ] The "What does NOT exist" list was produced by searching the code.
- [ ] Prices and trial lengths point to their single source of truth instead of repeating numbers.
- [ ] The adapter lives in the project repo, not in the kit.
