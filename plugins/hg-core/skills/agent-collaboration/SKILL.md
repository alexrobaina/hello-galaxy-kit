---
name: agent-collaboration
description: Working with subagents and parallel sessions, and with the user's taste - fresh-eyes audits, briefing subagents, parallel agents not sharing one browser, owning only your own processes and ports, improve instead of redesign, mock one section first, user taste over checklists, redesigns on a branch, requests that belong to another project. Use when launching or briefing subagents, running reviews or audits, using browser automation, starting or stopping dev servers, killing processes, receiving a "make it better" or redesign request, or when a request does not match the current project.
---

# Agent collaboration

Many sessions and subagents work on the same machine, often on the same checkout, while the user judges the result by eye. The failures: a reviewer that only confirmed what it was told, one agent killing another's server or closing its browser, a full redesign the user hated after approving each decision in the abstract, and work done in a folder the user never looks at.

## Rules

1. **Audits use fresh eyes.** An auditor or reviewer receives only the subject: the code, the URL, the scope. It never gets earlier reviews, your hypothesis or your conclusions; the caller compares afterwards. A reviewer handed a hypothesis tends to return it confirmed. An adversarial review found a disabled submit button that every self-test missed.

2. **Brief subagents like peers.** State the goal, the boundaries and what is ruled out: local or test databases only, commit with `git commit -- <paths>`, no production, no shared browser, stop servers you start. Their brief is all they know.

3. **Parallel agents do not share a browser session.** A shared automation browser gets navigated or closed by another agent mid-review. Each agent launches its own headless browser instance (or its own profile) when others may be running.

4. **Own only your own processes.** A process is yours only if it is the PID your own start returned, or its child. Same command, same folder and same port prove nothing: other sessions copy the same recipe. If your start fails with "address in use", the server on that port belongs to someone else: use another port or ask. Never `pkill -f`, `killall` or `kill $(lsof -t ...)`. When you finish, stop your own PID and confirm the port is free.

5. **Improve, do not redesign.** "Take it to the next level" means improve on the current base (hierarchy, responsiveness, accessibility, performance, content) while keeping palette, type and visual language. If the request seems to ask for a full redesign, confirm whether the user wants to change the base or improve it.

6. **Mock one section before building everything.** Before a large visual change, show one section built for real. Approving decisions one by one in the abstract is not approving the result.

7. **The user's taste beats the checklist.** Design-review heuristics ("looks like an AI default") do not outweigh what the user says they like. Record their preferences in the project's knowledge so the next agent does not re-litigate them.

8. **Redesigns go on a branch in the same repo.** `git switch -c <branch>` in the project folder, run the dev server there, switch back when done. A worktree, sibling folder or separate port only after asking: work the user cannot see in their usual place does not exist for them.

9. **Requests that do not match the project: stop and ask.** If the request's domain does not fit the current repo, the user has probably switched projects in their head. Ask which project before searching siblings or editing anything.

10. **A rule that must always hold becomes a hook.** If the same mistake shows up twice across sessions, prose did not work. Propose a hook in the weekly retro, with tests.

## Checks before calling it done
- [ ] Reviewers got only the subject, not earlier verdicts.
- [ ] Subagent briefs stated database, git and process boundaries.
- [ ] No process was killed that your own start did not return; your servers are stopped and ports free.
- [ ] Visual changes improved the existing base, or a redesign was explicitly confirmed and mocked first.
- [ ] Work happened where the user can see it, or the user approved another place.
