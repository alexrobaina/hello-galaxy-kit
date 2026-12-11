# hg-react-native

React Native lessons from apps in production on Android and iOS: platform behavior that tests cannot see, and store releases that fail quietly.

## Skills

| Skill | What it covers |
|---|---|
| `rn-platform-traps` | `Alert.prompt` iOS-only, picker photos without a size cap, WebView signature pads, native-stack freeze on Samsung release builds, Hermes without full ICU, R8 keep rules, edge-to-edge status bars. |
| `rn-dialogs-and-navigation` | Own dialog store instead of native alerts (hosts inside every `Modal`), and blocking gates (force update, terms, paywall) that are server-driven, dormant without config, ordered, and never a dead end. |
| `rn-battery-and-polling` | No requests in background or on covered screens, push-first refresh, persister throttling, count endpoints, token refresh before the burst, measuring requests per minute. |
| `rn-links-and-intents` | One `openLink` chokepoint, choosing the target app on Android (`setPackage`, `<queries>`), remembering the choice, the same fix on mobile web, emoji-safe link formats. |
| `app-store-release` | `versionCode`/`versionName`, version sync, force-update loops, verifying the signed binary, reviewer demo login, App Review 2.1 answers, testers who cannot review. References for Play Console and App Store Connect. |
| `ios-push` | APNs key, Firebase plist and pods, entitlements per configuration, profiles with Push, real-device testing, and diagnosing missing notifications by device ownership and per-send logs. |

## Install

```
/plugin install hg-react-native@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-react-native --marketplace <owner>/hello-galaxy-kit`.
