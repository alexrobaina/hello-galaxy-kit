---
name: rn-battery-and-polling
description: Keeping a React Native app light on battery and data - no requests in background or on covered screens, focusManager wired to AppState, push-first refresh with polling as fallback, persister throttling, count endpoints for badges, token refresh before the burst, thumbnails, and how to measure requests per minute on an emulator. Use when adding refetchInterval or polling, a badge/bell/counter, a query persister, a list screen, or when users report battery drain, heat, mobile data usage or slowness on a tablet.
---

# Battery and polling

"Since I installed the app my phone drains fast" is almost never one bug. It is many small polls that keep running where nobody looks: in background, on screens covered by the navigation stack, for badges that download whole lists to count them. Each looks harmless in review. Measure, do not guess.

## Rules

1. **Zero requests in background.** Connect React Query's `focusManager` to `AppState` so queries pause when the app is not active. Measure it: background must read 0 requests per minute.

2. **Zero polling on covered screens.** With a JS stack, screens below the top one stay mounted and keep polling. Subscribe queries to the screen's focus (`subscribed: isFocused` / `enabled`) through one shared live-refresh hook. Detect: a loose `refetchInterval` anywhere outside that hook.

3. **Push first, polling as fallback.** Track whether this device has working push (read at startup and on resume). With push active, lists poll every few minutes; without push, every minute. Push handlers invalidate the queries they affect. Keep the fallback: not every change sends a push, not every device receives them, and some vendors kill them.

4. **Badges use a count endpoint and render after the first paint.** A bell that runs several list queries to count them multiplies every poll.

5. **Throttle the cache persister.** Encrypting and writing the whole cache after every query blocks the JS thread; use a `throttleTime` of tens of seconds and persist only the first pages of infinite lists.

6. **Refresh the access token before the burst.** With short-lived tokens, most app opens start with an expired one: dozens of requests return 401, refresh, and repeat. A single-flight refresh gate before requests go out halves the work and the latency.

7. **Lists show thumbnails, not originals.** Decoding multi-MB photos in a grid costs CPU, memory and data. Request a resized URL for lists.

8. **Keep permission checks polling on purpose, and say so.** A periodic `me`/permissions refresh is a deliberate cost; document its interval next to the code so nobody "optimizes" it away or adds a second one.

## How to measure

Run the app on an emulator against a local server and count API requests in the server log per minute, per state: on the home screen, on a detail screen with the home below it, in background, with and without push. Record the before/after numbers in the change. An emulator that cannot boot phone images may still boot a tablet image with software GPU.

## Checks before calling it done

- [ ] Background requests per minute = 0, measured.
- [ ] Covered screens do not poll, measured.
- [ ] No new `refetchInterval` outside the live-refresh hook.
- [ ] Badges and counters use count endpoints.
