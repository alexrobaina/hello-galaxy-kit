# Craft: concrete numbers and criteria

## Typography
- **One or two families.** If two, they must differ clearly (serif + geometric sans, display + text). Never two similar sans.
- **Choose by the subject**, not by habit. Before using a font, ask whether you would use it in any other project; if yes, look for another or justify it. Variable fonts with axes (opsz, wdth, SOFT) give more range from one file.
- **Scale:** ratio 1.2 (dense interfaces), 1.25 (general) or 1.333–1.5 (editorial, landings). Use `clamp()` for fluid headlines: `font-size: clamp(2.5rem, 1.2rem + 5vw, 6rem)`.
- **Weight and size contrast:** the headline must win by far. A 3× jump between headline and body in a hero is not too much.
- **Tracking:** negative on large headlines (-0.01 to -0.03 em), 0 on body, positive on small caps (+0.04 to +0.12 em).
- **Details:** `font-variant-numeric: tabular-nums` in tables and prices; typographic quotes (« » or “ ”); dashes used correctly; `hyphens: auto` with `lang` on justified text; `text-wrap: balance` on headlines.
- **Optical size:** with an opsz axis, use display optics on large headlines and text optics at small sizes. Very high opsz thins strokes until they become hard to read.
- **Weight of the files:** subset or instance variable fonts to the axes and ranges you actually use. Preload the font of the LCP text, including its italic if the headline uses it: a late font swap on the headline can become the LCP itself.

## Color
- Start from a **dominant** (60 %), a **secondary** (30 %) and an **accent** (10 % or less). The accent is reserved for the action or the important figure.
- Define colors in OKLCH when you can: even scales that are easy to adjust (`oklch(62% 0.15 40)`).
- Neutrals with a touch of the brand hue, not pure grays. And no "near black" by habit either: choose the dark with intent.
- AA contrast at minimum; check it, do not estimate it.
- Text on a photo: a localized gradient veil (`linear-gradient(to top, rgb(0 0 0 / .55), transparent 60%)`) instead of darkening the whole photo.
- A palette can come from the subject's real world: walls, tableware, uniforms, the sky at a given hour. Name each color after where it came from; it keeps the role honest.

## Layout
- **12-column grid** on desktop, 4 or 6 on phones. Breaking it on purpose at one point (an image that bleeds, a headline that crosses columns) creates tension.
- **Asymmetry with intent:** left alignment is usually more editorial and readable than centering everything.
- **Vertical rhythm:** sections with different heights and densities. Repeating the same block five times is a template.
- **Text container** of 60–70 ch, even if the section is wide.
- **Density by job:** landings with air; menus, tables and tools denser.
- **Work tools are not landings:** in an app, spend boldness in one place per screen (the key figure, the main photo, the signature) and keep the rest quiet.

## Image
- The best available photo goes big. One excellent photo is worth more than three medium ones.
- Crops with intent: `object-position` to protect the point of interest at each size. Phone crop variants when needed (`<picture>` with media).
- AVIF/WebP, `width`/`height` or `aspect-ratio` to avoid layout shift, `loading="lazy"` except the hero (`fetchpriority="high"`).
- Consistent treatment: the same grain, the same temperature and the same radius on every photo.
- Check the source resolution before making a photo full-bleed: a 1200 px wide image looks soft on large screens and pixelated full-screen on a phone. Ask for the original or change the layout.

## Motion
- **One orchestrated moment** per page (the hero entrance, a gallery reveal), with 40–80 ms stagger between elements.
- Durations: 150–250 ms for UI responses, 400–800 ms for entrances, up to 1200 ms for something cinematic.
- Curves: soft ease-out for entrances (`cubic-bezier(0.22, 1, 0.36, 1)`), springs for things that are dragged or touched.
- Animate only `transform` and `opacity`. Never animate `width`, `top` or `box-shadow` in a loop.
- Always `@media (prefers-reduced-motion: reduce)` with a version without movement, and **check it renders**: content that starts hidden and only appears through an animation can stay invisible with reduced motion (or after a hydration mismatch). Capture with `--reduced-motion`.
- Motion that responds to an action (open, confirm, expand) is welcome; decorative motion on every element is not.

## Graphic pieces (social, flyers, menus, PDF)
- Exact sizes from the start (Instagram: 1080 × 1350 post, 1080 × 1920 story with a 250 px safe zone at top and bottom).
- Grid with generous margins (≥72 px at 1080 px). Text lives in one zone, the image in another.
- One idea per piece; in carousels, one idea per slide and a cover that stands on its own.
- Hierarchy readable as a thumbnail: test the screenshot reduced to 25 %.
- System before piece: grid, type and palette fixed; each piece changes only the content and one decision.
- PDF to send over WhatsApp: under 3 MB.
- Printed menus are read in low light: larger body size, high contrast, no thin weights.

## Writing
- Active voice, concrete verbs, short sentences. Each text does one job.
- The button says what happens and the confirmation repeats the verb ("Book" → "Booking sent").
- Names from the user's point of view, not the system's.
- No marketing filler.
