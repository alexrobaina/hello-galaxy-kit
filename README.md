# hello-galaxy-kit

Private Claude Code plugin marketplace. Start a new project with the agents, skills, hooks and rules learned while building real products, so the next one doesn't repeat the same mistakes.

## Plugins

| Plugin | Gives you |
|---|---|
| `hg-core` | Always-on principles, safety hooks (test guard, verify on stop, no sweep commits, process guard, no `--no-verify`), rule skills (tests, git with several agents, data integrity, verification, prod safety, parity, agent collaboration) and the kit workflows: `new-project`, `promote`, `weekly-retro`. **Every project enables it.** |
| `hg-design` | Studio-grade design process with a screenshot loop (`snap.mjs`), design review and log, brand criteria, graphic designer and illustrator agents. |
| `hg-finance` | Money and accounting rules (sales tax as liability, cash vs accrual, frozen facts, voids, cash close, conservation tests) and a read-only `accountant` reviewer. |
| `hg-latam` | Latin American users: mid-range Android UX principles, neutral Spanish copy, WhatsApp links, money input, multi-currency, fiscal per country, SaaS terms. |
| `hg-growth` | Sales and SEO agents, a read-only SEO auditor, Instagram skills (Spanish-aware fork), SMB sales and growth playbooks, an ops-adapter template. |
| `hg-nextjs` | Next.js App Router gotchas (dev and production), React Query, PDFs, technical SEO, CSS/motion craft, dates and time zones. |
| `hg-prisma` | Prisma + Postgres migrations, drift diagnosis, Postgres patterns; hooks that block `db push` and flag pending local migrations. |
| `hg-react-native` | Platform traps, dialogs and navigation, battery, links and intents, store releases, iOS push. |
| `hg-aws` | Docker + AWS deploys that tell the truth, zero-downtime nginx, diagnosing from access logs, prod DB tunnel, email deliverability, staging. |

Packs we use but don't copy: see [third-party.md](third-party.md).

## Install (once per machine)

The repo is private: Claude Code uses your existing git credentials (`gh auth login` or an SSH key for github.com).

```
/plugin marketplace add <owner>/hello-galaxy-kit
/plugin install hg-core@hello-galaxy-kit
```

Turn on auto-update for this marketplace in `/plugin` → Marketplaces, or keep `"autoUpdate": true` in the project settings that `new-project` writes.

## Start a new project

1. Create the folder, `git init`, open Claude Code there.
2. Enable `hg-core` and run `/hg-core:new-project`. It asks for stack and domain, then writes `CLAUDE.md`, `docs/knowledge/`, `.claude/settings.json` (marketplace + the right `hg-*` plugins), `.gitignore`, and optionally installs BMAD.
3. Each collaborator runs `claude plugin install <plugin>@hello-galaxy-kit --scope project` once per clone.

## Keep it learning

- Every week: `/hg-core:weekly-retro` (what failed, what repeated, which rule becomes a hook).
- When a lesson applies beyond the project: `/hg-core:promote`. It rewrites the lesson without project data, puts it in the right plugin on a `promote/<slug>` branch of your local clone (`$HG_KIT_DIR` or `~/projects/hello-galaxy-kit`), runs the sanitize check and shows you the diff. Nothing is pushed without your OK.
- Project-only knowledge stays in the project's `docs/knowledge/`.

## Contributing

Read [CONVENTIONS.md](CONVENTIONS.md). Before every commit:

```
scripts/sanitize-check.sh            # gitleaks + PII + private terms
node --test 'plugins/*/hooks/tests/*.test.mjs'   # hook tests
claude plugin validate .             # marketplace and plugin manifests
```
