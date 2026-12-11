---
name: rn-platform-traps
description: React Native platform traps that pass review and tests but break on real devices - Alert.prompt being iOS-only, image pickers that compress but do not resize, WebView signature pads swallowing touches, native-stack freezing on Samsung release builds, Hermes without full ICU dropping number separators, Hermes bundle strings, R8 keep rules, edge-to-edge status bars. Use when asking the user for text, capturing photos or signatures, choosing a navigator, formatting numbers or money with toLocaleString/Intl, enabling R8/minification, or when a bug only reproduces on a physical device or a release build.
---

# React Native platform traps

These bugs are invisible in a logic review because they live in the platform: an API that does nothing on one OS, a photo that blocks the JS thread, a navigator that freezes touches only in release on one vendor's phones. None throws an error. Every one reached production.

## Rules

1. **Never use `Alert.prompt`; it exists only on iOS.** On Android it does nothing and the code falls through to its default, so a "reason for voiding" got saved as a hard-coded literal on half the devices: audit text the system invented. Any text input from the user is a modal with a text field (see `rn-dialogs-and-navigation`). Detect: grep `Alert.prompt`; guard with a test.

2. **Image picker `quality` compresses but does not resize.** Without `maxWidth`/`maxHeight` you get the full sensor image (12–48 MP, 3–8 MB), read whole into JS memory; that blocks the JS thread long enough that every button on the screen stops responding. It gets reported as "all buttons stopped working", which looks like navigation and is not. Keep the camera and library options in one module (e.g. max 1600 px, resized natively before JS sees it) and add a test that fails if any capture call uses inline options.

3. **WebView-based signature pads swallow touches.** Draw signatures with `react-native-svg` and a `PanResponder`, with `onPanResponderTerminationRequest: () => false` so the parent `ScrollView` cannot steal the gesture. Rasterize to the format the server stores: if the upload is labeled `image/png`, send a PNG, not SVG text under a `.png` key (it renders as a broken image in PDFs).

4. **Use the JS stack (`@react-navigation/stack`), not `native-stack`, if you target Samsung devices on the New Architecture.** In release builds on some physical Samsung phones, after `goBack()` the revealed native-stack screen freezes: no press feedback, `onPress` never fires, the tab bar still works. It is a Fabric touch-dispatcher staleness triggered by native-stack fragment recycling. It does not reproduce on emulators or debug builds. Use `createStackNavigator` with `detachInactiveScreens={false}` and an iOS-like transition preset. Not the cause (do not retry): modals, the toast's `pointerEvents`, the gesture root view.

5. **Hermes ships without full ICU on many devices: do not trust `toLocaleString`/`Intl` for numbers.** Grouping separators silently disappear on device while Node and the browser show them. Group digits manually (regex) in one shared money formatter, with the separator style chosen per currency, so output is identical on Node, web and Hermes.

6. **Reproduce device-only bugs on a physical device in release mode.** Debug builds and emulators differ in JS engine optimizations, architecture flags and vendor behavior. Tools: `adb logcat`, `adb shell uiautomator dump` (shows whether the view is clickable and whether an overlay sits on top). A locally built release APK is signed with the upload key and conflicts with the store install: uninstall the store app first.

7. **After touching R8/ProGuard rules, run the release APK on an emulator before shipping.** Missing keep rules crash on launch (e.g. classes looked up by name from JNI in React Native dev support) or break sign-in libraries (Credential Manager needs its play-services keep rule). Keep the mapping file in the bundle so the store deobfuscates crashes.

8. **With edge-to-edge enabled, set the status bar style per screen.** White screens (login, onboarding) need dark status bar content or the clock and battery disappear.

9. **Store-console warnings about deprecated Android APIs often come from libraries.** Check the stack in the warning (React Native core, Material components, androidx) before changing app code; most go away only with a library upgrade.

10. **Accented strings in a Hermes bundle are stored as UTF-16.** Grepping the bundle for "período" finds nothing even when the code is there; grep for a unique ASCII identifier instead (see `app-store-release`).

## Checks before calling it done

- [ ] No `Alert.prompt`, no inline picker options, no `native-stack` in the diff.
- [ ] Money and number formatting goes through the shared formatter.
- [ ] Device-specific fixes verified on the physical device class, in a release build.
- [ ] After R8 changes: release APK launched and sign-in tested.
