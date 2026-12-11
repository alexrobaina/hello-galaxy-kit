# Visual review checklist

Open each screenshot and go through the list in order. Write down every problem with its severity (P0–P3) and the concrete fix.

## 1. The 3 seconds (look at the small screenshot, as a thumbnail)
- Is it clear what it is and who it is for in 3 seconds?
- Is there **one** clear focal point, or do two or three things compete?
- Could it belong to any other trade if you swapped the logo? If yes: P1, the subject's world is missing.
- Does it look like the generic template (see "Defaults" in SKILL.md)? Name which one.
- Does it look like another client of the same studio, or like the studio's own brand? P1: each client needs its own system.

## 2. Hierarchy and typography
- 3 or 4 clear levels at most (headline, subhead, body, note), with obvious size jumps (≥1.25×).
- Body line length: 45–75 characters. Longer is P2.
- Line height: body 1.5–1.7; large headlines 0.95–1.15. Multi-line headlines without orphan words at the end (`text-wrap: balance`, and `pretty` in paragraphs).
- Minimum body: 16 px on the web, 28 px on 1080 px Instagram pieces. Notes: 13 px minimum on the web. Less is P2; unreadable is P0.
- Uppercase always with positive tracking (0.04–0.12 em) and never in paragraphs.
- Fonts loaded (the script warns "font not loaded"). If it falls back to the system font: P1.

## 3. Space and alignment
- There is a visible grid: text and image edges align across sections.
- Spacing has rhythm (a scale, e.g. 4/8/12/16/24/32/48/64/96), not loose values.
- Space between sections is larger than space inside a section (grouping by proximity).
- Nothing glued to the edge on phones: side margin ≥16 px.
- No horizontal scroll (the script reports it): P1 on phones, P2 on desktop.

## 4. Color and contrast
- Text on background with AA contrast (4.5:1 body, 3:1 large headlines). Text on photo: with a veil, a localized gradient or a calm area of the photo.
- Each color keeps its role: the accent appears rarely and where it matters.
- One clear dominant color; colors are not split in equal parts.

## 5. Image
- The photo is the protagonist and well cropped (no cut-off heads, horizon not centered by accident, point of interest on the thirds).
- No fake photos drawn with CSS. Missing ones use an honest placeholder.
- No stretched or pixelated images (check at 2×).

## 6. Components and states
- Buttons: one primary per screen, touch target ≥44 px, label with a concrete verb.
- Hover, focus and active exist and differ. Keyboard focus is visible.
- Nothing that only appears on hover: on touch screens it does not exist.
- Icons from a single set and a single stroke weight. No emojis.

## 7. Phone
- `android` / `small` (360 px) and `mobile` captures: the headline does not break oddly, the main action is visible without much scrolling, images do not eat the whole screen without adding anything.
- Menu usable with the thumb.

## 8. Reduced motion
- Capture with `--reduced-motion`: every headline, text and button is visible. Content that only appears through an animation is P0 for those users.

## 9. What is left over
- Which element can be removed without losing anything? Remove it.
- Is there decoration that encodes no information (numbering, labels, borders, middle dots)? Out.

## Report format
```
Direction: [one line]
Screenshots: [paths]
P0: ...
P1: ...
P2: ...
P3: ...
Changes made in this round: ...
```
