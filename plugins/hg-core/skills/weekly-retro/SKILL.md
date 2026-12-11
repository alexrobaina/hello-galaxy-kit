---
name: weekly-retro
description: Fifteen-minute weekly retro for the current project - what failed, what repeated, which rule becomes a hook; checks hooks and actions still pending from earlier retros, memory size and unshipped work, suggests promoting lessons to the kit, and resets the weekly reminder. Run by name.
disable-model-invocation: true
---

# Weekly retro

Mistakes repeat when they live only in prose. Fifteen minutes a week turns the week's failures into rules and the repeated ones into hooks, and catches the hooks that were proposed and never built. Keep it short: three lines plus what is still pending.

Talk to the user in their language (default Spanish). Write the retro entry in English.

## Steps

1. **Gather the week (read-only).**
   - `git log --since="7 days ago" --oneline` in the repo (and in each nested repo, if any): count commits.
   - Read the last entries of `docs/knowledge/retros.md` (create it from the hg-core `new-project` template if missing).
   - Look for unshipped work: commits not pushed (`git log @{u}..HEAD`), builds or release artifacts made but not uploaded, features committed but not deployed. List them.
   - Ask the user for anything they noticed (a bug a customer reported, a wrong answer, a slow loop). Usage and cost stats (`/usage`) are run by the user; ask them for the figure if they want it recorded.

2. **Write three lines** (concrete, one each):
   - **What failed:** one failure and the rule it teaches.
   - **What repeated:** a mistake already seen; link the earlier retro or rule.
   - **Rule to turn into a hook:** the check, the event it would hook (before a tool runs, on stop, at session start), and its status.

3. **Check pending items from earlier retros.** For every hook or action proposed before: built? tested? committed? enabled in settings? If something has been pending for two or more retros, ask the user to decide now: build it this week, or drop it. Do not carry it silently.

4. **Check memory size.** If the project uses Claude Code auto-memory, check the size of its `MEMORY.md` index (lines and bytes). Close to the load limit (about 200 lines or 25 KB), propose merging entries of closed work, and moving project facts to `docs/knowledge/`.

5. **Suggest promotions.** For each lesson that would help other projects (not tied to this product's names or data), suggest running `/hg-core:promote` with it. Do not promote inside the retro.

6. **Append the entry** to `docs/knowledge/retros.md`:
   ```markdown
   ## YYYY-MM-DD
   - **What failed:** ...
   - **What repeated:** ...
   - **Rule to turn into a hook:** ... (proposed / built / committed)
   - **Pending from earlier retros:** ...
   - **Unshipped:** ...
   ```
   Show it to the user. Commit only if asked, with explicit paths.

7. **Reset the weekly reminder.** The hg-core `weekly-review` hook reminds at session start when the last retro is 7 or more days old. It only reads the marker; this skill writes it. The reminder text includes the exact command; run that one. Today it is:
   ```bash
   mkdir -p ~/.claude/hg-kit && date +%F > ~/.claude/hg-kit/weekly-retro.last
   ```
   The marker is per user, not per project: the retro reviews the way of working across projects. (The hook also accepts `${CLAUDE_PLUGIN_DATA}/weekly-retro.last`; the newest of the two wins.)

## Checks before calling it done
- [ ] Three concrete lines written, in English, appended to `docs/knowledge/retros.md`.
- [ ] Every earlier pending hook has a status; long-pending ones got a decision from the user.
- [ ] Unshipped work and memory size reported.
- [ ] Lessons for other projects listed as `/hg-core:promote` suggestions.
- [ ] Retro marker touched.
