---
name: multi-client-parity
description: Several clients (web, mobile, desktop, integrations) against one API - parity as part of done, comparing by endpoints and payload fields rather than file names, same role rules on every client, old app versions in the wild, backward-compatible API changes, shared catalogs and builder parity. Use when adding or changing a feature, endpoint, response field, calculation, label or role check in a product with more than one client, when reviewing whether mobile matches web, or when changing an API that a released app consumes.
---

# Multi-client parity

When web and mobile (or any two clients) share one backend, a feature that lands in one client leaves users of the other with different numbers or no feature at all, and it is discovered when a customer reports it. Parity gaps also hide in duplicated calculations, field-by-field builders, and old app binaries that stay installed for weeks.

## Rules

1. **Parity is part of done, not a follow-up.** For each surface you touched in one client, find its equivalent in the others and update it, or state the gap explicitly in the final report. A tax fix in web left two mobile screens showing inflated profit because they read the old endpoint.

2. **Compare capabilities by endpoints and payload fields, never by file or screen names.** Two "missing in mobile" findings were false: the capability lived under another screen name, and a "missing field" was a page subtitle, not a column. List the endpoints each client consumes and the fields it reads; diff those.

3. **Shared types and client-side math drift.** A new server field does not reach the other client's types by itself. Client-side fallbacks (`income - expenses` computed locally) lie as soon as the server formula changes; prefer server-computed figures.

4. **Role rules are identical on every client and enforced on the server.** The UI hides dead affordances on both clients; the server rejects the call. Old app versions gate UI on the role values they knew, so a new role on an old build sees tabs the server must refuse. Raise the minimum supported version when it matters.

5. **Keep role lists in sync with a test.** When one client uses route predicates and the API uses per-endpoint role arrays, a test fails the build if the two disagree. A comment saying "keep in sync" is not a mechanism.

6. **API changes stay backward compatible.** New parameters are optional and checked first, so an old binary that only knows the old shape keeps working. Reject a half-specified request (one end of a range) instead of guessing the other half.

7. **Shared catalogs travel by name.** Clients send a named view or bucket; the server resolves what it means. Clients mirror only presentation (labels), with a shared hash or snapshot test in both repos so a label changed in one fails the other.

8. **Builders that copy field by field need a parity test.** When the server assembles an object for one client (a document, a summary) field by field, test that everything the consumer reads is something the builder copies. Missing fields there switch sections off silently.

9. **Same document, any entry point.** An export generated from web and from mobile for the same record must be identical; route both through one builder.

10. **Document intentional deviations.** Not every difference is a bug. Record deliberate ones in the project's knowledge so the next audit does not "fix" them.

## Checks before calling it done
- [ ] Each touched surface has its counterpart updated in every client, or the gap is in the report.
- [ ] Parity was judged by endpoints and fields, not file names.
- [ ] Role checks match across clients and are enforced server-side, with a sync test.
- [ ] The API change works for the oldest supported app version.
- [ ] Mirrored catalogs and builders have parity tests.
