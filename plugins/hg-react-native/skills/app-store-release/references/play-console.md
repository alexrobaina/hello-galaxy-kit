# Google Play Console notes

## Signing and builds

- Keep the upload keystore outside the repo; read credentials from global Gradle properties. `signingConfigs.release` uses them when present and falls back to debug signing so local builds work without the key. That fallback is why rule 5(a) exists: verify the certificate of every artifact you upload.
- `./gradlew bundleRelease` → AAB for the store; `assembleRelease` → APK for sideloading. A sideloaded release APK conflicts with the store install (different signer: Play re-signs); uninstall first.
- Keep the R8 mapping inside the bundle so Play deobfuscates crash reports.
- A clean build in a fresh worktree can take over an hour and needs `android/local.properties` copied.

## Tracks and testers

- **Internal testing**: up to 100 testers, each email added by hand. Users cannot "just download from Play"; do not put a Play badge in marketing while only on internal testing.
- **Closed testing → production** on a personal developer account requires a closed test with a minimum number of testers for a minimum number of days before you can apply for production access. Plan for it.
- Tester source is a radio choice per track: **email lists OR Google Groups**, not both. Before switching, copy the current testers to the other source.
- A Google Group used as tester list: the group's privacy must let anyone see and join; "Invite members" leaves pending invitations that Play does not count (use "Add members" or the join link). Group and Play Console must belong to the same Google account.
- Open testing is not available before production.
- After going to production, pause testing tracks you no longer need: testers cannot post public reviews (their reviews become private "testing feedback"). Testers of an open track cannot be removed from the console; they must leave via the testing opt-in page.

## Countries and rollout

- Each track has its own country list; production countries are edited under Production → Countries/regions, then sent for review from the publishing overview. With managed publishing off, approved changes go live automatically.
- A store URL with a `gl=` country parameter answers 200 even for countries that are not enabled: it is not a check.
- "Not available in your country" also appears when the account is not a tester.

## Store listing

- Uploading several screenshots at once: Play orders them by upload completion, not selection order. Add them one by one, or pick them in order from the asset library.
- A YouTube video that is private or monetized is not shown and can block saving the listing.
- Check free disk space before generating screenshots with emulators; a full disk mid-capture can hang Docker and local databases.

## Console warnings

- "Deprecated APIs" and "edge-to-edge may not work" warnings frequently originate in React Native core, Material components or androidx. Read the stack before changing app code; most resolve with a library upgrade.
