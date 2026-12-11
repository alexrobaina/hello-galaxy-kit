---
name: rn-dialogs-and-navigation
description: Own dialogs instead of native alerts in React Native, and blocking gates (force update, terms acceptance, paywall) that never trap the user - an imperative dialog store with a queue, hosts inside every Modal, back means cancel, a guard test against Alert.alert, server-served versions for gates, explicit gate precedence, failing closed, and exemptions so a gate is never a dead end. Use when showing a confirm/info/choice dialog, replacing Alert.alert or ActionSheetIOS or ToastAndroid, opening a dialog from inside a Modal or sheet, or adding a full-screen gate such as force update, terms of service, onboarding or subscription paywall.
---

# Dialogs and blocking gates

Native alerts look different per platform, cannot be styled, and some do not exist on both OSes. Blocking gates are worse when wrong: a terms modal on top of a paywall can leave a user who must pay unable to reach the payment screen, and a force-update gate compared against the wrong version loops forever.

## Rules

### Dialogs

1. **Use the app's own dialogs: `dialog.confirm/info/choose`, never `Alert.alert`, `Alert.prompt`, `ActionSheetIOS` or `ToastAndroid`.** Consistent look, both platforms, text input when needed. Guard with a test that fails on any new native call.

2. **Keep the dialog logic in a pure store with tests.** Queue (one question at a time), double-tap protection, back button = Cancel, and a stack of hosts. Render with the design-system text and button components.

3. **Make the API imperative.** Auth and other top-level contexts need to ask questions from above every provider; `await dialog.confirm({...})` works anywhere.

4. **Mount a dialog host at the root and inside every `Modal`.** A React Native `Modal` is a separate native window; a dialog rendered at the root appears behind it, and opening another native modal on top fails on iOS. The store routes to the topmost host.

5. **Import the store from its own file, not the component barrel,** so unit tests do not load React Native.

### Blocking gates

6. **Serve gate versions from the server, not the build.** `minVersion` and `termsVersion` come from an app-config endpoint. A constant baked into the build can never re-prompt installs that shipped before the bump.

7. **Gates fail closed: missing config means the gate stays dormant, never blocking.** Require a non-null value from the server. Logged out, config not loaded, or an older server that does not know the field: no gate. This also lets you ship the app before the server change safely.

8. **Write gate precedence explicitly in the root navigator.** For example: force update > terms > subscription paywall. Left to modal stacking, a dismissable paywall renders above a blocking legal gate.

9. **Every gate's own action must be exempt from the other gates.** If a read-only paywall blocks the "accept terms" endpoint, a lapsed account is stuck: the terms modal blocks the renewal screen, and it cannot pay to lift the paywall. Exempt the accept-terms and payment routes from the paywall, and the store reviewer's demo account from all of them.

10. **After the gate's action succeeds, refresh the user in place.** Accepting terms should close the gate without an app restart.

11. **A force-update gate compares version names; ship a build that reports the new name.** See `app-store-release`: if the build still reports the old version, raising `minVersion` traps users in an update loop.

## Checks before calling it done

- [ ] No native alert/action sheet/toast calls; the guard test passes.
- [ ] Dialogs tested on Android and iOS: back button, tap outside, dialog over a sheet or modal.
- [ ] New gate: server-served, dormant when config is missing, precedence written, its own action exempt from the others.
