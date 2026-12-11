---
name: ios-push
description: Push notifications for React Native with Firebase Cloud Messaging on iOS and Android - APNs auth key, Firebase iOS app and plist, Podfile static frameworks, entitlements per configuration, background modes, provisioning profiles with Push, testing on a real device, and diagnosing "this user does not get notifications" (one device token per phone, recipients by permission, logging per send). Use when enabling push on iOS, touching GoogleService-Info.plist, the Podfile, entitlements or provisioning profiles, upgrading React Native Firebase, or when someone reports that a role or user does not receive notifications.
---

# Push notifications (iOS setup and diagnosis)

iOS push has many independent switches (Apple key, Firebase app, plist, pods, entitlements per build configuration, background mode, profile capability) and a missing one fails silently: the app builds, registers nothing, and no error appears. On the server side, "user X gets no notifications" is usually about devices, not rules.

## Rules

### Setup

1. **Create one APNs auth key (.p8) for sandbox and production and store it like a secret.** It can be downloaded only once. Never commit it; upload it to Firebase yourself or have the account owner do it. Creating keys may be blocked until the account holder accepts the latest developer program agreement.

2. **Register the iOS app in Firebase with the real bundle id and add `GoogleService-Info.plist` to the target.** Call `FirebaseApp.configure()` only when the plist is present, so builds without it (forks, CI) still launch.

3. **React Native Firebase on iOS needs static frameworks.** In the Podfile: `use_frameworks! :linkage => :static` plus the RNFirebase flags for static frameworks; mixing Swift Package Manager with static linkage breaks the build. Re-check this whenever Firebase changes its distribution (CocoaPods vs SPM) or you upgrade RNFirebase.

4. **Entitlements per configuration.** Debug uses `aps-environment = development`; Release uses a separate entitlements file with `production`. Add `remote-notification` to `UIBackgroundModes`.

5. **Regenerate the App Store provisioning profile after enabling Push on the App ID.** An old profile without the capability signs fine and produces a build that never gets a token.

6. **Test on a real device with a release-like build.** The simulator is not a reliable APNs target; verify token registration in your server's device table and an end-to-end delivery.

### Diagnosis: "they don't get notifications"

7. **Look at the user's devices first, not the rule.** If the device token is unique per phone and registration moves it to whoever signed in last, a shared phone belongs to one user only: an owner who once signed in with a staff member's account on their own phone stops receiving theirs. Check the devices table for that user before touching recipient logic.

8. **Choose recipients by permission, not by role name.** Custom roles carry permissions; a rule written against preset role names silently excludes them. Show "notifications this role will receive" in the role editor so admins can see it.

9. **Log every send with counts.** `[push] <type>: N recipients, N devices (N native, N web), N gone`. Without it, "did we even try?" cannot be answered.

10. **Push complements polling; it does not replace it.** See `rn-battery-and-polling`.

## Checks before calling it done

- [ ] Key stored outside the repo; plist present; Podfile flags set; entitlements correct for Release.
- [ ] Profile regenerated with Push; token registered from a real device; one notification delivered end to end.
- [ ] Send logging in place; device ownership checked before changing recipient rules.
