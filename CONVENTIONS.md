# Conventions

The contract every file in this kit follows. Read it before adding or changing anything.

## 1. What this kit is

A private Claude Code plugin marketplace. A new project enables the plugins it needs and starts with everything learned in earlier products: rules, agents, skills and hooks. Project-specific knowledge never lives here; it lives in the project's own repo (`docs/knowledge/`, `CLAUDE.md`, `.claude/rules/`, `_bmad/custom/`).

## 2. The golden rule: rewrite, never copy

Knowledge comes from real projects, full of client names, IDs, IPs and accounts. Nothing is copied verbatim. Every lesson is **rewritten** as a general rule with a neutral example. If the lesson only makes sense with the original product's names, it does not belong here.

Forbidden in any file:
- Product, client, person, brand or place names from the source projects. Use neutral nouns: "the app", "a tenant", "a customer", "a shop", "the studio".
- Emails (except `@example.com`), phone numbers, IPs (except `127.0.0.1`, `0.0.0.0`), account/project/case IDs, database IDs, hostnames, absolute home-directory paths.
- Secrets or fragments of secrets, even revoked ones.
- Prices or business terms of a specific product.

`scripts/sanitize-check.sh` enforces this before every commit (gitleaks, PII patterns, and a private terms list kept outside the repo at `~/.config/hello-galaxy-kit/private-terms.txt`).

## 3. Language

Everything in the kit is written in **English**: rules, skills, agent definitions, comments, tests, commit messages. Agents talk to the user in the project's configured language (default Spanish, see §7). Examples of user-facing copy for Latin America may be in Spanish, clearly marked as examples.

## 4. Layout

```
.claude-plugin/marketplace.json      lists every plugin (relative sources)
plugins/<plugin>/
  .claude-plugin/plugin.json         name, description, author, license; NO version (tracks commits)
  skills/<skill>/SKILL.md            + optional references/, scripts/, assets/
  agents/<agent>.md                  subagents (read-only reviewers, auditors)
  hooks/hooks.json                   uses "${CLAUDE_PLUGIN_ROOT}" in commands
  hooks/*.mjs                        hook scripts (Node ESM, no dependencies)
  hooks/tests/*.test.mjs             node:test, runnable with `node --test`
  README.md                          what the plugin gives, one line per skill/agent/hook
third-party.md                       packs we use but do not copy, and how to install them
scripts/sanitize-check.sh            run before every commit
```

Plugin names carry the `hg-` prefix: two enabled plugins with the same name silently drop one's hooks, and the user already has unprefixed plugins such as `design` and `marketing`.

## 5. Rules are skills

Plugins cannot ship `CLAUDE.md`. Knowledge is delivered two ways:

1. **Always-on principles**: `plugins/hg-core/principles.md`, injected at session start by a hook. Hard cap: **7,000 characters** (the hook output limit is 10,000; leave room). Only what must be in every session.
2. **Rule skills**: one `SKILL.md` per topic, auto-loaded by Claude when the description matches. The description is what triggers it, so write it as *when to use*: name the situations, files and words that should pull it in ("Use when writing or changing tests, adding test exclusions, …").

Rule skill format:

```markdown
---
name: <kebab-name>
description: <what it covers>. Use when <concrete triggers>.
---

# <Title>

<One paragraph: the failure this prevents, in general terms.>

## Rules
1. **<Rule in one line.>** <Why, 1–3 lines. How to detect it in a diff.>
...

## Checks before calling it done
- [ ] ...
```

Each rule must say **why** (the failure it prevents) and **how to detect it**. No anecdotes with names or dates; a neutral example is fine ("a test that skips subtotal rows passed while the export tripled the totals").

Workflow skills a person runs by name (`new-project`, `promote`, `weekly-retro`) set `disable-model-invocation: true`.

## 6. Hooks

- Node ESM (`.mjs`), no npm dependencies, share `plugins/hg-core/hooks/lib.mjs` patterns (each plugin keeps its own copy of the small helpers it needs; plugins must not import across plugins).
- **Never break the session**: every hook wraps its body in `safe()`; on an internal error it exits 0 silently.
- Project-agnostic: derive everything from the hook input (`cwd`, `session_id`, `tool_input`) and `CLAUDE_PROJECT_DIR`. No hardcoded paths, ports, user names or project names.
- Per-project settings come from an optional `.claude/hg-kit.json` in the project (e.g. `{ "prisma": { "localDbPorts": [5432] }, "tests": { "skipScripts": ["test:db"] } }`). Missing file = sensible defaults.
- State goes to `${CLAUDE_PLUGIN_DATA}` when set, else `os.tmpdir()/hg-kit/<project-slug>/`.
- Every hook has tests in `hooks/tests/` that feed it JSON on stdin and assert the output and exit code.

## 7. Agents and personas

- **Subagents** (`agents/*.md`) are reviewers and auditors: read-only tools, a clear verdict format, and the "fresh eyes" pattern (they never receive earlier reviews; the caller compares).
- **Persona agents** (designer, illustrator, sales) are skills in BMAD format: `SKILL.md` + `customize.toml`, so a project with BMAD installed can override them in `_bmad/custom/<skill-name>.toml` (`persistent_facts` for brand, paths and client facts). They must also work **without BMAD**: if `{project-root}/_bmad/` is missing, use the `customize.toml` defaults and read `{project-root}/docs/knowledge/` for project facts.
- Config: read `{project-root}/_bmad/config.toml` and `config.user.toml` (`[core]`), never a module-specific path like `_bmad/cis/config.yaml`. Default `communication_language` is Spanish.
- Persona text is written in English; the persona speaks the configured language.

## 8. Third-party packs

We do not vendor other people's skill packs. `third-party.md` lists each one with its repo, license and install command. Exception: a fork we have materially changed (e.g. Spanish support) may live in the kit **with the original LICENSE file kept** and a `FORK.md` that states upstream, commit and what changed.

## 9. Adding knowledge later

New lessons arrive through the `/hg-core:promote` skill from any project: classify (universal / stack / domain / project-only), rewrite without project data, place it in the right plugin, run `scripts/sanitize-check.sh`, commit on a branch for review. Project-only lessons go to that project's `docs/knowledge/`.
