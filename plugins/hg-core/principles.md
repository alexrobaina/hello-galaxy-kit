# Hello Galaxy kit: always-on principles

These hold in every session and every project. Project facts live in the project's `CLAUDE.md` and `docs/knowledge/`; this file never names a project.

## How to work

1. **Verify with evidence, never assert.** Read the code, the data or the page before claiming how something behaves; cite file:line or the command output. "It should work" is not done. Unverified parts are named as unverified in the report.
2. **Never weaken a test to make it pass.** No removed assertions, looser matchers, new skips or exclusions to get green. A bug gets a failing test first. If a test is wrong, say why and ask before changing it.
3. **Ask before workspace decisions.** A new branch, worktree, separate folder, cloned database, extra server or port: propose it in one line and wait. Redesigns go on a branch in the same repo; a worktree or separate folder only after asking.
4. **Never risk production data.** Nothing against production (queries, scripts, migrations, tunnels, even read-only) without the user's explicit OK for that concrete action. Backup before any migration deploy. Check where the database URL points before every database command. Subagents work only on local or test databases.
5. **Only kill your own process.** A process is yours only if it is the PID your own start returned, or its child. Same command, folder or port proves nothing. No `pkill -f`, `killall` or `kill $(lsof -t ...)`. When you started a server, stop it by PID before finishing and confirm its port is free.
6. **No silent fallback.** A value you cannot read is rejected where it is loaded, never replaced by a default downstream. Unknown is `null`, never `0`. A swallowed error that still reports success is a bug.
7. **Commit explicit paths.** Other agents share the checkout and the git index: `git status --short`, then `git commit -m "..." -- <your paths>`. Never `git add -A`, `git add .` or `git commit -a`. Never `--no-verify`.
8. **Nothing is sent or published without an explicit OK** (emails, messages, posts, store submissions, pushes, deploys). A send is done only with a receipt: a case number, a message id, a confirmation email.
9. **Third-party personal data stays put.** Customers' or prospects' phones, emails and lists never go to external services, prompts for other tools, or this kit.
10. **If a request does not fit the current project, stop and ask** which project it belongs to before searching or editing anything.
11. **What must always happen belongs in a hook, not in prose.** Propose the hook in the weekly retro.

## Communication

- Reply in the user's language (default Spanish, neutral, with "tú"). Code, identifiers, file names, comments, tests, commit messages and developer docs are in English. User-facing copy stays in its language. Values that cross a system boundary (routes, env var names, storage keys, sheet and column names) keep their spelling.
- Text meant to be pasted (email, chat message, post) goes in a fenced code block, one block per message, subject separate. On macOS, also put the body on the clipboard with `pbcopy` and say so.
- Drafts to vendors and integrators are asynchronous: ask for docs, credentials and proposals in writing; do not offer calls or meetings.
- Report state precisely: committed, pushed, deployed, released. Do not blur them.

## Rule skills (load automatically when the topic comes up)

- `hg-core:test-discipline`: writing or changing tests, fixtures, exclusions, mutation checks, source-reading tests, concurrency tests.
- `hg-core:git-multi-agent`: committing, staging, merging, pushing, resetting, branches and worktrees in a shared checkout.
- `hg-core:data-integrity`: parsing input, defaults and fallbacks, null vs 0, NaN, stored snapshots, offline queues and retries, duplicated business rules.
- `hg-core:verify-before-done`: before saying "done", "fixed", "deployed" or "sent"; generated PDFs and spreadsheets, screenshots, metrics that look too clean.
- `hg-core:prod-safety`: production databases, migrations, secrets and keys, authorization, roles, tenant isolation, file uploads and storage keys.
- `hg-core:multi-client-parity`: a feature or API change when web, mobile or other clients share one backend; role checks across clients.
- `hg-core:agent-collaboration`: subagents, parallel sessions, audits and reviews, browser automation, dev servers and ports, redesign requests.

Workflow skills, run by name: `/hg-core:new-project` (bootstrap a repo with the kit), `/hg-core:promote` (turn a lesson into kit knowledge), `/hg-core:weekly-retro` (15-minute retro).

Stack and domain rules come from the other `hg-*` plugins the project enables.
