---
name: prisma-migrations
description: Writing and shipping Prisma migrations safely - never db push, read the whole migration.sql, strip DDL on tables the feature does not own, explicit onDelete on optional relations, generated-column residue, no prisma format, comment traps in schema.prisma, applying migrations in production and verifying against the database instead of the deploy log. Use when editing prisma/schema.prisma, running prisma migrate dev / migrate diff / --create-only, reviewing a migration.sql, deploying migrations, or when tempted to run prisma db push or prisma format.
---

# Prisma migrations

Auto-generated migrations carry more than the change you asked for. Prisma compares the whole schema against the database, so any pre-existing difference rides along in your migration under an unrelated name: a foreign key flipped from RESTRICT to SET NULL, an index dropped, a generated column turned into a plain one. It compiles, the app works, and data rots silently. The rules below exist because each of these reached production.

## Rules

1. **Never `prisma db push`.** It syncs the database to the schema without recording a migration, so history never learns about the change. The damage shows weeks later, when `migrate dev` offers to reset the whole database as the only way out, and `migrate status` does not even notice. Every schema change is a migration. Add `Bash(npx prisma db push*)` and the npm script alias to `permissions.deny`; this plugin also ships a hook that blocks it.

2. **Read the entire `migration.sql` before applying it.** Generate with `prisma migrate dev --create-only`, then read every statement. Detect: any `DROP CONSTRAINT`, `DROP INDEX`, `ALTER COLUMN ... DROP DEFAULT` or `ALTER TABLE` on a table the feature does not touch. Remove it by hand and fix its cause in the schema (rules 3–5).

3. **Declare `onDelete` explicitly on every optional relation.** Prisma defaults optional relations to `SetNull`. If the database has `RESTRICT` (from a baseline or hand-written SQL), every generated migration tries to rewrite the constraint; one that slips through means deleting a parent silently orphans its children instead of being refused. Fix it in the schema (`onDelete: Restrict`), not only in a migration, or the next generated one undoes it. Restoring migrations for this are hand-written.

4. **Declare indexes that exist in the database.** An index created in raw SQL but missing from the schema is "extra" to Prisma, and the next migration drops it. Add `@@index([...])`: it emits no DDL when the index already exists and stops the drop.

5. **Generated columns produce a `DROP DEFAULT` in every new migration: delete it every time.** Prisma cannot model `GENERATED ALWAYS AS (...) STORED`; it reads the expression as a stray default. Applying the statement removes the generation and the column stops updating. Leave a schema comment saying so. Check what residue remains with `prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script`: it should list only the known statement.

6. **Do not run `prisma format`.** It realigns models you did not touch and restructures doc comments (inserting stray `/**`, collapsing paragraphs), degrading the documentation in someone else's model. Edit by hand and check with `prisma validate`, which rewrites nothing. If it already ran: restore the previous schema, reapply only your change, confirm the diff has zero deletions you did not intend.

7. **Never write the block-comment terminator (star-slash) inside a `///` doc comment.** Prisma copies the text into a `/** */` block in the generated client and `index.d.ts` stops compiling, with errors in files that never mention the schema.

8. **Never edit a migration after it has been applied anywhere.** Prisma stores a sha256 of each file; an edited file is "modified after applied" and blocks `migrate dev`. Fix forward with a new migration.

9. **Production applies migrations with `prisma migrate deploy` only.** It is forward-only and cannot reset. Run it from an image that has the full Prisma CLI dependencies (a slim runtime image fails with missing modules), and make sure the image contains the migrations of the commit being deployed (see `docker-deploy-truth` in hg-aws).

10. **If a migration must be applied by hand, let Prisma record it.** Mount the migrations folder into a migrator container and run `migrate deploy`; a hand-written `INSERT INTO _prisma_migrations` gets the checksum wrong and breaks the next deploy.

11. **Verify against the database, not the deploy log.** "Deploy completed" and "No pending migrations to apply" are both compatible with a migration that never ran (an old migrator image honestly had none pending). Check that the new column/index exists, `SELECT count(*) FROM _prisma_migrations WHERE finished_at IS NULL` = 0, and that every folder name in the repo appears in `_prisma_migrations`. Compare lists, not counts: a `grep -c '^20'` silently skips a baseline folder.

12. **Irreversible migrations need a backup and a data pre-check.** Type narrowing, `timestamp` → `DATE`, dropping columns: run a query on production data that proves the conversion preserves what users saw (see `dates-and-timezones`), back up, then migrate.

13. **Prefer additive migrations; deploy code that tolerates both schemas.** Add nullable columns or columns with defaults, backfill, then tighten. A mobile client or an open browser tab may run old code against the new schema.

## Checks before calling it done

- [ ] The full `migration.sql` was read; nothing touches tables outside the feature.
- [ ] `prisma validate` passes; `prisma format` was not run.
- [ ] A throwaway `migrate diff` after the change shows only known residue.
- [ ] After deploy: columns/indexes verified in the database, zero unfinished rows in `_prisma_migrations`.
