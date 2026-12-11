# hg-nextjs

Next.js App Router lessons from production: the traps that compile, pass tests and still fail on a real build, browser or device.

## Skills

| Skill | What it covers |
|---|---|
| `nextjs-dev-gotchas` | Local `next dev` traps: stale Prisma client, Turbopack hangs, wrong workspace root, dev lock, `127.0.0.1` not hydrating, dev overlay, local builds reading production env. |
| `nextjs-production-gotchas` | Build/deploy/runtime: Edge imports, `NEXT_PUBLIC_*` build args, Server Actions key and redacted errors, build OOM, `next/image` query strings, `next/font` on `<html>`, browser floor, PWA icons, hosting and OAuth launch checks. |
| `react-query-patterns` | Key factories and invalidation, infinite lists, polling only visible screens, push-first refresh, count endpoints, token refresh storms, persister cost, memoized rows. |
| `pdf-generation` | react-pdf WinAnsi truncation and sanitizing every `Document`, photo size, print margins, download auth, HTML to PDF with headless Chrome. |
| `technical-seo` | Canonical host, honest JSON-LD (no self-declared ratings), public OG routes, noindex, titles and descriptions, sitemap `lastmod`, stable image URLs, measuring instead of inventing. |
| `web-ui-craft-css` | No hover-only actions, reduced motion, fonts and LCP, Lighthouse methodology, `minmax(0, 1fr)`, `steps()`, contrast, `dvh`, IME Enter, top layer. |
| `dates-and-timezones` | Calendar date vs instant, tenant time zone, banned `Date` APIs and lint rules, `DATE` range queries, date-based unique keys, timestamp → `DATE` migrations. |
| `component-conventions` | Default structure (atomic design, form atoms, CVA + `cn()`, server components, React Query hooks, naming); the project can override it. |

## Install

```
/plugin install hg-nextjs@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-nextjs --marketplace <owner>/hello-galaxy-kit`.
