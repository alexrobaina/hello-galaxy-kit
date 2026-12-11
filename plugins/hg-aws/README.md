# hg-aws

Docker deploys to a single AWS host (EC2 + ECR + RDS behind nginx) that tell the truth, can undo themselves, and leave evidence.

## Skills

| Skill | What it covers |
|---|---|
| `docker-deploy-truth` | Build in CI and pull on the host, wait for the last published tag, refuse non-HEAD images, verify host/image/container, health gate with rollback, explicit `target`, migrator image, `flock`, never `prune -a`, script drift, timers, IaC drift. Reference: exact verification commands. |
| `zero-downtime-nginx` | Bridge container on a second port, upstream include switched with `nginx -s reload`, fixed port for local cron callers, probing the switch. |
| `diagnose-from-access-logs` | Find the user by their record ids, read the user agent, 499 with 0 bytes, 401 bursts, 502s at deploy time, cut-off downloads, webhook delivery by user agent and provider API. |
| `prod-db-tunnel` | Open, query and close in one invocation, SSH control socket instead of `pkill -f`, `psql` URL quirks, transaction timeouts, backups before writes, read-only by default. |
| `email-deliverability` | SPF, aligned DKIM, DMARC with a working `rua` and staged policy, postmaster tools, one-click unsubscribe, marketing vs login email, allowlists outside production. |
| `staging-environment` | Second container on the same host with its own database role, bucket, IAM user, secret and image repository; anonymized data; build-time keys; deploy keys bound to one environment. |

## Install

```
/plugin install hg-aws@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-aws --marketplace <owner>/hello-galaxy-kit`.
