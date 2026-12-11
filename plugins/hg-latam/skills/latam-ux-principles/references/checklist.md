# Screen review checklist (LATAM)

Run each point on an Android emulator (360 × 800 first), with normal text **and** with system text at 130 % (restart the app after changing it).

1. [ ] **One hero figure or action**, at the top and big (≥ 24 sp; the day's figure ≥ 32 sp).
2. [ ] **Labels ≥ 14 sp**; 12 sp captions only for secondary hints.
3. [ ] **Contrast ≥ 4.5:1** on all text; bright brand colors only on icons and backgrounds, a darker variant for text.
4. [ ] **Touch targets ≥ 44 dp** (goal 48) and ≥ 8 dp apart; primary field actions ≥ 48.
5. [ ] **Tappable things signal it** (chevron, button, border); nothing only on long-press or hover.
6. [ ] **At 130 % text:** no split words, nothing important truncated with "…", rows of 4 become 2×2.
7. [ ] **Thumb:** main action in the bottom third; nothing critical only in the top right.
8. [ ] **Loading:** "—" or a skeleton, never a fake "0"; skeleton only for whole screens over 2 s.
9. [ ] **Offline:** last data + a persistent "Sin conexión" banner; buttons that need the network say so.
10. [ ] **Errors:** in the user's language, say what happened and what to do; no codes, no English.
11. [ ] **Empty:** explains and offers the action that fills it.
12. [ ] **Copy:** neutral tú, no jargon, no "de el"; country vocabulary through i18n.
13. [ ] **Money and dates** through the project's formatter and date helper; never sum different currencies.
14. [ ] **Color + word:** state is never conveyed by color alone.
15. [ ] **Sharing:** WhatsApp first, links without `wa.me`.
16. [ ] **Own dialogs**, not native alert APIs that behave differently per platform.

## What does not apply (or applies little)

- **iPhone guidelines as the base.** Apple's HIG is right for iPhone, but the typical user is on Android; when they conflict, Material/Android wins.
- **Copying fintech visuals.** Consumer fintech apps are used with one clean hand on a bus; a shop floor has grease, gloves and sun. Take their principles (simplicity, big number, tú), not their density or animations.
- **Regional pronouns** (voseo or usted) in a multi-country product. Neutral tú; vocabulary per country goes through i18n, not grammar.
- **Skeletons everywhere.** Only for full screens that take 2–10 s; with a persisted cache the home screen loads in under a second.
- **Dark mode as a priority.** In sunlight a high-contrast light theme reads better.
- **"Smart" gestures** (swipe to delete, pinch) as the only path: always with a visible button equivalent.
- **Voice or handwriting as the main input.** The keyboard suffices; the camera (scan a document, photo of a plate) is the alternative input that pays off.

## Where design decisions are settled

1. What the product owner asks right now. 2. These principles and the brand. 3. The references chosen for that screen. 4. Generic design skills, which never override 2. A work tool spends boldness in **one** place per screen (the key number, the key photo, the signature). No visual change is done until someone has looked at a screenshot of it.

## Sources worth citing

Material accessibility (48 dp targets), WCAG 2.2 (contrast 4.5:1, target size 2.5.8), Android "Build for Billions", NN/g on skeleton screens, empty states and low-literacy users, Hoober on how people hold phones, Unicode CLDR for number formats, public voice-and-tone guides of large LATAM fintechs (tú, simple, transparent).
