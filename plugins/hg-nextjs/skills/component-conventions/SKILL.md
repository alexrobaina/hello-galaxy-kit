---
name: component-conventions
description: Default component and state conventions for Next.js App Router projects - atomic design folders with barrels, form atoms instead of raw inputs, CVA variants with a cn() helper, server components by default, server state in React Query hooks, and file naming. A default the project can override in its own CLAUDE.md or rules. Use when creating or moving a React component, a hook, a form, a variant, or deciding where a file goes and whether it needs "use client".
---

# Component conventions (default)

Without a shared structure, every agent invents its own: raw `<input>`s next to the design-system ones, three ways to merge class names, client components everywhere. These are the defaults; **if the project's `CLAUDE.md` or `.claude/rules/` says otherwise, the project wins.**

## Rules

1. **Atomic design folders.** `components/atoms` (buttons, inputs, badges), `molecules` (a field with label and error, a search bar), `organisms` (a form, a table with filters), `providers`. Each folder has an `index.ts` barrel for app code. Detect: a new component placed by feature in `app/` when it is reused elsewhere.

2. **Public pages import components per file, not from barrels.** A barrel pulls in every sibling's dependencies; one heavy atom (phone input, date picker) drags session and query libraries into the landing page. Guard it with a test on the public route folders.

3. **Forms use the atoms only.** `Input`, `Select`, `Checkbox`, `Textarea`, `RadioGroup` from the design system; never raw `<input>`, `<select>` or `<textarea>`. Raw elements miss the shared focus ring, error state, touch size and IME handling.

4. **Variants with CVA, class merging with `cn()`.** `cva()` for component variants, `cn()` (clsx + tailwind-merge) for every conditional class. No string concatenation of classes. Read a variant's base styles before using it in a new context (see `web-ui-craft-css`).

5. **Server components by default; `"use client"` only for interactivity.** State, effects, event handlers and browser APIs need a client component: put the boundary as low as possible (a client button inside a server card, not a client page).

6. **Server state lives in React Query hooks.** One hook per resource (`useOrders`, `useCreateOrder`) with a key factory and invalidation on mutation (see `react-query-patterns`). Components do not call `fetch` directly.

7. **Naming.** Components `PascalCase`; hooks `useX`; utilities, types and constants files in `kebab-case`; type suffixes `Props`, `Data`, `Response`, `Options`. Code and comments in English even when the UI is not.

8. **Reuse before creating.** Search the atoms and molecules (and the component library the project names) before writing a new component; extend a variant rather than fork a copy.

## Checks before calling it done

- [ ] No raw form elements in the diff.
- [ ] `"use client"` only where needed, at the lowest boundary.
- [ ] Data fetching goes through a React Query hook with a key factory.
- [ ] Public routes do not import from barrels.
