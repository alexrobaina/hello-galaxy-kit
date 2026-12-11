---
name: design-review-and-log
description: How to run a design review by roles in a dated folder, keep a design log, and change a design someone already likes without losing it. Use when reviewing a site, app screen or piece "with fresh eyes", when several agents (direction, UX, graphic, SEO) review the same thing, before a redesign or a large visual change, when the user says "take it to the next level" or "improve the design", or when recording what was tried in the design log.
---

# Design review and design log

Two failures this prevents. First: a redesign that every reviewer approved decision by decision, which the owner rejects on sight because the thing they liked is gone; approving choices in the abstract is not approving the result. Second: the same idea tried, discarded and tried again three pieces later because nobody wrote down that it failed.

## Rules

1. **Improve on top; do not redesign unless asked in those words.** "Make it better", "take it to the next level" or "make it look like a top studio" usually means: keep the base the owner likes and fix hierarchy, responsive, accessibility, performance and content. If the request could mean a full redesign, ask one question before starting. Detect it: a plan that changes palette, type and layout at the same time for a page the owner never criticized.
2. **Before a large visual change, mock one section.** Build one representative section in the new direction and show screenshots before touching the rest. Detect it: more than one section rebuilt before the owner has seen any of it.
3. **Approval in the abstract is not approval of the result.** "Yes" to a palette, a font and a structure separately says nothing about how they look together. Show the rendered result before calling the direction approved.
4. **Ask where to work before a redesign.** Default: a new branch in the same repo (`git switch -c <branch>`), the dev server run from the project folder. Do not create a sibling folder copy or a worktree on another port without asking; they get forgotten and confuse which copy is real. Return to the main branch when done.
5. **Review by roles, in a dated folder, with fresh eyes.** Each reviewer writes its own file and never reads the other reviews or earlier review folders before writing (see layout below). The person who called them compares afterwards. A reviewer who has read the previous verdict confirms it instead of looking.
6. **Every review captures before and after.** Screenshots of the current state go in `before/`, of the result in `after/round-N/`. Without "before", nobody can tell if a round improved anything.
7. **The owner's taste outranks the generic checklist.** If the owner likes something the "AI defaults" list flags (a cream background, an italic accent), keep it and record it in the brand criteria as a deliberate rule with a dose (see `brand-criteria`). Detect it: a review finding that would remove something the owner praised.
8. **Write the log entry the same day.** One entry per piece or round, including what was discarded and why. The log is read before the next piece starts.

## Review folder layout

```
<client-or-area>/review-YYYY-MM-DD/
  direction.md        art direction: diagnosis, references, proposed direction, what not to repeat
  ux.md               structure, flows, accessibility, phone first
  graphic.md          type, color, grid, pieces, brand use
  seo.md              written by the SEO auditor (fresh eyes; see hg-growth)
  before/             screenshots of the current state (full page split in chunks, reduced-motion set)
  after/round-1/      screenshots after each round of fixes
  refs/               reference screenshots used by direction.md
```

Each role file starts with a one-line verdict, then findings P0–P3 with evidence (screenshot path or `file:line`) and the concrete fix. A "Compared with the previous review" section is appended by the caller, never by the reviewer.

Where the folder lives is a project decision (a persistent fact or `docs/knowledge/`); common choices are `design/clients/<client>/` for a studio and `docs/design/` for a product.

## Design log format

One file per project (default `{project-root}/docs/knowledge/design-log.md`), newest entry at the bottom:

```markdown
## YYYY-MM-DD · <piece or screen>
- Goal: <the single job of the piece>
- Direction: <one line>
- References: <main one first>
- Worked: <what to keep doing>
- Did not work / discarded: <what and why, so nobody retries it>
- Pending: <missing assets, follow-ups>
- Screenshots: <folder>
```

Rules for entries: concrete ("hero headline 30 % smaller because the serif is wider"), never generic ("improved typography"). Record technical traps found on the way (a font swap that became the LCP, an animation that left text hidden with reduced motion) since they repeat across projects.

## Checks before calling it done
- [ ] The owner saw rendered screenshots, not only a description of the direction.
- [ ] Reviewers wrote without reading each other or earlier reviews.
- [ ] `before/` and `after/` screenshots exist for this round.
- [ ] The design log has today's entry with what was discarded.
- [ ] Any server you started is stopped.
