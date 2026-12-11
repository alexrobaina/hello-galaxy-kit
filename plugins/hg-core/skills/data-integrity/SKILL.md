---
name: data-integrity
description: Keeping data honest - no silent fallbacks, unknown is null not 0, NaN, rejecting unreadable input where it is loaded, one decision in one place, stored snapshots that no longer match today's type, idempotent retries and offline queues, deletes without trace, atomic check-and-update, stable sort order. Use when parsing user or external input, writing defaults, catch blocks or "?? 0", reading stored JSON, building retries or offline sync, duplicating a business rule across files or clients, counting or listing records, or deleting records.
---

# Data integrity

The worst data bugs do not crash. They replace something unknown with something that looks measured: a default instead of an error, a 0 instead of "not recorded", a NaN in a report cell, a record silently dropped by a retry queue. Users copy those numbers into decisions and nobody can trace them later. Prefer a loud failure at the edge to a quiet lie downstream.

## Rules

1. **No silent fallback.** A value you cannot read is rejected where it is loaded, with an error that names it. Do not swap it for a default further down. Examples: an unrecognized configuration code silently replaced by the "main" one; a sign-up callback that swallowed its error, so login "worked" and the user had no account data. *Detect:* `catch {}` or `catch { return default }`, `?? defaultId`, `|| 0` on figures, `2>/dev/null` on commands whose result you then use. In UI, read the query's error state: `(data || [])` turns "forbidden" into "no options".

2. **Unknown is `null`, never `0`.** A 0 reads as a measurement. An empty table under a heading says "nothing happened" when the truth is "not recorded". When data is missing, say so: omit the row and declare it, or print an explicit "not recorded" text.

3. **NaN is worse than a crash.** `-undefined` and `Number("")` produce NaN, which renders as a plausible cell in a spreadsheet or PDF. Coerce figures to finite numbers at the boundary, or reject. Also watch `undefined` interpolated into copy ("Amount (undefined)").

4. **Reject at load, with one parser.** Free-text numbers and dates are parsed by one shared function, not ad-hoc `parseFloat` in N places. Locale formats break naive parsing (`"1.500,00"` becomes `1.5`). An unparseable value must not return `undefined` when `undefined` means "field not sent": the write skips the column and the UI still shows success. Money never goes in a numeric browser input that returns `""` for text the user can see.

5. **One decision, one place.** A rule copied into several files or clients drifts (five copies of one editor ended with three labels for the same number). Put the decision in one module; other clients mirror it with a parity test or a shared hash. A decision saved on only one code path is a bug: list every entry path (sign-up and sign-in, web and mobile, live and replay) and make each one go through it. Before building a new computation or detector, search whether it already exists unused.

6. **A number that links to a list comes from the list's definition.** A dashboard card and the list it opens must share one named constant or query, never two parallel ones. Keep status sets as named constants and add an invariant test that no status is orphaned from every bucket.

7. **Stored snapshots do not match today's type.** JSON frozen months ago lacks fields today's type declares required, and a type cast hides it. Normalize on read with one function that fills containers, coerces figures to finite numbers, and **declares what was missing**. Consumers check that list and print "not recorded" or omit the figure. Filling without declaring swaps a visible crash for an invisible false statement.

8. **Retries and offline queues are idempotent.** A lost response is not a failed request: the server may have committed. Generate a client request id before the first send, store it with the queued payload, and make it unique per tenant. Check it before business guards, so a later state change cannot turn a success into an error. Separate temporary errors (network, a precondition that may clear) from permanent ones. Never drop a queued item silently: keep it with its amount and reason, and let a person retry or discard.

9. **Deletes leave a trace.** Deleting money or business records writes who, when, what and the full row to an audit table (or soft-deletes, if every reader can be trusted to filter). Counters that enforce quotas count creations, not live rows.

10. **Check and update in one statement.** Read-compare-write loses updates under concurrency. Use a conditional update (`UPDATE ... SET stock = stock - n WHERE stock >= n`) and check the affected row count.

11. **Every sort ends in a unique key.** Two rows with the same timestamp come back in arbitrary order, so pagination duplicates one row and never shows another.

## Checks before calling it done
- [ ] No new catch, default or `?? 0` turns an unreadable value into a plausible one.
- [ ] Missing data is shown as missing, not as 0 or an empty list.
- [ ] Rendered output with real data has no NaN, `undefined` or raw keys.
- [ ] The rule lives in one module; every entry path and client goes through it.
- [ ] Retried or queued writes carry an idempotency key, and nothing is discarded silently.
- [ ] Sorts used for pagination are deterministic.
