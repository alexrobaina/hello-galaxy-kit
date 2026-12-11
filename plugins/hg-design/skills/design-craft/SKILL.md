---
name: design-craft
description: Studio-level design process and judgment for web pages, landings, UI components and graphic pieces (Instagram posts, flyers, menus, PDFs). Use whenever something visual is designed, built, redesigned or reviewed, in HTML/CSS, Tailwind, React/Next or SVG, even if the request never says "design". Forces references first, a token plan, looking at screenshots of the result and fixing P0–P3 before delivering.
---

# Design craft

Generic AI design does not come from a lack of skill. It comes from choosing, without direction, what is most frequent on the web: the safe, the average. This skill exists so every visual decision has a concrete reason: the subject, the brand, a reference or the user. Never "because it usually looks good".

## What overrides what

1. What the user asked for in this request.
2. The project's brand (brand manual, tokens, the project `CLAUDE.md`, `docs/knowledge/brand*.md`). If the brand asks for something listed below as an "AI default", respect it and find the distinction elsewhere (see the `brand-criteria` skill).
3. The references chosen for this piece.
4. This skill and the craft skills installed, each with its own job:
   - `refero-design`: the research method (reference lock, no averaging, visual QA). If the Refero MCP is authenticated, search real styles, screens and flows there.
   - `frontend-design`: aesthetic judgment and a two-pass plan.
   - `ui-ux-pro-max`: data and checklists (accessibility, interaction, per-stack guidance). Its palettes and font pairings are a catalog to consult, not a default choice.

   None of them is above the brand or the request.

Useful tools when available: the **Playwright** MCP (browse and capture reference sites or the local site), the **shadcn** MCP (components and registries in Tailwind projects) and the **Figma** MCP (if the user shares a file, build from its design and variables).

## Process (do not skip steps)

### 1. Subject and the job of the piece
Write three lines: what it is about (trade, place, materials, its own vocabulary), who it is for, and its single main job (book, write on WhatsApp, understand the service…). Distinctiveness comes from the subject's world, not from a trending style.

### 2. References before designing
- Gather at least three real references: the project's references folder, the client's own photos, sites the user mentioned, or screenshots you take with the browser.
- Pick **one main direction** and name the 2–3 traits you will preserve without softening. Secondary references contribute one or two details at most.
- Do not average. If a reference is bold, it stays bold or it is dropped. The typical symptom of averaging: everything ends up as a cream background with a terracotta accent.
- Do not copy the composition of a single reference.
- Read the project's design log first (see `design-review-and-log`) so you do not repeat an idea that was already tried and discarded.

### 3. Plan before code
Write a short plan:
- **Color:** 4–6 hex values, each with a name and a **role** (background, text, action, spot accent). The role is part of the token: an action color is not a decorative background.
- **Type:** families and roles, scale (e.g. ratio 1.25 or 1.333), weights, tracking, line length.
- **Layout:** the concept in one sentence and an ASCII wireframe of the 2–3 key sections, with alignment.
- **The memorable element:** the one place where boldness is spent. Everything else stays sober.
- **Plan review:** go through the defaults list below. If part of the plan is what you would do for any similar page, change it and note why.

### 4. Build
- Tokens first (CSS variables or Tailwind v4 `@theme`), components after.
- Real client content. If a photo is missing, use an honest placeholder with a fixed aspect ratio and written art direction ("photo pending: dining room in afternoon light, 4:5"). Never draw fake photos with CSS or gradients.
- Quality floor, without announcing it: responsive from 360 px, visible keyboard focus, `prefers-reduced-motion`, AA contrast, images with alt text.

### 5. Look and fix (mandatory)
Never deliver something visual without having seen it rendered.
- **Screenshots:** if the project has `scripts/snap.mjs`, use it. Otherwise copy `scripts/snap.mjs` from this skill into the project's `scripts/` and run `npm i -D puppeteer-core` (it also runs from the skill folder if `puppeteer-core` resolves from the current directory). Examples:
  - Web page: `node scripts/snap.mjs http://localhost:3000 --size android,desktop --full`
  - Instagram carousel: `node scripts/snap.mjs carousel/index.html --size ig --selector ".slide"`
  - Check the reduced-motion path: add `--reduced-motion`.
  - Pages behind a login: use the Playwright MCP at the same sizes.
  - Sizes: `ig` 1080×1350, `square` 1080×1080, `story` 1080×1920, `mobile` 390×844, `small` 360×740, `android` 360×800 @2.625, `tablet` 820×1180, `desktop` 1440×900, `wide` 1920×1080, `a4` 794×1123, `og` 1200×630.
- Open every PNG with Read and critique it against the [visual review checklist](references/visual-review.md). Classify: **P0** broken or unreadable; **P1** drifts from the direction or fails usability; **P2** visible mismatch (responsive, spacing, hierarchy); **P3** polish.
- Fix and capture again until there is no P0, P1 or P2. Three rounds at most; if something stays blocked, say so.
- Like Chanel: before leaving the house, look in the mirror and take one accessory off.
- If you started a server (`next dev`, etc.), stop it and free the port when done. Only stop processes you started.

### 6. Deliver
Show the final screenshots (PNG paths), the chosen direction in one line, what was discarded and what is pending. Add an entry to the project's design log (format in `design-review-and-log`) so the next piece does not repeat the same idea.

## Defaults that give away generated design

None is forbidden if the brand or the request asks for it. But when the choice is free, do not spend that freedom on these:

**Color and background**
- Indigo or violet (`#6366f1`, `#8b5cf6`) and violet gradients on white.
- Warm cream background (~#F4F1EA) + high-contrast display serif + terracotta or clay accent (~#D97757).
- Near-black background (#0B0B0B, #111) with a single acid-green or vermilion accent. Dark mode nobody asked for.
- Timid palettes with every color in equal proportion: better one dominant color with sharp accents.

**Typography**
- Inter, Roboto, Arial, Open Sans, Lato or the system font by default. Space Grotesk is a default by now too.
- One word of the headline in italics, in another font or another color "for flavor".
- An UPPERCASE label with wide tracking above every heading (eyebrow).
- Monospace for small data and metadata without a reason.
- Metadata joined with a middle dot ("A · B · C") and labels like "WORD — fragment".

**Structure**
- Everything in identical rounded cards with the same radius and the same soft gray shadow. By default, **no cards**: sections, columns, dividers or image blocks. A card only when it is an interaction container.
- Hero with text on the left and image on the right, or a big number with a small label and a gradient accent.
- 01 / 02 / 03 numbering when the content is not a sequence.
- A colored strip on the left edge of a card as decoration.
- Everything centered and symmetric, with no tension.

**Motion and details**
- Fade + slide-up on every section and hover on every card. Better one orchestrated moment (the hero entrance or a reveal) and motion that answers actions.
- "→" added to every button or link.
- Emojis as icons (use Lucide, Phosphor or custom SVG).
- Abstract blobs, generic 3D illustrations, filler glassmorphism.

**Text**
- Template copy ("Elevate your experience", "Tailored solutions"). Concrete verbs, active voice; the button says what happens ("Book a table", not "Submit").

## References in this skill

- [references/visual-review.md](references/visual-review.md): checklist to critique screenshots.
- [references/craft.md](references/craft.md): typography, color, layout, image and motion with concrete numbers.
- [references/tailwind.md](references/tailwind.md): tokens in Tailwind v4, shadcn and registries (Magic UI, Aceternity), Motion, and how to keep the kit from showing.
- `scripts/snap.mjs`: the screenshot tool (`node scripts/snap.mjs --help`).
