---
name: latam-ux-principles
description: The 12 canonical UX principles for apps used in Latin America on the job — mid-range Android first, 48 dp touch targets, high contrast for sunlight, system text at 130 %, one big number, nothing hidden behind hover or long-press, neutral copy with tú, offline as a normal state, loading states, actionable empty states, color plus word, WhatsApp and per-country money — plus detour navigation with returnTo. Use when designing, building or reviewing any screen, component, form, list, dashboard or mobile view for users in Latin America (shop floors, small businesses, field workers), or when a control appears on hover, a form links to another form, or a number may be missing.
---

# LATAM UX principles

The people who use a work app in Latin America are mostly on a mid-range Android phone, with patchy and expensive data, often outdoors or on a shop floor with dirty hands or gloves, and many have the system text size enlarged. Designs reviewed on a laptop with a fast connection fail them in predictable ways: tiny targets, grey 12 sp labels, hover-only actions, blank screens offline, a "0" that means "unknown". These 12 principles are the canonical version; projects cite them as P1–P12.

## Rules

1. **P1 — Mid-range Android is the default user, not the edge case.** Android holds roughly four out of five phones in South America. Test first on a small Android screen with large text; shrink images before upload; no heavy animation; virtualize long lists. Detect: a review done only on desktop or iPhone.
2. **P2 — Touch targets ≥ 48 dp with ≥ 8 dp between them.** 44 is the floor, not the goal; primary actions for people with gloves or dirty fingers go to 48–56. Icons of 18–24 dp sit inside a 44+ hit area.
3. **P3 — Contrast ≥ 4.5:1, aim higher for sunlight; labels ≥ 14 sp.** Nothing in light grey at 12 sp; bright brand reds go on icons and backgrounds, a darker variant on small text. Colors only from theme tokens, enforced by a test.
4. **P4 — Respect the system text size (test at 130 %).** No word split mid-word ("Esperand / o"), rows of four boxes reflow to 2×2, pills wrap. On Android set `font_scale 1.3` and **restart the app** — changing it while running can mis-measure text and hide the bug.
5. **P5 — The important number first and big; one column; little text.** One hero figure per screen (≥ 24 sp; the day's figure ≥ 32 sp), at most one subtitle line, linear reading. Low-literacy and mobile users read word by word.
6. **P6 — What can be tapped looks tappable; nothing lives only behind hover or long-press.** Navigating cards carry a chevron. Actions revealed on hover are unreachable on touch — see rule 13.
7. **P7 — Simple, close copy with tú.** Neutral Spanish, the trade's words per country via i18n, errors that say what to do now, no accounting jargon ("no es tuyo" over "pasivo"). See the `spanish-copy` skill.
8. **P8 — No signal is normal: show the last known data and say so.** A persistent banner ("Sin conexión · datos de hace 5 min"), not a snackbar that disappears. A figure that did not load shows "—", never "$0,00" — a zero reads as "I sold nothing". Buttons that need the network say so.
9. **P9 — Loading: nothing under 1 s, skeleton for a whole screen of 2–10 s, spinner for a block, real progress over 10 s or for uploads.** No skeleton that shows only a header; with a warm cache, a skeleton just flickers.
10. **P10 — Empty states say what the screen is for and offer the action that fills it.** "Todavía no hay órdenes" + the button to create one, not just an illustration. No dead ends.
11. **P11 — Thumb and one hand: the main action sits in the bottom third.** Nothing critical only in the top corners; medium or full-width cards instead of four 80 dp boxes.
12. **P12 — WhatsApp is the channel; money is formatted per country.** Sharing offers WhatsApp first (see `whatsapp-links`); amounts use the one money formatter with the business's currency; dates through the project's date helper; never add currencies together.
13. **Touch reachability is unconditional.** Do not hide a control with `opacity-0` + `group-hover`, behind a width breakpoint (tablets are 768–1024 px wide with no mouse), or behind `@media (hover: hover) and (pointer: fine)` — many Android browsers and webviews report hover and fine pointer falsely. Make the control always visible. Decorative reveals (a play veil, an arrow on a fully clickable card) are fine in an explicit exception list. Detect: a source-scanning test that fails on any `group-hover` reveal of something hidden, mutated with all three variants to prove it has teeth.
14. **Detours return where they came from (`returnTo`).** A form that links to another form ("register the vehicle first") passes a validated `returnTo`; after saving, the user lands back with the half-filled form and the new record selected. Rules: accept only same-site paths (reject `//host`, `/\host`, encoded variants and any whitespace — never trim and then accept); set params, do not append; returning to a form that locks fields from query params must also signal "just created" so the user is not stuck in a locked form; chains (order → customer → vehicle → order) carry `returnTo` through each hop; guard against loops; **every exit of a form** (back arrow, Cancel, Esc) uses one shared `exitHref`. Prefer an always-visible quick-create modal for the common case.
15. **Use the app's own dialogs, not native alert APIs** where those differ by platform (e.g. a prompt that only exists on one OS).

The 16-point review checklist and "what does not apply" are in `references/checklist.md`.

## Checks before calling it done
- [ ] Reviewed on an Android emulator at 360 × 800, at normal text and at 130 % (after restart).
- [ ] All targets ≥ 48 dp (≥ 44 absolute floor), labels ≥ 14 sp, contrast ≥ 4.5:1.
- [ ] No action appears only on hover or long-press.
- [ ] Offline, loading, empty and error states exist and say what to do.
- [ ] Missing numbers show "—"; money via the formatter.
- [ ] Every form exit honours `returnTo`.
