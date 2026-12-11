# App Store Connect notes

## Archive and upload from the terminal

```bash
xcodebuild -workspace ios/<App>.xcworkspace -scheme <App> -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "<archives>/<App> <version> (<build>).xcarchive" archive
xcodebuild -exportArchive -archivePath "<...>.xcarchive" \
  -exportOptionsPlist ExportOptions-appstore.plist -exportPath <out>
```

- ExportOptions: method `app-store-connect`, destination `upload`, manual signing with the App Store profile. Keep the plist outside the repo if it names team IDs.
- If export fails with `errSecInternalComponent` while using `-allowProvisioningUpdates`, retry without that flag.
- "Upload Symbols Failed" for the Hermes framework dSYM does not block the upload.
- The Xcode account session expires; "Your session has expired" needs a human to sign in again in Xcode → Settings → Accounts. Meanwhile you can export an `.ipa` with `destination=export` and upload it with Transporter.
- Archiving from a git worktree whose `node_modules` is a symlink fails ("Multiple commands produce ... ReactCommon headers"). Archive the native part from the main checkout at the same commit and point the JS bundling at the clean worktree with a `PROJECT_ROOT=<worktree>` build setting; then verify freshness in `main.jsbundle`.
- "The sandbox is not in sync with the Podfile.lock" → `pod install` in the checkout you archive from.

## Submitting a version

- "Add Build" shows no builds until the version number change is saved and the page reloaded.
- After editing a rejected submission, press "Update Review" on the version before "Resubmit to App Review" becomes available.
- The review notes field and the reply to App Review are each capped at 4,000 characters. Keep a short version for the notes and a complete one, numbered like Apple's list, as the reply.
- Attachments through some browser automation are capped around 10 MB; re-encode the screen recording (lower resolution and frame rate, H.264) rather than cutting content.
- Long text injected by automation can freeze the page for a minute or two; native-setter + input/change events work where form helpers do not.

## Guideline 2.1 "Information Needed"

- The "How to Prevent Common Issues" section of the email is boilerplate, not findings.
- Typical items: screen recording on a physical device, device list, app functions, account setup, external services, regional differences, regulated content. Answer each under Apple's own number.
- Declare purchases and user-generated content inside the "functions" answer when Apple's list has no separate number for them.
- Verify the binary before answering (see SKILL.md rule 10). An account type change (individual → organization) does not resolve a 2.1; it is a request for information.

## TestFlight

- Internal testers must accept the invitation and be added to the internal group before builds reach them.
- Raising the server `minVersion` above a TestFlight build makes that build useless for a reviewer video; upload a current build first.
