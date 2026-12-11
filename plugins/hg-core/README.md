# hg-core

The plugin every project enables: always-on principles, safety hooks, the universal rule skills, and the kit's own workflows. See `CONVENTIONS.md` at the repo root for how everything here is written.

## Principles

- `principles.md`: the always-on core (how to work, communication, index of rule skills), injected at session start by the `principles` hook. Budget: 7,000 characters.

## Rule skills (auto-loaded when the topic comes up)

- `test-discipline`: red first, never weaken a test, exclusions that hide the defect, colliding fixtures, mutation checks, source-reading tests, concurrency.
- `git-multi-agent`: commit only your paths in a shared checkout, recovering swept work, what a push carries, branch vs worktree, worktree traps.
- `data-integrity`: no silent fallback, null not 0, NaN, reject at load, one decision in one place, stored snapshots, idempotent offline queues, traceable deletes.
- `verify-before-done`: evidence for "done", every surface, rendered artifacts with real data, screenshots, deploy truth, metric sanity, sends with a receipt.
- `prod-safety`: production database OK and backups, secrets and gitleaks, server-side allowlist authorization, tenant isolation, client-supplied storage keys.
- `multi-client-parity`: several clients on one API: parity as part of done, comparing by endpoints and fields, roles everywhere, old app versions.
- `agent-collaboration`: fresh-eyes audits, subagent briefs, no shared browser, own processes only, improve instead of redesign, redesigns on a branch.

## Workflow skills (run by name)

- `/hg-core:new-project`: bootstrap a repo with the kit (CLAUDE.md, docs/knowledge, settings enabling the plugins, .gitignore, optional BMAD).
- `/hg-core:promote`: turn a lesson into kit knowledge on a `promote/<slug>` branch, or into the project's docs/knowledge if it is project-only.
- `/hg-core:weekly-retro`: 15-minute retro (what failed, what repeated, which rule becomes a hook) appended to docs/knowledge/retros.md.

## Hooks

- `principles` (SessionStart): prints `principles.md` into the session context.
- `weekly-review` (SessionStart): reminds about the weekly retro when the last one is 7 or more days old.
- `memory-size` (SessionStart): warns when the auto-memory index nears its load limit.
- `filter-tests` + `run-filtered` (PreToolUse Bash): test and typecheck runs return only failures and the summary; the full log is saved.
- `guard-edits` (PreToolUse Edit/Write/Bash): asks before weakening an existing test or editing Claude settings, hooks, git config, CI or editor tasks.
- `no-sweep-commit` (PreToolUse Bash): blocks `git add -A` / `.` / `-u` and `git commit -a`; commit explicit paths instead.
- `process-guard` (PreToolUse Bash): blocks killing processes by name or port (`pkill -f`, `killall`, `kill $(lsof ...)`); kill only your own PID.
- `no-verify-guard` (PreToolUse Bash): blocks skipping git hooks (`--no-verify`, `-n`, disabling the hook manager).
- `track-edits` + `verify-on-stop` (PostToolUse / Stop): before the session stops, typechecks and runs related tests for the files this session edited.

Per-project settings: optional `.claude/hg-kit.json` (`tests.skipScripts`, `verify.enabled`). Hook state goes to the plugin data dir, or the system temp dir, per project.

## Install

```
/plugin install hg-core@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-core --marketplace <owner>/hello-galaxy-kit`.
