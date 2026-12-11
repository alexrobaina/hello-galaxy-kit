---
name: prisma-drift-and-diagnosis
description: Diagnosing Prisma drift and confusing Prisma errors without losing data - migrate dev offering a reset, "migration was modified after it was applied", rolled-back rows in _prisma_migrations, checksum comparison, generating a migration with a throwaway shadow database, migrate status missing column drift, stale clients in running servers, and long transactions over a tunnel. Use when prisma migrate dev asks to reset the database, reports drift or a modified migration, when migrate status says up to date but columns differ, when Prisma errors mention unknown arguments or missing relations after a schema change, or when interactive transactions time out against a remote database.
---

# Prisma drift and diagnosis

When Prisma detects a mismatch it offers one exit: `prisma migrate reset`, which drops the database. The message presents it as the only option, and it is usually wrong. Most "drift" is a stale bookkeeping row, an edited file, or a `db push` from an old checkout, and each can be fixed without losing a row.

## Rules

1. **Never accept a reset without a backup and a diagnosis.** Back up first (`pg_dump` of the whole database, plus `pg_dump -t _prisma_migrations --data-only --column-inserts`). Then find which of the cases below you are in.

2. **"Modified after it was applied" is often a dead rolled-back row.** A failed attempt leaves a row with `applied_steps_count = 0`, `rolled_back_at` set and the OLD checksum, next to the successful row whose checksum matches the file. Prisma compares against the stale row. Diagnose:

   ```sql
   SELECT migration_name, applied_steps_count, rolled_back_at, left(checksum, 16)
   FROM _prisma_migrations WHERE migration_name IN ('<name>');
   ```
   and compare with `shasum -a 256 prisma/migrations/<name>/migration.sql`. If the successful row matches the file, there is no drift: after the backup, delete only rows with `rolled_back_at IS NOT NULL AND applied_steps_count = 0`, then run `prisma migrate deploy` (not `migrate dev`). Verify row counts of app tables are unchanged.

3. **If the file really changed after applying, decide by content, not by hash.** Check that the database already has exactly what the file describes and that the file does nothing more. If so, update the stored checksum to the file's real hash. If not, restore the original file from git and fix forward.

4. **`migrate status` does not detect column drift.** It only checks that each migration is recorded; it never compares columns. Columns re-created by a `db push` from an old checkout are invisible to it. Only `migrate dev` (or `migrate diff` against the live database) sees them. If they are empty, drop them; if not, stop and ask.

5. **Generate a migration without touching your database using a throwaway shadow database.**

   ```bash
   createdb <app>_shadow_tmp   # or CREATE DATABASE via psql
   npx prisma migrate diff --from-migrations prisma/migrations \
     --to-schema-datamodel prisma/schema.prisma \
     --shadow-database-url "<same URL as .env, database <app>_shadow_tmp>" --script \
     > prisma/migrations/<timestamp>_<name>/migration.sql
   ```
   Then read the whole file (see `prisma-migrations`) and drop the shadow database. A request for an empty test migration that comes out empty is the proof that history and database agree.

6. **Leave harmless history alone.** Rows in `_prisma_migrations` with no folder (absorbed by a baseline) do not bother Prisma. Deleting history rows is risk without benefit.

7. **Errors that mention fields you did not touch usually mean a stale client, not a bad query.** `Unknown argument '<newField>'`, `P2022`, or "Argument `<relation>` is missing" right after a schema change: the running server (dev server, worker, REPL) still holds the old generated client. Compare the process start time with the generated client's mtime and restart (see `nextjs-dev-gotchas` in hg-nextjs). Do not change correct code to satisfy an old client.

8. **Raise the interactive transaction timeout over a tunnel.** Each statement is a round trip; the 5 s default aborts mid-way and rolls back for the wrong reason (`P1017`, "Transaction already closed"). Use `prisma.$transaction(fn, { timeout: 180_000, maxWait: 60_000 })` for maintenance scripts against a remote database.

9. **Before reporting data loss, find the guard on the write path.** Reading one fallback branch in isolation suggests holes that the write path already blocks. Try to write the failing case as a test first; if you cannot reach it through the real entry points, it is not a bug.

## Checks before calling it done

- [ ] Backup taken before any write to `_prisma_migrations` or the schema.
- [ ] The diagnosis names the case (dead row, edited file, pushed columns, stale client) with evidence (checksums, query output).
- [ ] The fix used `migrate deploy` or hand-edited bookkeeping, never `reset`.
- [ ] App table row counts identical before and after.
