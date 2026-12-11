---
name: nextjs-dev-gotchas
description: Local Next.js development traps that waste hours without being code bugs - stale Prisma client in a running dev server, Turbopack hangs, wrong workspace root, dev lock per directory, 127.0.0.1 not hydrating, cookies shared across localhost ports, the dev overlay eating clicks, networkidle hangs, local builds reading production env. Use when running or restarting `next dev`, when a page 500s or 404s although the data and code look right, when "Unknown argument" or a missing-relation Prisma error appears after a schema change, when a click "does nothing" locally, when automating a browser against the dev server, or before concluding "the fix still doesn't work".
---

# Next.js dev gotchas

Most "it still fails" moments in local Next.js work are not in the source: the process is old, the build being served is old, the host blocks hydration, or the tooling picked the wrong root. Chasing them in the code burns hours and sometimes "fixes" correct code. Check the environment first.

## Rules

1. **After `prisma generate`, restart the dev server; never debug the code first.** The Prisma client is cached on `globalThis` to survive HMR, so a running server keeps the old client. Symptoms: `Unknown argument '<newField>'`, `P2022`, a 500 then a 404 on a page whose rows exist, or a Server Action failure that shows only its arguments full of `$undefined` (that is just how Flight encodes `undefined`). Detect: compare the server start time with the generated client mtime, e.g. `ps -o lstart -p $(lsof -ti:<port>)` vs `ls -l node_modules/.prisma/client/`. If the server started before the generation, restart it.

2. **A misleading "Argument `<relation>` is missing" after making a field nullable is the same stale client.** The old client still types the field as required, so `{ tenantId, parentId: null }` stops matching the unchecked input and Prisma falls back to the checked input, which demands `relation: { connect }`. Detect: the DB column (`information_schema.columns`) and the generated schema (`node_modules/.prisma/client/schema.prisma`) both already say nullable → it is the running process.

3. **If `next dev` hangs on the first compile at 0 % CPU, it is a Turbopack deadlock, not a slow build.** Seen with Turbopack on a non-LTS Node major. Fall back to `next dev --webpack` or the active LTS Node; do not wait it out.

4. **A stray `package.json` or lockfile in a parent folder changes the inferred workspace root.** Turbopack and Tailwind then resolve from the wrong folder: `Can't resolve 'tailwindcss'`. Detect: `ls ../package*.json ../*lock*`. Remove or rename the stray files, or pin the root (`turbopack.root` / `outputFileTracingRoot`). Scaffolding tools that run in the parent folder recreate them.

5. **You cannot run a second dev server from the same directory on another port.** Next locks `.next/dev/lock` per directory: `Unable to acquire lock`. Use a separate worktree with its own `node_modules`, or restart the existing one (after asking whoever started it).

6. **Open the dev server on `localhost` or a `*.localhost` subdomain, not `127.0.0.1`.** `allowedDevOrigins` blocks `/_next/hmr` from `127.0.0.1`, so the page renders but never hydrates and no click works. A subdomain such as `app.localhost:<port>` also gets its own cookie jar; plain `localhost` shares cookies across ports, so two local apps overwrite each other's session. Detect: the page looks right but buttons have no effect and the console shows blocked HMR.

7. **With Auth.js on a non-default port, set only `NEXTAUTH_URL`.** Setting `AUTH_URL` to a bare origin makes Auth.js take `/` as its base path and every `/api/auth/*` returns 404.

8. **In browser automation, hide the dev overlay before clicking inside modals.** The `<nextjs-portal>` overlay sits on top whenever there is a dev warning and swallows clicks ("the checkbox doesn't work"). Dev only: `document.querySelectorAll('nextjs-portal').forEach(e => e.style.display = 'none')`.

9. **Never wait for `networkidle0` against `next dev`.** The HMR connection never goes idle, so the wait hangs. Wait for `load` plus a short custom quiet-network window.

10. **Start background dev servers with `./node_modules/.bin/next`, not `npx next`.** If the `npx` wrapper dies it leaves an orphaned server holding the port and the lock.

11. **Before believing "the fix still doesn't work", prove which build the port serves.** A `next-server` left running for days may serve an old `.next/static`, and dev chunk names do not change between edits, so a device can keep cached CSS. Detect: process start time, the build id in the HTML, and a hard refresh or cache-busted URL on the device.

12. **Before killing a dev server, prove it is yours.** Other sessions and agents run the same command on the same port. Match the PID you started; never `pkill -f next`. Kill only what you started, and kill it when you finish.

13. **`next build` and `next start` load `.env.production`.** If that file points at a real database, a local build or smoke test connects to it. Export the dev `DATABASE_URL` (or the full dev env) explicitly before running them.

14. **`curl` cannot test screens that load data through React Query.** The query (often a Server Action) runs in the browser; curl gets the 200 shell and side effects that happen on open never fire. Use a real browser (Playwright/puppeteer) with a session cookie.

15. **Tailwind v4 scans raw text, including comments and tests.** Quoting a full class name in a comment ("we no longer use `opacity-0 group-hover:opacity-100`") emits that class into the bundle and makes it look used. Name the prefix and utility separately in prose.

16. **When a git hook fails with `npx: command not found`, fix the PATH; never `--no-verify`.** Hooks inherit the shell PATH, and a version-manager Node is often missing from it. The failure looks like a type error and is not. Export the Node bin dir in the hook environment.

17. **Source-scanning tests that time out under heavy machine load are flaky, not broken.** Re-run them alone when load drops. Skipping the hook to get past them lets through what CI may not check.

## Local login without email (magic-link auth)

For passwordless Auth.js setups, seed a verification token instead of sending mail. Auth.js stores `sha256(rawToken + AUTH_SECRET)`, not the raw token: generate a raw token, insert its hash with the user's email and a future expiry in the verification-token table, then open `/api/auth/callback/<provider>?token=<raw>&email=<urlencoded>&callbackUrl=/` once. With `curl -c jar` this yields a session cookie you can hand to a headless browser. Never do this against production.

## Checks before calling it done

- [ ] After any schema change, the dev server was restarted (or confirmed to have started after `prisma generate`).
- [ ] The behavior was verified in a real browser on `localhost`/`*.localhost`, not with curl and not on `127.0.0.1`.
- [ ] You confirmed which process and build served the result.
- [ ] Every server or port you started is stopped; nothing you did not start was killed.
