# Deploy verification commands

Placeholders: `<host>` (SSH alias of the deploy host), `<registry>` (ECR registry host), `<repo>` (image repository), `<app>` (container name), `<sha>` (full 40-char commit SHA), `<region>`.

## Has CI published this commit?

```bash
ssh <host> '
  aws ecr get-login-password --region <region> \
    | docker login --username AWS --password-stdin <registry>
  docker manifest inspect <registry>/<repo>:migrator-<sha> >/dev/null && echo migrator-ok
  docker manifest inspect <registry>/<repo>:<sha>          >/dev/null && echo app-ok'
```

Keep stderr visible. Both must print `ok`. `manifest inspect` downloads no layers and works with a pull-only instance role.

## The three revisions

```bash
ssh <host> '
  git -C <app-dir> rev-parse HEAD                                   # 1. host code
  docker image inspect <registry>/<repo>:latest \
    --format "{{index .Config.Labels \"org.opencontainers.image.revision\"}}"   # 2. pulled image
  docker image inspect "$(docker inspect <app> --format "{{.Image}}")" \
    --format "{{index .Config.Labels \"org.opencontainers.image.revision\"}}"   # 3. RUNNING image'
```

All three must equal `<sha>`. Number 3 is the one that matters.

## From outside

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://<domain>/api/health          # 200
curl -s -o /dev/null -w '%{http_code}\n' https://<domain>/api/<new-route>     # 401/403, never 404
```

## Is the image the server or the migrator?

```bash
docker inspect --format '{{json .Config.Cmd}}' <registry>/<repo>:latest   # must be the server command
```

## Migration status using the host's migrations (read-only)

```bash
docker run --rm --env-file <app-dir>/.env.production \
  -v <app-dir>/prisma:/app/prisma:ro --entrypoint npx \
  <registry>/<repo>:migrator prisma migrate status
```

The bind mount makes it check the migrations the host just pulled, not the ones baked into a possibly old image. Without `--entrypoint` and `:ro`, the same command applies them (that is the manual recovery when an old migrator ran).

## Running scripts against the database from the host

The host has no `psql` or Node toolchain. Run scripts inside the migrator image, mounting the script under its working directory so module resolution finds the ORM client:

```bash
docker run --rm --env-file <app-dir>/.env.production \
  -v "$PWD/script.js:/app/script.js:ro" --entrypoint node <registry>/<repo>:migrator /app/script.js
```

## Disk

```bash
df -h / ; docker system df
docker images --format '{{.Repository}}:{{.Tag}}' | grep ':migrator' \
  | grep -v "migrator-<serving-sha>" | xargs -r -n1 docker rmi   # never prune -a
```

## Deploy script drift

```bash
md5sum <app-dir>/scripts/deploy.sh <deploy-script-copy>    # must match
```
