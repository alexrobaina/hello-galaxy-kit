---
name: prod-db-tunnel
description: Reaching a private production database (RDS) through an SSH tunnel safely from an agent's shell - open, query and close in one invocation, an SSH control socket instead of pkill, psql URL quirks, interactive transaction timeouts, running app code against production, backups before writes, and read-only by default. Use when you need to query, inspect, back up or fix data in a production or staging database that is only reachable from inside the VPC, or when a tunnel dies mid-query.
---

# Production database through an SSH tunnel

A private database is reachable only through a host inside the VPC. Agent shells do not keep background processes between tool calls, a careless `pkill -f` kills the caller itself, and Prisma's default transaction timeout is shorter than a few round trips over a tunnel. Each of these turns a read into a confusing half-failure. And every write here is a write to production.

## Rules

1. **Read-only by default; writes need an explicit OK and a backup first.** Back up the affected tables (or the whole database) before any write, and say where the backup is.

2. **Open the tunnel, run the work and close it in a single shell invocation.** A tunnel started with `ssh -f` in one tool call is gone in the next.

3. **Use an SSH control socket; never `pkill -f "<port>:..."`.** The pattern matches your own shell's command line and kills the caller mid-query (`P1017 Server has closed the connection`, or an exit code with no output).

   ```bash
   SOCK="$(mktemp -u)"
   ssh -M -S "$SOCK" -f -N -L 5499:<db-endpoint>:5432 <bastion-host>
   trap 'ssh -S "$SOCK" -O exit <bastion-host> 2>/dev/null' EXIT
   psql "postgresql://<user>@127.0.0.1:5499/<db>" -c "SELECT 1"
   ```

4. **Strip ORM-only parameters before using the URL with `psql`.** `?schema=public` is rejected as an invalid connection option. Pass SQL with `-c`; heredocs piped through `ssh` lines are fragile.

5. **Raise interactive transaction timeouts for scripts over the tunnel.** `prisma.$transaction(fn, { timeout: 180_000, maxWait: 60_000 })`. The 5 s default aborts and rolls back for the wrong reason.

6. **To run app code (calculation engines, not just SELECTs), use a throwaway script with the app's dependencies.** Point it at the tunnel URL via an env var (`new PrismaClient({ datasources: { db: { url: process.env.TUNNEL_DATABASE_URL } } })`) and resolve modules from the app's `node_modules` (`NODE_PATH`). Keep the script out of the repo.

7. **When the tunnel keeps dropping, work from the host.** Run `pg_dump` in a disposable container on the host (`docker run --rm -v <dir>:/out postgres:<major>-alpine pg_dump -Fc -d "$URL" -f /out/db.dump`) and copy the file back, or run scripts inside the migrator image (see `docker-deploy-truth`).

8. **Know where the credentials live and never print them.** Read them from the deploy env file or the secrets manager into the environment of the one command; do not echo URLs with passwords into logs or chat.

9. **Never touch production with destructive Prisma commands.** No `migrate reset`, no `db push`, no `migrate dev` against a production URL. Only `migrate deploy`, and only through the deploy path.

## Checks before calling it done

- [ ] The tunnel was closed through the control socket; no stray `ssh` processes remain.
- [ ] Writes (if any) had an explicit OK and a backup whose location you reported.
- [ ] Results quoted with the exact query that produced them.
