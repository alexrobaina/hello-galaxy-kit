# hg-prisma

Prisma + Postgres: schema changes only through migrations, drift diagnosed without resets, and schema patterns that survive real data.

## Skills

| Skill | What it covers |
|---|---|
| `prisma-migrations` | Never `db push`, read the whole `migration.sql`, strip DDL on tables the feature does not own, explicit `onDelete`, generated-column residue, no `prisma format`, comment traps, applying and verifying migrations in production. |
| `prisma-drift-and-diagnosis` | `migrate dev` asking for a reset, dead rolled-back rows, checksum comparison, throwaway shadow database, column drift `migrate status` misses, stale clients, transactions over a tunnel. |
| `postgres-patterns` | Generated columns for normalized search, `Decimal(18, 2)` money, `DATE` columns, measuring duplicates before a unique constraint, accent-insensitive search, soft delete, tenant id in every query. |

## Hooks

| Hook | Event | What it does |
|---|---|---|
| `prisma-guard.mjs` | `PreToolUse` (Bash) | Denies `prisma db push` and package scripts named `*db:push*`, pointing to `prisma migrate dev`; asks before `prisma migrate reset` (a localhost port can be a tunnel to a shared database). |
| `migrate-status.mjs` | `SessionStart` | Warns when a local development database is missing migrations from the repo. Runs `prisma migrate status` only against localhost and the ports in `.claude/hg-kit.json` (`{"prisma": {"localDbPorts": [5432]}}`); never prints the URL; silent on any error. |

## Install

```
/plugin install hg-prisma@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-prisma --marketplace <owner>/hello-galaxy-kit`.
