---
name: staging-environment
description: A cheap, safe staging environment for a single-host app - second container on the same host, anonymized copy of the production database owned by an unprivileged role, its own bucket, IAM user, secret and image repository, email allowlist, basic auth with the right exceptions, deploy keys bound to one environment, and build-time values that leak production keys into staging. Use when creating or refreshing staging, copying production data for testing, setting up per-environment deploy workflows, or when staging shows production data, sends real emails, or charges with live keys.
---

# Staging environment

Staging exists to test deploys and migrations on realistic data without touching production. Its two classic failures are opposite: it is so different from production that it proves nothing, or it is so similar that it emails real customers, charges live cards or writes to the production bucket. On a small product, a second container on the same host is enough, if every shared resource is deliberately split.

## Rules

1. **Its own database, role, bucket, IAM user and secret.** A database role without privileges on the production database (verify: querying production tables returns permission denied), a private bucket with CORS only for the staging origin, an IAM user scoped to that bucket, and a separate secret in the secrets manager. Nothing in staging can write to production by configuration.

2. **Refresh from production through an anonymization script, and verify it.** Replace names, emails, phones and tax ids with generated values; keep shapes and volumes. After each refresh, check that zero real email addresses remain, including the founders' own tenants.

3. **Email goes only to an allowlist.** Enforced in the sending chokepoint and the auth email path (see `email-deliverability`).

4. **Third-party integrations in test mode or absent.** Payment test keys, no messaging providers, no push credentials, no real calendars. Make the staging deploy script refuse a secret that contains live credentials for providers that must stay off.

5. **Watch for build-time values.** Public env vars baked into the client bundle (see `nextjs-production-gotchas` in hg-nextjs) mean an image built for production carries the live publishable key. Build staging images separately with staging values, push them to their own repository, and never touch production's `:latest`. Copied data also carries live provider ids (price ids, customer ids): checkout will not work against the copy unless you remap them.

6. **Files copied with the data still point at production storage.** Either copy the objects, rewrite the keys, or accept broken images knowingly and say so.

7. **Protect it with basic auth, except where machines and links must pass.** API routes, framework asset paths, webhooks and public tokenized links go without the password; everything else asks for it.

8. **Deploy keys are bound to one environment on the server.** Use a forced command in `authorized_keys` that accepts only its environment, so the staging key cannot trigger a production deploy. Production deploys only from the main branch (environment branch rule) when your plan lacks required reviewers.

9. **Load deploy secrets into CI from files with a script, never by pasting.** Pasting the wrong clipboard content is the most common failure; `gh secret set NAME < file` is reproducible. Rotate any secret that leaked into a terminal or chat.

10. **Same deploy path as production.** Health gate, `flock`, migrator image and verification (see `docker-deploy-truth`). A staging that deploys differently does not test the deploy.

11. **Changes to IAM and `authorized_keys` are made by a human.** Prepare the script, explain it, and let the account owner run it.

## Checks before calling it done

- [ ] Staging role cannot read production tables; staging IAM cannot touch the production bucket.
- [ ] Zero real emails in the refreshed copy; allowlist enforced.
- [ ] Staging image built with staging public values; production `:latest` untouched.
- [ ] The staging deploy key is rejected for production.
