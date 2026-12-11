---
name: app-store-release
description: Releasing a React Native app to Google Play and the App Store without silent failures - versionCode and versionName, one script that bumps every version file, force-update loops, verifying the signed binary instead of the docs, naming and cleaning build artifacts, reviewer demo login, App Review "Guideline 2.1 Information Needed" answers, testers who cannot leave public reviews, testing tracks and countries. Use when building an AAB/APK/IPA, bumping the app version, raising minVersion, uploading to Play Console or App Store Connect, answering an app review rejection, setting up testing tracks or testers, or when users say they cannot install, update or review the app.
---

# App store release

Store releases fail quietly. A duplicate `versionCode` is rejected and the testing link simply does not update. A build that reports the old version name traps users in a force-update loop. An answer to App Review that describes the repository instead of the binary under review escalates a request for information into a policy rejection. Verify the artifact, not the docs.

Detailed console procedures: `references/play-console.md` and `references/app-store-connect.md`.

## Rules

### Versions

1. **Every build you hand over gets a new `versionCode` / build number.** Codes are global and permanent in Play; a reused code is rejected, and the symptom is "I uploaded it and the link didn't update". Incrementing costs nothing; reusing never pays. Check the working tree (not only the last commit) for an uncommitted bump from another session before choosing the number.

2. **Bump every version file with one script, and fail the build if they drift.** The store version (`build.gradle`, `Info.plist`/project) and the version the JS reads for the force-update gate live in different files. Run a sync check as a Gradle `preBuild` dependency (and an npm script for iOS).

3. **If a release must be forceable, raise the version *name*.** The force-update gate compares names. Two builds both called `1.4.1` cannot be separated: `minVersion: 1.4.1` blocks nobody and anything higher blocks the new build too. Ask "will we force this one?" before choosing the number.

4. **Never raise `minVersion` above a version users can actually install.** If the store build still reports the old name, users are forced into an infinite update loop. Keep `minVersion` server-side (DB or remote config) so it can be lowered instantly without a deploy. Also keep it at or below the build under store review, or the reviewer only sees "update the app".

### Verify the binary

5. **Verify the artifact you will upload, every time.** (a) Signing certificate fingerprint matches the upload key (without the keystore Gradle may fall back to debug signing and the store rejects it). (b) `versionName`/`versionCode` inside the artifact's manifest. (c) The version string the JS bundle reports. (d) **Freshness**: a unique ASCII identifier from the latest commit is present in the bundle (a cached bundle is the real risk).

6. **Grepping a Hermes bundle proves less than it seems.** Hermes bytecode shares storage between overlapping strings (a version number can "match" inside an SVG path), stores accented strings as UTF-16, and `grep -c` on a binary counts lines. Use unique ASCII identifiers (function or constant names) for freshness.

7. **Name artifacts with version and code, and delete old ones.** Gradle always writes `app-release.aab`; copy it as `<app>-<versionName>-<versionCode>.aab`, verify the checksum against the original, and remove older artifacts so nobody uploads the wrong one.

8. **Rebuild after a server change that alters defaults.** A binary built before the deploy may hide records the new server returns by default. Rebuild instead of uploading the older artifact.

### Review

9. **Reviewers need a way in that does not depend on email or SMS.** For OTP-only login, allow one configured demo email to sign in with a fixed code set by environment variables (both required, inert otherwise, throttled by IP, rotatable without a deploy). Provision the demo tenant without a subscription that can expire mid-review, and exempt it from every gate (terms, paywall, onboarding).

10. **Answer "Information Needed" (Apple 2.1) about the binary under review, not the repo.** Check that the build being reviewed contains what you claim: `git show <build-commit>:<file>` for purchase flags, account deletion, and hidden purchase screens. If the binary lacks it, upload a new build first; otherwise the answer contradicts the reviewer's copy and the rejection escalates to payments (3.1.1) or account deletion (5.1.1(v)).

11. **Number your answers exactly like the reviewer's list.** Reviewers tick their own numbered items; a renumbered answer reads as unanswered. Send the full text, not a summary (mind the 4,000-character limits; see the reference).

12. **Two things never come from the repo and are needed every submission:** a screen recording on a physical device (from launch, showing permission prompts and account deletion with a throwaway account) and the list of device models and OS versions matching the recording.

13. **No purchase screens on iOS unless they use in-app purchase.** Hide them behind a platform flag with a test, and keep "no purchases in the iOS app" true in the review notes.

### Testers and reviews

14. **Testers cannot leave public reviews.** Anyone enrolled in an open or closed testing track who writes a review sends private feedback instead. Once in production, pause testing tracks you do not need, remove tester lists, and ask existing testers to leave the program before asking them for a review. New reviews may stay hidden for a while by the store's own retention.

15. **"Not available in your country" also means "not on the tester list".** Before debugging countries, check that the user's store account email is in the track's testers.

## Checks before calling it done

- [ ] New build number; version files in sync; version name raised if the release must be forceable.
- [ ] Signature, manifest version, bundle version and freshness verified on the artifact itself.
- [ ] Old artifacts removed; the one to upload is named with its version.
- [ ] `minVersion` ≤ installable version and ≤ the build under review.
- [ ] Demo login verified against production today.
