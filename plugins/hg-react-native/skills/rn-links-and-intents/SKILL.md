---
name: rn-links-and-intents
description: Opening external links and apps from React Native reliably - one openLink chokepoint with a guard test against Linking.openURL, choosing the target app on Android with setPackage and <queries> package visibility, remembering the user's choice, cancel meaning "not sent", the same problem on the web in Chrome for Android, and checking that emoji survive the link format. Use when opening a URL, WhatsApp, email, phone, maps or another app from the mobile app or the mobile web, when a user has two variants of the same app (personal and business), or when shared messages arrive with broken characters.
---

# Links and intents

`Linking.openURL` hands the URL to the OS, and the OS picks the app. On Android, when two apps claim the same domain (a personal and a business messaging app, for instance), it opens whichever owns the link by default, usually the wrong one for a business user. Nothing errors: the message just goes out from the wrong account.

## Rules

1. **Every external link goes through one `openLink()` function.** Add a test that fails on any direct `Linking.openURL` call. One chokepoint is where app choice, error handling and analytics live.

2. **To target a specific app on Android, use an intent with `setPackage`, from a small native module.** Declare the packages in the manifest's `<queries>` block: since Android 11, package visibility hides apps you do not declare, and "is it installed?" returns false.

3. **When both variants are installed, ask once and remember.** "Which app do you want to send with?" Store the answer in device storage that survives logout, and let the user change it in settings.

4. **If the user cancels the choice, `openLink` resolves `false` and the caller does not mark anything as sent.** Marking a message as sent when no app opened is a silent lie in the timeline.

5. **iOS cannot choose between apps for the same universal link.** Document it; do not promise it in the UI.

6. **The mobile web has the same problem.** In Chrome for Android, use an `intent://...#Intent;package=<pkg>;scheme=https;end` URL to target a package; plain links go to the default handler. Fix both clients (see the parity rule in hg-core).

7. **Check that emoji and accented text survive the link format.** Some short-link formats of messaging apps mangle emoji in the prefilled text; test the exact URL format with a message containing emoji and accents on a real phone, and prefer the format that preserves them.

8. **Give support a workaround that needs no release.** On Android: Settings → Apps → <the unwanted app> → Open by default → turn off "Open supported links".

## Checks before calling it done

- [ ] No direct `Linking.openURL`; the guard test passes.
- [ ] New target packages are declared in `<queries>`.
- [ ] Tested on a phone with both app variants installed, including cancel.
- [ ] Prefilled text with emoji and accents arrives intact.
