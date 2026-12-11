# Projects with Tailwind

## Tokens in Tailwind v4
Tokens are defined in CSS with `@theme`; each variable generates utilities. The values below are neutral placeholders: replace them with the project's brand tokens.

```css
@import "tailwindcss";

@theme {
  --font-display: "<Display family>", serif;
  --font-sans: "<Text family>", sans-serif;

  --color-paper: oklch(97% 0.01 90);
  --color-ink: oklch(25% 0.02 250);
  --color-action: oklch(55% 0.15 150);

  --text-hero: clamp(2.75rem, 1.4rem + 5.5vw, 6.5rem);
  --text-hero--line-height: 1;
  --text-hero--letter-spacing: -0.02em;

  --ease-out-soft: cubic-bezier(0.22, 1, 0.36, 1);
  --radius-photo: 1.5rem;
}
```
Usage: `font-display text-hero text-ink bg-paper ease-out-soft rounded-photo`.

Rules:
- **Do not use Tailwind's default palette** (indigo-500, slate-900, gray-100…) as the brand color. It is the most recognizable fingerprint of generated design. If needed, `--color-*: initial;` inside `@theme` clears the default palette.
- Arbitrary values (`mt-[37px]`) only as an exception; if they repeat, they are a token.
- `text-balance` on headlines and `text-pretty` on paragraphs.
- For states, prefer `data-*` and `aria-*` (`data-[state=open]:`, `aria-expanded:`).

## Components: shadcn/ui and registries
- shadcn MCP: the agent searches and installs components in natural language. In the project: `pnpm dlx shadcn@latest mcp init --client claude` (or `npx`).
- Third-party registries with `npx shadcn@latest add @namespace/component`. Useful:
  - `@magicui`: animated components (marquee, counting numbers, animated borders, background grids).
  - `@aceternity`: landing effects (spotlight, parallax, 3D cards). Some items fail validation: review the code after installing.
- **Anti-kit rule:** an installed component is a starting point, never the final design. Run it through the project tokens (colors, radii, shadows, type) and remove anything without a reason. If the page reads as "made with Aceternity", it failed.
- One or two eye-catching effects per page at most, in the place of the "memorable element". In a work tool (an app behind a login), keep these registries out of the app and use them only on the public marketing site.

## Motion: Motion (Framer Motion)
- Tailwind handles static and responsive style in `className`; `motion.*` (`whileHover`, `whileInView`, `layout`, `AnimatePresence`) handles movement.
- Curves as tokens in `@theme` (`--ease-*`) so CSS and Motion use the same ones.
- `useReducedMotion()` or `<MotionConfig reducedMotion="user">` to respect the user's preference. Check that server and client start from the same visible state, or reduced-motion users get hidden content after hydration.

## Review
The same screenshots as always: `node scripts/snap.mjs http://localhost:3000 --size android,desktop --full` (and `--reduced-motion` once). Stop the server you started when done.
