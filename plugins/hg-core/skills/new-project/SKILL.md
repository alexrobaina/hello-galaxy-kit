---
name: new-project
description: Bootstrap a new project repo with the hello-galaxy-kit - asks stack and domain, writes a short CLAUDE.md, docs/knowledge, project settings that enable the kit's plugins, optional hg-kit.json, .gitignore with a secrets check, and optional BMAD install. Run by name.
disable-model-invocation: true
---

# New project with the kit

Sets up a repository so every session starts with the kit's principles, hooks and the right `hg-*` plugins, and so project facts have one home (`CLAUDE.md` + `docs/knowledge/`) instead of living in someone's local memory.

Templates live in the `templates/` folder next to this file. Talk to the user in their language (default Spanish); everything written into the repo for developers is English, except user-facing copy.

## Steps

1. **Confirm the target folder.** Ask where the project lives (existing repo or empty folder). Do not create folders, branches or repos without the user's OK. If the folder already has `CLAUDE.md` or `.claude/settings.json`, show them and ask whether to merge or stop.

2. **Ask stack and domain** in one short message:
   - Stack: web framework, database/ORM, mobile, hosting/deploy.
   - Domain: does it handle money, Latin American users, visual design work, sales/SEO/social?
   - Team: who else will open it with Claude Code?
   - Language for agents (default Spanish) and for user-facing copy.

3. **Pick plugins** (always `hg-core`, then by answer):

   | Plugin | Enable when |
   |---|---|
   | `hg-nextjs` | Next.js App Router |
   | `hg-prisma` | Prisma + Postgres |
   | `hg-react-native` | React Native / Expo app |
   | `hg-aws` | Docker deploys to AWS, nginx, self-hosted email |
   | `hg-finance` | cash, invoices, sales tax, debts, commissions |
   | `hg-latam` | users in Latin America (mobile-first UX, neutral Spanish, WhatsApp, local money formats, per-country fiscal) |
   | `hg-design` | sites, landing pages, graphic pieces, illustration |
   | `hg-growth` | sales outreach, SEO, Instagram for small businesses |

   Show the list with a one-line reason for each and wait for the OK.

4. **Write `CLAUDE.md`** from `templates/CLAUDE.template.md`. Keep it short (target under 3 KB): only facts Claude cannot discover by reading the code (commands, ports, environments, where things live, project-only rules). General rules come from the plugins; do not copy them in.

5. **Write `docs/knowledge/`** from `templates/knowledge/`: `README.md` (index), `decisions.md`, `retros.md`, `glossary.md`. These are committed, so every collaborator and session shares them.

6. **Write the project settings** at `.claude/settings.json` from `templates/claude-settings.json`:
   - `extraKnownMarketplaces` registers the kit: `{"hello-galaxy-kit": {"source": {"source": "github", "repo": "<owner>/hello-galaxy-kit"}, "autoUpdate": true}}`. `<owner>` is a placeholder: ask the user for the GitHub owner of their private kit repo and fill it in.
   - `enabledPlugins`: `"hg-core@hello-galaxy-kit": true` plus every plugin chosen in step 3.
   - If the file exists, merge keys; never drop existing permissions or hooks without asking.
   - The hg-core edit guard asks the user to confirm writes to Claude settings; that prompt is expected.
   - Tell the user: each collaborator needs access to the private kit repo and runs once, per plugin, `claude plugin install <plugin>@hello-galaxy-kit --scope project` (or accepts the install prompt when trusting the folder).

7. **Optional `.claude/hg-kit.json`** from `templates/hg-kit.json`, only if a default does not fit. hg-core keys: `tests.skipScripts` (test scripts the output filter must not rewrite, such as one that starts a database container) and `verify.enabled` (set `false` to turn off the typecheck-and-related-tests check on stop). Other `hg-*` plugins document their own keys in their README. Missing file means defaults; keep only the keys you change.

8. **`.gitignore` and secrets.** Merge `templates/gitignore.template` into `.gitignore`. Note `node_modules` without a trailing slash (a trailing slash does not ignore a symlink). Then check secret scanning:
   - `gitleaks version` runs? If not, suggest installing it.
   - `git config --get core.hooksPath`: if the repo uses its own hooks path (husky and similar), a global pre-commit scanner will not run there. Offer to add a gitleaks step to the project's pre-commit, and only do it with OK.
   - Keep a committed `.env.example` with names only.

9. **Optional BMAD.** Ask whether the project wants BMAD agents and workflows. If yes:
   - Install with `npx bmad-method install` from the project root and follow the prompts (pick modules; IDE: Claude Code). If the command fails or the prompts differ, check the bmad-method docs (https://docs.bmad-method.org/) rather than guessing.
   - The installer regenerates `_bmad/config.toml`; never edit it. Language goes in an override the installer never touches:
     - personal, gitignored: `_bmad/custom/config.user.toml`
     - team, committed: `_bmad/custom/config.toml`
     ```toml
     [core]
     communication_language = "Spanish"
     document_output_language = "Spanish"
     ```
   - Add `_bmad/custom/config.user.toml` to `.gitignore`.
   - Project facts for kit personas go in `_bmad/custom/<skill-name>.toml` (`persistent_facts`), not in the kit.

10. **Show the result.** List every file created or changed. Do not commit unless the user asks; if they do, commit with explicit paths (`git commit -m "..." -- <paths>`).

## Checks before calling it done
- [ ] `CLAUDE.md` has only project facts and is short.
- [ ] `docs/knowledge/` exists with the four files.
- [ ] Settings register the kit marketplace with the real owner and enable `hg-core` plus the agreed plugins.
- [ ] `.gitignore` covers env files, keys and `node_modules` without a trailing slash; gitleaks status reported.
- [ ] BMAD (if installed) speaks the chosen language through `_bmad/custom/`, not the installer's config.
- [ ] Nothing committed or pushed without the user's OK.
