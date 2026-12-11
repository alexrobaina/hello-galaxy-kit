---
name: brand-criteria
description: How to write and apply a project's visual criteria when the brand itself resembles common AI-generated defaults, how to give each client its own visual system, and how to vectorize a raster logo. Use when creating or updating a brand manual or brand criteria file, when a brand rule collides with the "AI defaults" list of design-craft, when designing for a client of a studio, when a client site looks like the studio's own brand or another client's, or when the only logo available is a PNG, JPG or a PDF with embedded images.
---

# Brand criteria

A brand often prescribes exactly what generated design looks like: a cream background with a serif, an italic accent word, uppercase labels, rounded cards. Followed on autopilot, the brand becomes indistinguishable from a template. Ignored, the brand breaks. The fix is a criteria file that names each collision and sets a dose. The second failure this prevents is a studio painting every client with its own skin, so a restaurant ends up looking like the agency that built it.

## Rules

1. **Write the collision table.** For every brand rule that matches an AI default, one row: the brand rule, the default it resembles, and the dose that keeps it intentional. Template in `references/brand-criteria-template.md`. Detect the need: a design review flags a default that the brand manual prescribes.
2. **Dose, do not delete.** A brand rule stays, limited: the two-line headline with the colored italic once per screen; uppercase labels only where they classify; cards only for things you tap; middle dots only inside the logo lockup; no "→" on buttons. Detect it: the same brand device appearing in every section of a page.
3. **Name where the distinctiveness comes from.** List the 3–5 assets no template has (the owner's real photos, a custom illustration style, a line from the logo used as a graphic device, the vocabulary of the place, a palette that follows the season or the hour). Boldness is spent there.
4. **Each client gets its own visual system.** It comes from the client's world: the current sign, the printed menu, the materials, the real colors of the place, its history. Never the studio's fonts, palette or italic accent. Detect it: a client page that would pass for the studio's own site, or two clients sharing a headline structure or copy.
5. **Client references go in the client's folder.** Three or more real examples of the trade, stored per client, and one direction chosen before designing.
6. **The brand outranks the checklist; the owner outranks both.** If the owner likes a device the checklist calls a default, it becomes a brand rule with a dose (rule 2), recorded in the criteria file.
7. **Brand facts live in the project, not in the kit.** Fonts, palette, logo files, place names and seasons go in the project's `docs/knowledge/brand.md` and `docs/knowledge/brand-criteria.md` (or the paths a persistent fact gives). Persona agents read them from there.

## Vectorizing a raster logo

When the only logo is a raster (or a PDF that only embeds images):

1. Separate each flat color into its own black-on-white mask (threshold per color in the source; anti-aliased edges go to the nearest color).
2. Upscale each mask ×4 (Lanczos) and blur slightly (≈1 px at the new size) before tracing. Tracing the raw pixels leaves stairs on curves.
3. Trace each mask with potrace (CLI, or the JavaScript port `potrace` on npm) with corner threshold and curve optimization on; scale the result back down by 4.
4. Use `fill-rule="evenodd"` on paths with holes (dots, counters of letters); without it the holes fill in and small marks disappear.
5. Stack the color layers in one SVG, fills as brand tokens, no metadata, `viewBox` tight to the artwork. Check it at 16 px, one color and reversed, and compare it over the original at 400 % for drift.
6. Keep the inline version (in a component or content module) and a file version (`public/brand/<name>.svg`) in sync, and record the process in the design log so the next person does not redo it.

## Checks before calling it done
- [ ] Every brand rule that matches an AI default has a row with its dose.
- [ ] The distinctive assets are named and the memorable element uses one of them.
- [ ] Client work uses the client's system, not the studio's.
- [ ] A vectorized logo was checked at 16 px, one color, reversed and at 400 % over the original.
