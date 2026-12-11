---
name: postgres-patterns
description: Postgres schema patterns for multi-tenant Prisma apps - generated columns for normalized search instead of app-maintained copies, money as Decimal(18,2), DATE columns for calendar dates, measuring duplicates in production before adding a unique constraint, accent-insensitive search, soft delete that still holds names, tenant id in every query, and late foreign keys without backfill. Use when adding a searchable normalized field (plates, phone numbers, codes), a money or percentage column, a date column, a @@unique constraint, a text search, a soft delete, or a nullable foreign key to existing data.
---

# Postgres patterns

Schema decisions are the hardest to undo: they meet years of real data that tests never saw. Each pattern below came from a production table where the obvious approach failed: a normalized copy that one code path forgot to write, a money column that overflowed in a high-denomination currency, a unique constraint that could not be applied.

## Rules

1. **Normalized search keys are generated columns, not fields the app writes.** If "ABC-123", "abc123" and "ABC 123" must match, a column maintained by code has to be remembered in every write path, seed and script (seeds often instantiate their own client, so even a client extension misses them). One forgotten path hides a record from search, and "no results" is indistinguishable from "does not exist": nobody reports it. Use `GENERATED ALWAYS AS (upper(regexp_replace(col, '[^A-Za-z0-9]', '', 'g'))) STORED`, index it, declare `@@index` in the schema, and never pass it in `data:` (Postgres rejects writes). Normalize the search term with the one shared function that mirrors the expression. See `prisma-migrations` for the `DROP DEFAULT` residue this causes.

2. **Money is `Decimal(18, 2)`.** `Decimal(10, 2)` caps below 10^8 and overflows (`22003`) in high-denomination currencies. Percentages `Decimal(5, 2)`, exchange rates `Decimal(18, 6)`. Never `Float`. Format money through one shared formatter, never `toFixed` or ad-hoc `toLocaleString`.

3. **Calendar dates are `DATE` (`@db.Date`); instants are `timestamptz`/`DateTime`.** See `dates-and-timezones` in hg-nextjs: never compare a `DATE` column against local-midnight instants.

4. **Measure duplicates in production before adding a unique constraint.** The migration fails against existing duplicates, and the duplicates often encode real usage (users creating "a new item" because it was the only way to set a new price). Run:

   ```sql
   SELECT "tenantId", lower(name), count(*) FROM "Item"
   GROUP BY 1, 2 HAVING count(*) > 1 ORDER BY 3 DESC;
   ```
   and check how many duplicates are referenced by other rows. If you cannot merge them, enforce uniqueness in the app for new writes, and make the block offer the way out (e.g. "add this as a variant of X"), not just "no".

5. **Normalize names the same way everywhere you compare them.** Decide explicitly: lowercase, strip accents, collapse spaces; and whether punctuation matters. Put it in one function shared by the app guard, the mobile client and any SQL.

6. **`ILIKE`/`contains` with `mode: 'insensitive'` is not accent-insensitive.** Real data has both spellings of accented words. Use the `unaccent` extension (wrapped in an immutable function for indexes) or filter a complete list on the client.

7. **Soft-deleted rows still hold their unique names.** Users get "already exists" for something they cannot see. Ship a "show archived" filter and a restore action together with soft delete; make restore its own endpoint so it does not overwrite related rows.

8. **Every tenant-owned query filters by the tenant id.** `findUnique({ where: { id } })` on a tenant resource is a cross-tenant leak unless the tenant id is checked right after. Prefer `findFirst({ where: { id, tenantId } })`.

9. **Global rows (`tenantId: null`) need an explicit `OR` in every reader.** If one reader includes them and another does not, the second shows empty lists. When adding a global category, check all its readers.

10. **A foreign key added later has no history.** Old rows reach the related record only through the previous path. Read through a fallback chain (`row.parent ?? row.order.parent`) in one helper, or backfill in the migration.

11. **Explicit `onDelete` on every relation.** Decide RESTRICT vs CASCADE vs SET NULL per relation and write it down; defaults differ between required and optional relations.

12. **Calibrate integrity detectors against production data, not fixtures.** Tests start with an empty tenant; production has years of rows from before the feature existed. A detector that flags 97 legacy rows teaches users to ignore it: give it a floor (e.g. the date the tenant started using the feature).

## Checks before calling it done

- [ ] New searchable normalized fields are generated columns with an index declared in the schema.
- [ ] New money columns are `Decimal(18, 2)`.
- [ ] Any new unique constraint was preceded by a duplicate count on production data.
- [ ] Tenant id present in every new query's `where`.
