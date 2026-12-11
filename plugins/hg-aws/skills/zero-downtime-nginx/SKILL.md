---
name: zero-downtime-nginx
description: Zero-downtime container replacement on a single host behind nginx - a bridge container on a second port, the upstream in its own include file switched with nginx -s reload, replacing the main container and switching back, keeping the fixed port for local cron callers, probing during the switch, and fallbacks when the setup is missing. Use when deploys cause 502s, when changing the nginx config or deploy script on a single-host setup, or when users report errors or slowness that line up with deploy times.
---

# Zero-downtime deploys behind nginx

Stopping the old container before the new one answers gives 30–80 seconds of 502 on every deploy. With several deploys a day, users meet it constantly and report it as "the app is slow" or "it failed and then worked". On a single host you do not need an orchestrator to avoid it: a second container and an nginx upstream switch are enough.

## Rules

1. **Put the upstream in its own include file.** For example `conf.d/<app>-upstream.conf` containing only `upstream <app>_app { server 127.0.0.1:<port>; }`, and `proxy_pass http://<app>_app;` in the site config. The deploy script rewrites only that small file.

2. **Sequence: bridge up → switch → replace → switch back.**
   1. Start the new image as a bridge container on a second port; wait for its health endpoint.
   2. Point the upstream at the bridge; `nginx -t && nginx -s reload` (reload keeps existing connections).
   3. Stop and remove the main container; start the new image on the main port; wait for health.
   4. Point the upstream back at the main port; reload; remove the bridge.

3. **Keep the main port fixed.** Timers and cron jobs on the host call `localhost:<main-port>`; if the final state leaves the app only on the bridge port, scheduled jobs fail silently.

4. **Wait until the container name is really free.** After `stop` + `rm -f`, the daemon can take seconds to release the name. Poll `docker container inspect <name>` (not `docker inspect`, which also matches an image of the same name and never reports free).

5. **If any step fails, leave traffic on whatever is healthy and exit non-zero.** A failure after the switch must not tear down the bridge; the site keeps serving from it while you fix the main container.

6. **Fall back to the old path when the setup is missing.** If the upstream include file does not exist on the host (not yet installed), the script uses the stop-then-start path and says so, instead of half-applying the new one.

7. **Prove it with probes.** During a staging deploy, request the health endpoint every half second and count status codes. The result to report is "N/N returned 200", not "it seemed fine".

8. **Back up nginx config and the deploy script on the host before installing the change,** with a dated suffix, and test the new config with `nginx -t` before reloading.

9. **Correlate before and after in the access log.** Count 502s per deploy window before the change and after it; zero is the target.

## Checks before calling it done

- [ ] Probe loop during a deploy: every response 200.
- [ ] After the deploy: main container on the fixed port, bridge removed, upstream pointing at the main port.
- [ ] Scheduled jobs that call `localhost` still succeed.
- [ ] Config and script backups exist on the host.
