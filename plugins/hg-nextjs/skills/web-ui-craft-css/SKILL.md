---
name: web-ui-craft-css
description: CSS, motion and front-end performance lessons that compile fine and still break on real devices - hover-only actions unreachable on touch, lying hover/pointer media queries, reduced-motion hydration hiding content, font subsetting and LCP, Lighthouse methodology, grid overflow with minmax(0,1fr), CSS steps() animations cutting the last frame, contrast of brand buttons, button variants on dark surfaces, dvh in modals, IME Enter handling, the top layer and portaled menus. Use when hiding controls behind hover, adding animations or Motion/Framer Motion, loading web fonts, measuring performance, building grids with horizontal scrollers, styling buttons on dark backgrounds, building modals, or handling Enter in inputs.
---

# Web UI craft: CSS, motion, performance

These bugs pass every unit test and look fine on the developer's laptop. They show up on a tablet without a mouse, on a phone with reduced motion turned on, on a 320 px screen, or in a Lighthouse run on a production build.

## Rules

### Touch reachability

1. **Never hide an action until hover.** Edit/delete buttons revealed by `group-hover` are unreachable on touch. A width breakpoint does not save it (tablets are 768–1024 px and have no mouse), and neither does `@media (hover: hover) and (pointer: fine)`: many Android browsers and webviews report hover and a fine pointer they do not have. Make the controls always visible. Reachability must never depend on the browser telling the truth about its hardware.

2. **Guard it with a test.** Scan every `className` (including whole `cn(...)` calls) and fail when something revealed by `group-hover` is hidden by any means, with any prefix. Decorative reveals (a play overlay on a card whose whole surface is clickable) go in an exception list, each with its reason, and the test fails if an exception no longer matches anything.

### Motion

3. **Wrap animated trees in `<MotionConfig reducedMotion="user">` and make the server and client start from the same state.** If the server renders the hidden initial state and the client skips the animation, users with reduced motion get invisible titles and buttons. Test with the OS preference on.

4. **CSS `steps()` with `animation-fill-mode: both` can freeze the last frame short** (a typewriter reveal leaves the last word cut). Use `backwards` and do not leave a final `clip-path` applied.

5. **Capture full-page screenshots with reduced motion on.** Pinned scroll sections and parallax otherwise render as blank gaps in full-page captures.

### Fonts and performance

6. **Subset and instance web fonts.** A variable font with axes you do not use costs 2× the bytes. Fix the unused axes, limit the weight range, subset the glyphs; self-host.

7. **Keep the preload of any font used in the LCP element.** Removing a preload to "save bytes" can make a late font swap the LCP itself and double it. Measure before and after.

8. **Measure Lighthouse on a production build, median of 5 runs.** Never on `next dev`. Serve the build (`next build && next start`, or a static export with a local static server), run 5 times, report the median, and note machine load: a loaded machine moves scores by 10+ points. Field data (PageSpeed Insights / CrUX) beats lab data when it exists.

### Layout

9. **Grid columns that contain horizontal scrollers need `minmax(0, 1fr)`.** Plain `1fr` has an implicit `min-content` minimum, so a wide scroller stretches the column and pushes text off screen.

10. **No fixed widths on illustrative elements.** A 300 px mockup overflows a 320 px viewport with padding. Use `w-full max-w-[...]`. Check for horizontal overflow at 320 px and 360 px: `document.scrollingElement.scrollWidth > clientWidth`.

11. **Modals on mobile use `dvh`, not `vh`.** `100vh` includes the area behind the browser chrome and cuts the footer buttons.

### Color and variants

12. **Check the contrast of brand buttons with white text (≥ 4.5:1).** The brand's mid shade often fails; use the next darker shade for filled buttons.

13. **Read a variant's styles before using it on a dark surface.** A "ghost" button may carry a light background and become a white pill on a dark footer. On surfaces that are dark in both themes, set text color for both modes explicitly; the variant's `dark:` styles do not apply when the page is in light mode.

### Inputs and layers

14. **Ignore Enter while an IME is composing.** `onKeyDown` Enter handlers that submit must check `event.isComposing` (or keyCode 229); otherwise users typing with composition keyboards submit half-written text.

15. **Moving a modal to `<dialog>` puts it in the top layer, which makes portaled menus (selects rendering into `body`) inert.** Check every third-party popover inside the modal before migrating.

16. **Back and Escape close one layer at a time.** With stacked modals/sheets, a single back gesture (Android) or Escape should close only the topmost layer and should not duplicate "unsaved changes" prompts.

## Checks before calling it done

- [ ] Every action is reachable without hover (checked on a touch device or emulation, not by reasoning).
- [ ] Page checked with reduced motion on.
- [ ] No horizontal overflow at 320 px.
- [ ] Performance numbers come from a production build, median of 5.
- [ ] Contrast of new colored buttons measured.
