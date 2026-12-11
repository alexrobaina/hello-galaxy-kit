---
name: promote
description: Turn a lesson learned in the current project into reusable knowledge - classify it (universal, stack, domain, project-only), save project-only lessons to docs/knowledge, and rewrite the rest into the right hello-galaxy-kit plugin on a review branch with the sanitize check. Run by name.
disable-model-invocation: true
---

# Promote a lesson

Lessons learned in one product are lost when they stay in a session or in local memory, and they leak client data when copied as-is. This workflow decides where a lesson belongs and rewrites it so the kit gains the rule without any trace of the product it came from.

Talk to the user in their language (default Spanish). Everything written into the kit is English (see the kit's `CONVENTIONS.md`).

## Steps

1. **State the lesson in three lines** and confirm it with the user:
   - the failure (what went wrong, in general terms);
   - why it happens;
   - how to detect it (in a diff, a command, a review).
   If you cannot write it without the product's names, it is project-only.

2. **Classify.** Ask: would this help a project that shares nothing with this one, or only its stack, or only its business domain?

   | Class | Test | Destination |
   |---|---|---|
   | Universal | any project, any stack | `plugins/hg-core/skills/<rule-skill>/` (rarely `principles.md`) |
   | Stack | anyone on this framework or tool | `hg-nextjs`, `hg-prisma`, `hg-react-native`, `hg-aws` |
   | Domain | anyone in this business domain | `hg-finance`, `hg-latam`, `hg-design`, `hg-growth` |
   | Project-only | needs this product's names, data or decisions | this project's `docs/knowledge/` |

   If the rule must hold every time (a command to block, a check to run), propose a **hook** instead of, or in addition to, prose.

3. **Project-only:** write it to the project's `docs/knowledge/` (`decisions.md`, `glossary.md` or a topic file listed in `docs/knowledge/README.md`). Show the change. Stop here.

4. **Locate the kit clone:** `KIT="${HG_KIT_DIR:-$HOME/projects/hello-galaxy-kit}"`. If it does not exist, ask the user where it is (or whether to clone it). Then:
   - `git -C "$KIT" status --short` must be empty and the branch `main`. If not, show it and ask; do not stash or discard anything.
   - `git -C "$KIT" pull --ff-only`. If it fails, stop and tell the user.
   - `git -C "$KIT" switch -c promote/<slug>` (`<slug>`: kebab-case topic, English).

5. **Find the right home before writing.** Read `$KIT/CONVENTIONS.md`. Grep the target plugin's skills for the topic. Prefer adding a rule to an existing skill over creating a near-duplicate; create a new skill only for a new topic, and then add it to the plugin's `README.md` (and to the index in `principles.md` if it is an hg-core rule skill, keeping that file under 7,000 characters: check with `wc -c`).

6. **Rewrite, never copy.** Use the rule skill format from `CONVENTIONS.md` §5: rule in one line, why (the failure it prevents), how to detect it. Neutral nouns ("the app", "a tenant", "a customer"). No product, client, person, brand or place names; no emails, phones, IPs, IDs, hostnames, home paths, prices, dates of incidents or fragments of secrets. A neutral example is fine.

7. **Sanitize:** `"$KIT/scripts/sanitize-check.sh" <changed paths>` and fix until it prints `clean`. Then read your own diff once more for names the private terms list may not know.

8. **Commit with explicit paths:**
   ```bash
   git -C "$KIT" add -- <new files>
   git -C "$KIT" commit -m "<Plugin>: <rule in one line>" -- <changed paths>
   ```

9. **Show and wait.** Show `git -C "$KIT" show --stat HEAD` and the full diff. Ask the user to approve. Never push, open a PR or merge without an explicit OK; when they approve, do exactly what they chose (push the branch, open a PR, or merge to `main`).

10. **Close the loop in the project.** In the project's `docs/knowledge/`, replace the long version of the lesson with a one-line pointer to the kit rule, unless it also carries project-only detail.

## Checks before calling it done
- [ ] The lesson is classified, and project-only content stayed in the project.
- [ ] The kit text is English, general, and in the §5 format (rule, why, how to detect).
- [ ] `sanitize-check.sh` printed `clean` for every changed path.
- [ ] Commit made with explicit paths on `promote/<slug>`; nothing pushed or merged without OK.
