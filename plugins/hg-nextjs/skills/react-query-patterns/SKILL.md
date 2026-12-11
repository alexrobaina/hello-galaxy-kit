---
name: react-query-patterns
description: TanStack React Query patterns for web and React Native - query key factories, mutations that invalidate, infinite lists that refetch every page, polling only on visible screens, push-first refresh, count endpoints instead of fetching lists to count, token refresh storms, persister cost, and memoized rows that never hold. Use when adding a useQuery/useMutation/useInfiniteQuery, setting refetchInterval or staleTime, building a list screen, a badge or counter, an offline persister, or when users report slowness, battery drain, data usage or a burst of 401s when opening the app.
---

# React Query patterns

React Query hides cost. A list that "just refetches" may re-download every page it ever loaded, a screen under the navigation stack may keep polling, and a short-lived token can turn one app open into dozens of failed requests followed by dozens of retries. None of it errors; it shows up as "the app is slow on the tablet" or "the battery drains".

## Rules

1. **Every query key comes from a key factory; every mutation invalidates the keys it affects.** Hand-written keys drift (`['orders', id]` vs `['order', id]`) and the UI shows stale data after a save. One factory per resource (`orderKeys.all`, `.list(filters)`, `.detail(id)`) and `onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all })`. Detect: array literals as `queryKey` outside the factory file.

2. **Infinite queries refetch all loaded pages on every refetch.** In v5 a periodic refetch or a return to the screen re-requests page 1..N in sequence. Cap it with `maxPages`, persist only the first pages, and avoid `refetchInterval` on infinite lists. Detect: `useInfiniteQuery` combined with `refetchInterval` or `refetchOnWindowFocus` defaults.

3. **Poll only what is on screen.** Tie polling to focus: on web, `refetchIntervalInBackground: false`; on React Native, connect `focusManager` to `AppState` and pass `subscribed: isFocused` (or `enabled`) so screens hidden under a JS navigation stack stop polling. Measure: count API requests per minute in the server log with the app idle on one screen and in background (target: background = 0).

4. **Push first, polling as the fallback.** When the device has working push and the push handler invalidates what it touches, poll lists every few minutes instead of every minute. Do not drop polling entirely: not every change sends a push, not every device receives them, and some vendors kill them. Centralize this in one `useLiveRefresh()`-style hook; a loose `refetchInterval` anywhere else is a regression.

5. **Never fetch lists to count them.** A badge that runs nine list queries to show nine numbers costs nine payloads on every poll. Add a count endpoint and query that. Defer non-critical queries until after the first paint.

6. **Refresh an expired access token once, before the burst.** With short-lived tokens, nearly every app open starts with a dead token: dozens of requests go out, all return 401, the client refreshes, and all go out again (HTTP clients send several per host at once). Gate requests behind a single-flight refresh that runs when the token is near expiry. Detect in the access log: a burst of 401 followed by the same paths with 200 within a second.

7. **Throttle the persister.** Persisting (and encrypting) the whole cache after every query blocks the JS thread on mobile. Use `throttleTime` (tens of seconds) and exclude large or volatile queries.

8. **Memoized list rows must receive stable props.** `React.memo` on a row does nothing when every render passes new closures (`onPress={() => open(id)}`). Pass the id and a stable callback, or give `memo` a custom equality that ignores function identity. Detect: inline arrow props on memoized rows.

9. **Thumbnails get thumbnail URLs.** A grid that decodes 3–6 MB originals is slow on any device. Serve a resized variant for lists and the original only in the viewer.

10. **Server Actions used as `queryFn` lose error messages in production.** Branch on a coded `digest`, not on `message` (see `nextjs-production-gotchas`).

11. **Screens driven by React Query cannot be verified with curl.** The data request and its side effects run in the browser. Verify with a real browser session.

## Checks before calling it done

- [ ] New keys come from the factory; the mutation invalidates every list and detail it changes.
- [ ] No new `refetchInterval` outside the shared live-refresh hook.
- [ ] Idle-in-background request count measured, not assumed.
- [ ] Badges and counters use a count endpoint.
