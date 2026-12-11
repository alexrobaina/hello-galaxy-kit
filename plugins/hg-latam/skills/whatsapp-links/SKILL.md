---
name: whatsapp-links
description: Building WhatsApp share and chat links and opening them from web and mobile — use api.whatsapp.com/send instead of wa.me (its redirect corrupts emoji), encode text correctly, count characters by code point, route every link through one openLink function, and let Android users choose between WhatsApp and WhatsApp Business. Use when adding a "send by WhatsApp" button, a share/booking/reminder link, `wa.me`, `api.whatsapp.com`, `Linking.openURL`, `window.open` for chat links, message length limits, or when a user reports "the emoji arrives as �" or "it opens the wrong WhatsApp".
---

# WhatsApp links

In Latin America WhatsApp is the channel for business messages: quotes, reminders, booking links, receipts. Two platform quirks break it silently: the short `wa.me` redirect corrupts every 3–4 byte character (emoji arrive as "�"), and on Android a plain HTTPS link opens whichever WhatsApp owns the domain — usually the personal app, not the Business one the shop uses.

## Rules

1. **Build links with `https://api.whatsapp.com/send?phone=…&text=…`, never `wa.me`.** `wa.me/?text=%F0%9F%9A%97` answers a redirect whose `text` has been replaced by `%EF%BF%BD` (the replacement character). Two-byte accented letters survive, so the bug hides until someone adds an emoji. Detect: a test that fails if any source file contains `https://wa.me/`.
2. **One builder per platform.** `whatsappSendUrl({ phone?, text? })` on web and its twin on mobile; every other helper delegates to it. Encode with `encodeURIComponent`; normalise the phone to digits with country code (no `+`, no spaces, no trunk 0).
3. **Count message length by code points, not UTF-16 units.** Each emoji is two UTF-16 units, so a 498-character message measures 509 against a 500 limit. Use `[...text].length` and leave generous limits.
4. **Every link opens through one `openLink` function.** On mobile, a test fails on any direct `Linking.openURL` (or equivalent). This single choke point is where app choice, error handling and "did it actually open" live.
5. **On Android, let the user choose WhatsApp or WhatsApp Business once.** When both are installed, ask "¿Con cuál WhatsApp envías?" once, remember it (surviving logout), make it changeable in settings, and open with an explicit package (`setPackage` for `com.whatsapp` / `com.whatsapp.w4b`, declared in manifest `<queries>`). If the user cancels the choice, `openLink` resolves `false` and the message is **not** marked as sent. On Android web, the equivalent is an `intent://…;package=…` URL. iOS does not allow choosing.
6. **A message that depends on data waits for the data.** A reminder button is disabled while its amount or link is loading or failed; sending a greeting without the balance to someone who owes money is worse than not sending.
7. **WhatsApp opt-in is the tenant's responsibility, written in the terms.** If tenants message their own customers through the app, the acceptable-use policy transfers the opt-in and WhatsApp Business policy obligations to them.

## Checks before calling it done
- [ ] No `wa.me` anywhere; the guard test exists.
- [ ] A test sends a message containing an emoji through the builder and decodes it intact.
- [ ] Length limits count code points.
- [ ] Mobile opens links only through `openLink`; cancellation does not mark as sent.
