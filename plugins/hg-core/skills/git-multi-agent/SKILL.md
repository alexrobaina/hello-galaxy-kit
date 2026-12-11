---
name: git-multi-agent
description: Git when several agents or sessions share one checkout - committing only your own paths, the shared index, sweeping commits, recovering swept work, resets, checking what a push or merge carries, branches vs worktrees, and worktree traps (symlinked node_modules, hooks that do not run). Use when staging, committing, amending, resetting, merging, pushing, deploying from git, creating a branch or worktree, or when git says "nothing to commit" unexpectedly.
---

# Git with several agents in one checkout

Several sessions often work in the same folder at once. They share the working tree **and the git index**. A broad `git add` or `commit -a` puts another agent's half-built work inside your commit, under a message that does not describe it; a reset or amend changes a SHA another agent is building on; a push or deploy carries commits nobody reviewed. None of these are one agent's mistake: they come from rules that assume you are alone.

## Rules

1. **Commit only your paths.** `git status --short` first. New files: `git add -- <paths>`. Then `git commit -m "..." -- <paths>`, which commits exactly those paths whatever else is staged. `git add mine && git commit` is not enough: it also commits what another agent already staged. *Detect:* `git add -A`, `git add .`, `git add -u`, `git add :/`, `git commit -a` in a command.

2. **Commit often.** A clean working tree cannot be swept. A whole session of uncommitted work is the largest target.

3. **In zsh, path lists go in an array.** `P=(a.ts b.ts); git commit -m "..." -- "${P[@]}"`. A space-separated string does not split into words.

4. **If your work was swept into someone else's commit, do not rewrite it.** No `--amend`, no reset of their commit, even unpushed: the other agent keeps building on that SHA. Commit the rest of your work with an accurate message and tell the user which commit holds the swept part; the user decides whether to reorder before pushing.

5. **If you swept someone else's work, fix only the index.** Before the commit lands: `git reset -- <their paths>` (index only; never `restore` or `checkout` their files). If the commit is yours and unpushed: `git reset --soft HEAD~1`, unstage theirs, `git commit -- <yours>`. Read `git log -1` in the **same** command as the reset: another agent can commit between two of your commands. Verify with `git diff <old-sha> HEAD` when re-splitting.

6. **Know what you are about to push, merge or deploy.** `git log origin/main..HEAD` (or `main..HEAD` on a branch) before every push, merge and deploy: the branch may carry other people's commits, or already be in production. Push only your commits with `git push origin <sha>:main` when others have unpushed work on top. One agent pushes or deploys at a time.

7. **Workspace decisions are asked first.** A new branch, a worktree, a separate folder, a cloned database or another dev server: propose it in one line ("work in your current checkout, or on a new branch from main?") and wait. Redesigns go on a branch in the same repo; a worktree, sibling folder or separate port only after asking. The user's running app shows only their checkout, so work elsewhere is invisible to them. Before reasoning about what is merged, check it: `git merge-base --is-ancestor <commit> main` or `git branch --merged`.

8. **Worktree traps.**
   - A `.gitignore` entry `node_modules/` (trailing slash) ignores directories only; a symlinked `node_modules` is a file to git and gets committed. Merging it can replace the real folder with a self-referencing link. Use `node_modules` or `/node_modules` without the slash.
   - Through a symlinked `node_modules`, code generators (ORM clients, codegen) write into the main checkout's copy and break other agents. Give the worktree its own copy (a copy-on-write clone where the filesystem supports it).
   - Hook managers whose hook folder is not versioned do not run in a new worktree: run typecheck and tests by hand there.
   - Tests that read sibling repos by relative path fail in a worktree; that is the path, not the code.

9. **Never `--no-verify`.** A failing hook is information; fix its environment instead. Hooks are often the only automatic check (CI may not run tests).

## Checks before calling it done
- [ ] `git status --short` reviewed; the commit lists explicit paths and contains only your work.
- [ ] No amend, rebase or reset touched a commit another agent may be using.
- [ ] `git log <remote>/<branch>..HEAD` reviewed before any push, merge or deploy.
- [ ] Any new branch, worktree, database or server was approved by the user.
- [ ] In a worktree: `node_modules` is not staged, and checks were run by hand.
