---
name: nextjs-production-gotchas
description: Next.js failures that only show in production builds and deploys - Edge runtime imports, NEXT_PUBLIC variables baked at build time, the Server Actions encryption key, redacted Server Action errors, Response.json(undefined), next build running out of memory, prerendered pages that read the database, next/image with query strings, global Cache-Control headers, next/font on the wrong element, the browser floor (toSorted on old Chrome), PWA maskable icons, heavy root layouts, hosting plans and OAuth testing mode. Use when writing middleware or auth code, adding an env var, writing a Dockerfile for Next, throwing errors from Server Actions, adding images, fonts, headers or a manifest, using newer JS APIs in client code, preparing a launch, or when users report "Server Action not found", a 500 only in production, or "nothing happens" on an old computer.
---

# Next.js production gotchas

Each item below passed local dev and tests, then failed only in the production build, after a deploy, or on a real user's browser. Most fail silently: the build succeeds and the symptom appears on a different page than the cause.

## Rules

### Build and runtime

1. **Nothing imported by middleware may touch Node-only modules.** Middleware runs on the Edge runtime; if it imports the auth module, everything the auth module imports at top level joins the Edge bundle. `node:crypto`, Prisma and similar throw `Native module not found` and every protected route 500s. Use Web Crypto (`crypto.subtle`), and load Node-only helpers with `await import()` inside the callback that needs them. Detect: new top-level imports in `auth.ts`/`middleware.ts`.

2. **`NEXT_PUBLIC_*` values are inlined at build time.** Setting them only in the runtime env file is too late: the client bundle already has the old or empty value. In Docker, declare `ARG`/`ENV` in the builder stage and pass `--build-arg`. Corollary: an image built from the main branch carries production public keys; a staging image needs its own build. Detect: a new `NEXT_PUBLIC_` name without a matching build arg.

3. **Pin `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` at build and runtime.** Unset, Next generates a new key per build, every deploy changes every action ID, and any tab opened before the deploy gets "Server Action '<hash>' was not found on the server" on every action. Generate it once, store it with the secrets, pass it as a build arg and runtime env. The deploy that introduces the pin rotates IDs one last time.

4. **Errors thrown from Server Actions lose their `message` in production.** Only `digest` crosses to the client. Branching on `error.message` works in dev and silently breaks in prod. Encode a code (and any payload the UI needs) in the digest; test with a redacted error.

5. **`Response.json(undefined)` throws "Value is not JSON serializable".** An API helper that wraps a void action returns 500 after the write already succeeded, so the client shows an error for saved data. Normalize `undefined` to `null` in the shared response helper.

6. **`next build` type-checks everything in `tsconfig.json`, tests included.** On a large repo it runs out of memory in CI and no image is published. Point `typescript.tsconfigPath` at a `tsconfig.build.json` that excludes tests, scripts and seeds, and give the build a larger heap (`NODE_OPTIONS=--max-old-space-size=4096`). Keep the full `tsc --noEmit` in the pre-commit hook so tests keep their type check.

7. **SDK clients that need a secret must initialize lazily.** A module-level `new Stripe(key)` (or similar) runs during the build, where the secret is absent, and fails the build. Wrap it in a getter or Proxy.

8. **Pages prerendered at build time must fail open when they read the database.** The build has no database; without a catch the build aborts with "Export encountered an error". Keep one fallback constant next to the code (not scattered copies).

### Images, fonts, headers

9. **`next/image` with a local `src` that has a query string throws in production.** The default `localPatterns` allows no search params, so `/api/logo/<id>?v=3` 500s the whole page in prod while dev works. Use `unoptimized` for those, or declare `localPatterns` with `search`. Test the page render with the production image config.

10. **A global `Cache-Control` rule in `next.config` headers overrides route handlers.** Image routes that set long caching get `no-cache` and are re-processed on every view. Exclude those routes from the global rule. Detect: `curl -I` on the route shows the global value.

11. **Put `next/font` class names on `<html>`, not `<body>`, when CSS resolves the font variable at `:root`.** Tailwind resolves `--font-sans` on `<html>`; with the variable on `<body>` every page silently falls back to the system font, in production too. Add a test that asserts the classes are on `<html>` and verify with a screenshot that the font loaded.

12. **Do not put session, query client, toasts and offline sync in the root layout.** Public pages (landing, blog, public profiles) then ship hundreds of KB of app JS and poll the session endpoint. Keep the root layout minimal; mount app providers in the app segment layouts. Barrel imports (`@/components/atoms`) drag the heaviest dependency of any sibling into public pages: import public components per file and guard it with a test.

13. **PWA icons: a transparent icon marked `any maskable` gets a black background on Android.** Ship separate `maskable` icons on a solid brand color and set `background_color`/`theme_color` to match. The splash the user sees after installing comes from the manifest, not the native app.

### Browser floor

14. **Decide the oldest browser you support and test client code against it.** Old Windows machines are frozen on older Chrome versions that lack ES2023 array methods (`toSorted`, `toReversed`, `toSpliced`, `with`), and Next does not polyfill them. The user sees "nothing happens"; the server logs nothing. Add a test that scans client-reachable code for APIs newer than the floor (or add polyfills). Detect: a "modernize" refactor that replaces `[...x].sort()`.

15. **An "old browser" banner must test the feature that actually breaks.** Testing a CSS feature the production CSS already falls back from tells working browsers to upgrade. Probe the real floor (for example `@layer` support for Tailwind v4) and recommend a browser that still updates on that OS.

### Launch and hosting

16. **Check the hosting plan's terms before launch.** Some free tiers forbid commercial use; credit-based free tiers pause the whole site when credits run out, bookings and forms included. A paused client site mid-season costs more than the plan.

17. **Verify the apex domain from outside, not from the dashboard.** When DNS lives at a registrar and the site at a platform, an apex `A` record can point at an address that does not answer while `www` works. Test with `dig` for both names and `curl --resolve <domain>:443:<ip> https://<domain>` per candidate address; redirect one host to the other.

18. **Publish the Google OAuth app before launch.** In "Testing" mode only listed test users can sign in; everyone else gets an access error. Also add the production redirect URI and origins for the final domain.

## Checks before calling it done

- [ ] `next build` passes locally with production-like env, and the page under change renders from `next start`.
- [ ] New env vars: public ones are build args, secret ones are runtime-only, and both environments have them.
- [ ] Middleware/auth imports reviewed for Node-only modules.
- [ ] Client code uses nothing newer than the browser floor (or ships a polyfill).
- [ ] After deploy: the font loads, images on dynamic routes return 200, and a tab opened before the deploy can still submit a form.
