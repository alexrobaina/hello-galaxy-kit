---
name: idempotent-money-writes
description: Money writes that survive bad networks — idempotency keys born before the first send, offline queues that distinguish "never arrived" from "no answer", temporary vs definitive errors, never dropping a queued money write silently, and never auto-retrying a call that may already have been authorized by an external system (payments, fiscal documents). Use when adding offline support, retry logic, mutation queues, `retry:` options, network-error handling, sync on reconnect, or calls to payment or tax-authority APIs.
---

# Idempotent money writes

On a phone with patchy signal, "the request failed" has two meanings: it never reached the server, or the server committed it and the answer was lost. Treating both as "retry" duplicates expenses and payments; treating both as "give up" loses them. And a queue that drops a write after a few retries destroys money with nothing but a generic toast.

## Rules

1. **Every money create carries a client request id generated before the first send.** Unique per tenant in the database. The id travels inside the queued payload so a replay sends the same id. The server checks it **before** any other guard: if the first attempt already saved, a later state change (say, the register was closed) must not turn that success into an error.
2. **A network error is not proof that nothing was written.** Queueing on `isNetworkError` includes lost responses of committed requests. Without an idempotency key, reconnecting duplicates the record.
3. **Classify errors as temporary or definitive.** Temporary (no network, register closed, server busy) waits without spending retries. Definitive (validation, permission) is kept visibly with its amount and the reason in the user's language, with "Retry" and "Discard". Only a person removes a money write from the queue.
4. **The replay path needs the same rescue as the live path.** If the live form recovers from "register closed" by opening the register inline and re-sending, the offline replay must not destroy the write on the same error.
5. **Logging out with pending writes warns with the count.** Clearing the queue for account isolation is fine; doing it silently is not.
6. **Never auto-retry a call that an external authority may already have accepted.** For payment captures and fiscal document authorizations, a timeout after acceptance turns a retry into a second charge or a second legal document. Disable automatic retries on those mutations; reserve the document number before calling, store the outcome after, and expose an "unknown" state that a reconciliation job resolves by querying the provider. See the `fiscal-per-country` skill in hg-latam.
7. **A provider's "duplicate" answer is a reconciliation step, not a failure.** If the provider replies "already exists" with the original result, compare it (e.g. the total) with what you sent: same document → it is yours, store it; different → the number is taken, surface it.
8. **Check preconditions before writing anything in multi-step creates.** Open register, stock, required data: validate first, then write in one transaction; a late failure otherwise leaves orphan drafts.

## Checks before calling it done
- [ ] Money create endpoints accept and enforce a client request id, checked first.
- [ ] A test sends the same request twice (second after closing the register) and gets one record and a success.
- [ ] The offline queue never removes a money write without a user action.
- [ ] External authorization calls have automatic retry disabled and an "unknown" state.
