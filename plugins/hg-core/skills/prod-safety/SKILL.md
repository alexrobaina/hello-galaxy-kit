---
name: prod-safety
description: Production safety and security - never touching the production database without explicit OK, backups and additive migrations, secrets hygiene and gitleaks, leaked keys, server-side authorization with allowlists, roles that must be rejected, tenant isolation, validating client-supplied storage keys and URLs, trustworthy rate limiting. Use when a command could reach production, when writing or running migrations, handling keys, env files or credentials, adding an endpoint, server action, role or permission, adding file upload or download, or reviewing security.
---

# Production safety

Production holds real customers' data and real money; a wrong target, a destructive migration or a leaked key has no undo. On the security side, the recurring hole is enforcement in the wrong place: a hidden button with an open endpoint, a denylist that hands a new role everything, a storage key from the client that points at another tenant's files.

## Rules

1. **Nothing against production without explicit OK for that action.** Queries, scripts, seeds, migrations, tunnels, even read-only: ask in chat, naming the exact command and its target, and wait. An OK covers that action, not the session.

2. **Know the target before every database command.** Print or inspect where the database URL points before running ORM, `psql` or migration commands. Subagents get local or test databases only, stated in their brief.

3. **Back up before migrating production; keep migrations additive.** Take a backup before any deploy that applies migrations. Read the whole generated migration SQL; drops, renames and type changes need a plan and the user's OK. Never use schema-sync commands that bypass migrations on a shared database.

4. **Secrets never enter code, commits, chat or logs.**
   - Run gitleaks in pre-commit. A global hooks path is a good default, but repos with their own hooks path (husky and similar) bypass it; adding gitleaks there needs the user's OK.
   - `.env*` files are gitignored (keep a committed `.env.example` without values).
   - A key that was ever pushed is leaked, even after deletion: revoke or rotate first, then clean history. Enable secret scanning and push protection where the host offers it.
   - Restrict API keys by API and by referrer or app, and set quotas and billing alerts so a leak is capped.

5. **Authorization is enforced on the server, with allowlists.** Hiding a button is UX, not security: the endpoint is still there. Every endpoint and server action declares the roles it accepts explicitly. Predicates name who is allowed (`role in [A, B]`), never who is denied (`role !== X`): with a denylist, a newly added role gets everything by default. *Detect:* `!==` / `not in` role checks, endpoints with no role list, actions that rely only on route middleware.

6. **Test the role that must be rejected.** For each protected path, a test runs it as a role without access and expects a rejection. When auditing, ask "does this handler mention any role at all?", because named role-group constants make a literal-string grep produce false alarms and miss real gaps.

7. **Watch read/write asymmetry.** If a role may write a record that references something it cannot read (save a line item but not list the catalog to pick it), one of the two gates is wrong. Split a narrow read predicate rather than widening the module gate. Sensitive fields (cost, margins, other people's pay) are removed server-side for roles that must not see them, not hidden in the UI.

8. **Every query is scoped to the tenant.** Tenant id comes from the session, never from the request body. Lists, counts, exports and background jobs all filter by it.

9. **Validate client-supplied storage keys and URLs.** Any file key or URL that arrives from the client is checked to belong to the caller's tenant prefix before you sign, read or delete it. Without that, any account (a free trial is enough) can read or delete other tenants' files. Test fixtures use keys with the tenant prefix, not arbitrary URLs.

10. **Rate limits use identities the client cannot forge.** Do not trust client-sent forwarding headers for the client IP unless your proxy overwrites them. Per-account limits on login codes must actually count attempts, or short codes can be brute-forced.

11. **Tooling can delete your safety net.** Some audit-fix modes that omit dev dependencies remove them from the install (the test runner disappears). Reinstall and rerun tests afterwards.

## Checks before calling it done
- [ ] No production command ran without an explicit OK for that action; targets were verified.
- [ ] Migrations read in full, additive, backup planned before applying in production.
- [ ] No secret in the diff; gitleaks ran.
- [ ] Every new or changed endpoint has an explicit allowlist and a test with a rejected role.
- [ ] Queries are tenant-scoped; client-supplied storage keys are prefix-checked.
- [ ] Sensitive fields are stripped server-side for roles that must not see them.
