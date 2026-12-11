---
name: docker-deploy-truth
description: Docker deploys to a single AWS host (EC2 + ECR + RDS) that tell the truth - build in CI and pull on the host, wait for the right image tag, refuse to deploy an image that is not HEAD, verify host/image/container, a health gate with automatic rollback, never docker prune -a, explicit build targets, a separate migrator image, flock against concurrent deploys, deploy-script drift, disk filling with images and build cache, env vars only added if missing, timers instead of cron, and infra drift. Use when writing or running a deploy script, a Dockerfile with several stages, a CI workflow that builds images, when a deploy says "completed successfully", when production seems to run old code, when the disk fills, or when cleaning Docker images on a server.
---

# Docker deploys that tell the truth

"Deploy completed successfully!" is a line a script prints, not a fact. It printed while production ran yesterday's image, while migrations were skipped, while the container restarted in a loop, and while the site was down. Every rule here closes one of those lies. The deploy must prove what is running, and it must be able to undo itself.

Exact commands: `references/verify-commands.md`.

## Rules

### Build and publish

1. **Build in CI, pull on the host.** Building on the production host means renting a build machine around the clock and a deploy that takes minutes. CI builds and pushes to the registry with short-lived credentials (OIDC role, no long-lived keys); the host only pulls with its instance role. The host then needs no toolchain and can be sized for the app.

2. **Declare `target` explicitly for every image built from a multi-stage Dockerfile.** Without it Docker builds the last stage. Adding a `migrator` stage below the runtime stage silently turned `:latest` into the migrator: the container migrated, exited, and `--restart unless-stopped` looped it, giving a 502 outage. Detect: `docker inspect --format '{{json .Config.Cmd}}' <image>` must show the server command.

3. **Migrations run from a separate migrator image built from the builder stage.** The slim runtime image lacks the transitive dependencies of the migration CLI (`Cannot find module ...`). The migrator is pulled only during deploys and never serves traffic.

4. **Label every image with its commit** (`org.opencontainers.image.revision`) and tag it with the full SHA. Registry tags use the full 40-character SHA, not the short one.

### Deploy

5. **Wait for the last image CI publishes, not the first.** If CI pushes the app image and then the migrator in sequence, the app tag appearing does not mean CI finished; deploying then pairs new code with an old migrator that honestly reports "No pending migrations". The signal is the migrator tag for that SHA. If a commit "has no migrations", wait anyway: that check fails exactly when someone adds one without saying so.

6. **The deploy script refuses an image whose revision label is not the host's HEAD.** Otherwise a deploy run before CI finishes redeploys the previous image, passes the health gate (the old image is healthy) and congratulates you. Allow an explicit override only for deliberate rollbacks.

7. **Do not trust a pull whose output you discarded.** `docker pull -q ... >/dev/null 2>&1` that fails (no registry login, full disk) leaves the cached old image, and you conclude CI never published. Log in first and keep stderr. If the instance role cannot list images, use `docker manifest inspect <repo>:<tag>` (no layers downloaded).

8. **Tag the running image as `:previous` before replacing it, then health-gate.** Poll the health endpoint for a bounded time; if it never answers, restart `:previous` and exit non-zero. The rollback covers the container, **not the database**: migrations must be backward compatible (additive) for a rollback to be safe.

9. **Serialize deploys with `flock`.** Two deploys a minute apart raced on the container name; the loser died before the health gate and printed a red error over a deploy that had worked: the worst possible signal for deciding whether to roll back. Wait on the lock (same-commit deploys are idempotent).

10. **Check container existence with `docker container inspect`, not `docker inspect`.** The latter also matches an image with the same name, so "is the name free?" is never true and the script times out.

11. **Secrets: fail closed.** Fetch the env file from the secrets manager into a temp file, validate it (expected key count, required keys), and only then replace the old file; on any error keep the old one. Scripts that "add a var only if missing" never update an existing value: change those with an explicit edit.

### Verify

12. **Verify three things after every deploy: host HEAD, the pulled image's revision label, and the revision label of the image the running container uses.** The third is the one nobody checks: the host and `:latest` can be current while the container still runs the previous image. Then from outside: a route that is new in this release must return 401/403 (exists, requires a session), not 404.

13. **Verify migrations against the database**, not the deploy output (see `prisma-migrations` in hg-prisma).

### The host

14. **The deploy script on the host is a copy; check it is the repo's version.** `git pull` on the host updates the repo, not a script copied outside it, and a running bash script cannot safely replace itself. Compare checksums before every deploy that changes the script, migrations, env vars or timers; copy it explicitly.

15. **Never `docker image prune -a` or `docker system prune -a` on the deploy host.** They delete `:previous` and with it the rollback. Remove old migrator images by tag, keeping the one for the serving commit, and run `docker builder prune` if anything builds there. `docker image prune` without `-a` reclaims nothing when every image is tagged by SHA, and a full disk shows up as a failed pull that a silenced error blames on CI. Monitor `df -h /` and `docker system df`.

16. **Minimal host images may have no cron.** Schedule jobs with systemd timers installed by the deploy script, guarded by `command -v systemctl`, and verify with `systemctl list-timers`. A setup step gated on `command -v crontab` that exits early installs nothing and reports success.

17. **Keep CI honest about what it checks.** If CI only builds images, the pre-commit hook is the only test gate: say so in the project docs, run `next build` (or equivalent) before pushing to main, and never bypass the hook.

### Infrastructure as code

18. **Anything that exists only in the console will be removed by the next apply.** Import lifecycle rules, buckets and policies into the IaC; `plan` must say "No changes" before unrelated work. Database modifications that restart the instance (class changes) keep `apply_immediately = false` by default.

## Checks before calling it done

- [ ] CI finished for this SHA (last-published tag present).
- [ ] Host HEAD = pulled image label = running container image label.
- [ ] A new route returns 401/403 from outside; health endpoint 200.
- [ ] Migrations verified in the database; timers listed; disk below the alert threshold.
- [ ] `:previous` still exists.
