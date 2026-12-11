---
name: diagnose-from-access-logs
description: Diagnosing user-reported problems from the nginx access log when the app logs show nothing - finding a user's IP from their record ids, the user agent and browser version, 499 with zero bytes meaning the client aborted, bursts of 401 at app open, 502s lined up with deploys, oversized responses cut off on mobile data, and webhook delivery checked by user agent and against the provider's API. Use when a user says "it doesn't let me", "nothing happens", "Failed to fetch", "the app is slow", "downloads don't work", or when checking whether payment or other webhooks are arriving.
---

# Diagnose from the access log

Client-side failures leave no trace in the server's application logs: a JS method missing in an old browser, a file the browser cannot read, a download cut off on mobile data. Container logs are lost on every restart. The reverse proxy's access log survives deploys and records who asked for what, with which browser, and how it ended. Start there.

## Rules

1. **Find the user first.** Container logs rarely carry the tenant or user. Grep the access log for the ids of records the user created or opened (an order, an invoice, a register) to get their IP, then filter everything by that IP.

2. **Read the user agent.** It tells you the OS and browser version: an old Chrome pinned on an old Windows explains "nothing happens" when client code uses newer JS APIs (see `nextjs-production-gotchas` in hg-nextjs). Repeated reloads of the same page right after a successful POST mean the UI broke after the server succeeded.

3. **`499` with 0 bytes on an upload = the browser aborted, not the server.** Often the browser could not read the file (e.g. a file from a phone opened on a PC) and reports it as a network error ("Failed to fetch"). Fix on the client: snapshot the file when picked, show a specific message, allow retry without re-picking.

4. **A burst of 401 followed by the same paths with 200 = expired-token storm.** Every app open sends dozens of requests with a dead token, refreshes, and resends. Fix with a refresh before the burst (see `react-query-patterns` in hg-nextjs).

5. **502s that line up with deploy times = the deploy stops before it starts.** Count 502s per deploy window; see `zero-downtime-nginx`.

6. **Check response sizes.** A 37 MB response served as 11 MB is a download cut off mid-way on mobile data; the fix is a smaller file (see `pdf-generation` in hg-nextjs), not a retry.

7. **Webhooks: check delivery by user agent in the access log, and the provider's side through its API.** The provider's user agent (e.g. `Stripe/1.0`) on the webhook path with 200 means delivery works; no hits at all usually means no endpoint is configured. Confirm with read-only API calls: the endpoint exists, is enabled, listens to the events your handler expects, and the provider reports no failed deliveries. Then reconcile a sample (active subscriptions in the provider vs the database).

8. **Read rotated and compressed logs with a root shell so the glob expands.** The log directory is often root-only; `sudo zgrep ... /var/log/nginx/access.log*` expands the glob as the unprivileged user and silently finds nothing. Use `sudo sh -c "zcat -f /var/log/nginx/access.log* | grep <pattern>"`.

9. **Testing a page with curl: decode the HTML first.** URLs in raw HTML carry `&amp;`; requesting them undecoded gives a false 404.

10. **Read-only, and with permission.** Production logs contain personal data. Ask before reading, extract only what the diagnosis needs, and never paste IPs or user agents of real users into tickets, commits or docs.

## Checks before calling it done

- [ ] The user's requests were identified (by their record ids), not guessed.
- [ ] Status codes, sizes and user agent explain the symptom end to end.
- [ ] Fix verified by the same log signal disappearing.
